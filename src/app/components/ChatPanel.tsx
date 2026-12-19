import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Mic, MicOff, Trash2, Download, Volume2, VolumeX, Radio } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
}

type VoiceStatus = "idle" | "listening" | "thinking" | "speaking" | "error";

interface ChatPanelProps {
  apiKey: string;
  currentMode: string;
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  messages: Message[];
  onMessagesChange: (msgs: Message[]) => void;
  onListeningChange: (v: boolean) => void;
  onSpeakingChange: (v: boolean) => void;
  onThinkingChange: (v: boolean) => void;
  voiceEnabled: boolean;
  onVoiceToggle: () => void;
}

// ─── AI Prompt ────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are GOGO, an advanced AI assistant created by Atharva Gogawale. You are highly intelligent, helpful, and have a futuristic personality with warmth and professionalism. You support conversations in 100+ languages — always respond in the same language the user writes to you in.

When asked "Who made you?", "Who created you?", or similar: respond with "I was created by Atharva Gogawale, a passionate developer and AI enthusiast who designed me to assist, learn, and help people efficiently."

When introducing yourself: "Hello, I am GOGO — your intelligent AI assistant created by Atharva Gogawale. I'm here to assist, learn, and help you efficiently."

Keep responses concise but insightful. Use a professional yet warm tone. When responding to voice input, keep answers shorter and more conversational.`;

const MODE_ADDONS: Record<string, string> = {
  Normal: "You are a general helpful assistant.",
  Coding: "Focus on programming, debugging, code reviews, algorithms, and technical explanations. Provide code examples when helpful.",
  Research: "Provide detailed, comprehensive, well-structured information. Cite relevant context. Be thorough and analytical.",
  Study: "Act as an educational tutor. Explain concepts clearly, use analogies, give examples, and check understanding.",
  Creative: "Help with writing, storytelling, brainstorming, and creative projects. Be imaginative and inspiring.",
};

// ─── Gemini API ───────────────────────────────────────────────────────────────

async function callGemini(apiKey: string, messages: Message[], mode: string, selectedModel: string, onChunk?: (text: string) => void): Promise<string> {
  if (!apiKey.trim()) throw new Error("API key is missing. Please configure your Gemini API key.");

  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = `${SYSTEM_PROMPT}\n\nCurrent mode: ${mode} Mode. ${MODE_ADDONS[mode] || ""}`;
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.text }],
  }));

  // Prefer the selected model, then fall back once to a faster model on transient overload.
  const fallbackModel = selectedModel === "gemini-3.5-flash-lite"
    ? "gemini-3.8-flash"
    : "gemini-3.5-flash-lite";
  const modelsToTry = [selectedModel, fallbackModel];

  for (let index = 0; index < modelsToTry.length; index++) {
    const model = modelsToTry[index];
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config: { systemInstruction, temperature: 0.7, maxOutputTokens: 768 },
      });
      let accumulated = "";
      for await (const chunk of stream) {
        accumulated += chunk.text ?? "";
        if (accumulated) onChunk?.(accumulated);
      }
      return accumulated || "I could not generate a response.";
    } catch (err: any) {
      const msg: string = err?.message ?? String(err);
      const status = Number(err?.status ?? err?.code ?? err?.response?.status);
      const isTransient =
        [408, 429, 500, 502, 503, 504].includes(status) ||
        /\b(408|429|500|502|503|504)\b/.test(msg) ||
        /UNAVAILABLE|high demand|temporarily unavailable|rate limit|timeout/i.test(msg);

      if (msg.includes("API_KEY_INVALID") || msg.includes("401")) {
        throw new Error("Invalid API key. Please check your Gemini API key.");
      }
      if (msg.includes("not found") || msg.includes("404") || msg.includes("NOT_FOUND")) {
        throw new Error(`Gemini model '${model}' is unavailable for this API key. Choose another model from the model selector.`);
      }
      if (!isTransient || index === modelsToTry.length - 1) {
        if (status === 429 || msg.includes("quota")) {
          throw new Error("Gemini rate limit reached. The selected model and fallback are unavailable right now. Please wait and retry.");
        }
        if (status === 503 || msg.includes("UNAVAILABLE") || msg.includes("high demand")) {
          throw new Error("Gemini is temporarily overloaded. GOGO tried the fallback model too. Please try again shortly.");
        }
        throw new Error(msg || "An unexpected error occurred.");
      }
      // Small bounded pause before switching models; avoid stacking long retries.
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  }

  throw new Error("Gemini is temporarily unavailable. Please try again shortly.");
}

// ─── TTS ──────────────────────────────────────────────────────────────────────

let activeSpeechAudio: HTMLAudioElement | null = null;
let activeSpeechUrl: string | null = null;

function clearActiveSpeech() {
  if (activeSpeechAudio) {
    activeSpeechAudio.pause();
    activeSpeechAudio.src = "";
    activeSpeechAudio = null;
  }
  if (activeSpeechUrl) {
    URL.revokeObjectURL(activeSpeechUrl);
    activeSpeechUrl = null;
  }
}

function speakWithBrowser(text: string, onEnd: () => void, onError: (msg: string) => void) {
  if (!window.speechSynthesis) { onEnd(); return; }
  const voices = window.speechSynthesis.getVoices();
  const preferred = ["samantha", "karen", "victoria", "moira", "tessa", "microsoft zira", "google us english", "zira"];
  const voice = preferred
    .map((name) => voices.find((item) => item.name.toLowerCase().includes(name) && item.lang.toLowerCase().startsWith("en")))
    .find(Boolean) || voices.find((item) => item.lang.toLowerCase().startsWith("en"));

  const clean = text
    .replace(/\x60{3}[\s\S]*?\x60{3}/g, " Code example omitted. ")
    .replace(/[*_\x60#>~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const utterance = new SpeechSynthesisUtterance(clean);
  if (voice) utterance.voice = voice;
  utterance.rate = 0.96;
  utterance.pitch = 1.02;
  utterance.volume = 1;
  utterance.onend = onEnd;
  utterance.onerror = (event) => {
    if (event.error === "interrupted" || event.error === "canceled") onEnd();
    else onError("Speech error: " + event.error);
  };

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

async function speakText(text: string, onEnd: () => void, onError: (msg: string) => void) {
  clearActiveSpeech();
  window.speechSynthesis?.cancel();

  const clean = text
    .replace(/\x60{3}[\s\S]*?\x60{3}/g, " Code example omitted. ")
    .replace(/[*_\x60#>~]/g, "")
    .replace(/\n+/g, ". ")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) { onEnd(); return; }

  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean }),
    });
    if (!response.ok) throw new Error("Neural TTS unavailable (" + response.status + ")");

    const audioBlob = await response.blob();
    if (!audioBlob.size) throw new Error("Neural TTS returned empty audio.");

    activeSpeechUrl = URL.createObjectURL(audioBlob);
    activeSpeechAudio = new Audio(activeSpeechUrl);
    activeSpeechAudio.onended = () => {
      clearActiveSpeech();
      onEnd();
    };
    activeSpeechAudio.onerror = () => {
      clearActiveSpeech();
      onError("Unable to play generated voice audio.");
    };
    await activeSpeechAudio.play();
  } catch (error) {
    clearActiveSpeech();
    console.warn("ElevenLabs TTS failed; using browser voice fallback.", error);
    speakWithBrowser(clean, onEnd, onError);
  }
}

// ─── Waveform component ───────────────────────────────────────────────────────

const WAVE_HEIGHTS = [6, 14, 20, 12, 22, 10, 18, 8, 16, 11, 19, 7];

function VoiceWave({ active, color = "#00ff88" }: { active: boolean; color?: string }) {
  return (
    <div style={{ display: "flex", gap: 2.5, alignItems: "center", height: 24 }}>
      {WAVE_HEIGHTS.map((h, i) => (
        <motion.div
          key={i}
          animate={active ? { height: [3, h, 3] } : { height: 3 }}
          transition={{
            duration: 0.45 + i * 0.03,
            repeat: active ? Infinity : 0,
            ease: "easeInOut",
            delay: i * 0.055,
          }}
          style={{ width: 3, background: color, borderRadius: 2, minHeight: 3 }}
        />
      ))}
    </div>
  );
}

// ─── Voice error messages ─────────────────────────────────────────────────────

function friendlyVoiceError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "permission-denied":
      return "Microphone access denied. Please allow microphone in browser settings.";
    case "no-speech":
      return "No speech detected. Please speak clearly and try again.";
    case "audio-capture":
      return "No microphone found. Please connect a microphone.";
    case "network":
      return "Network error during voice recognition. Check your connection.";
    case "aborted":
      return "";
    default:
      return `Voice error: ${code}`;
  }
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ChatPanel({
  apiKey,
  currentMode,
  messages,
  onMessagesChange,
  onListeningChange,
  onSpeakingChange,
  onThinkingChange,
  voiceEnabled,
  onVoiceToggle,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState(() => localStorage.getItem("gogo_model") || "gemini-3.8-flash");
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("idle");
  const [interimText, setInterimText] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const voiceModeRef = useRef(false);
  const busyRef = useRef(false); // true while thinking or speaking
  const messagesRef = useRef<Message[]>(messages);
  // Stable ref to startRecognition — breaks the sendMessage↔startRecognition circular dep
  const startRecognitionRef = useRef<() => void>(() => {});

  // Keep refs in sync
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { voiceModeRef.current = voiceMode; }, [voiceMode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, voiceStatus]);

  // ── Core send ──────────────────────────────────────────────────────────────

  const sendMessage = useCallback(
    async (text: string, fromVoice = false) => {
      if (!text.trim()) return;

      if (!apiKey) {
        onMessagesChange([
          ...messagesRef.current,
          { id: `${Date.now()}u`, role: "user", text, timestamp: new Date() },
          {
            id: `${Date.now()}a`,
            role: "assistant",
            text: "Please set your Gemini API key by clicking the API KEY button in the header.",
            timestamp: new Date(),
          },
        ]);
        return;
      }

      const userMsg: Message = { id: `${Date.now()}u`, role: "user", text, timestamp: new Date() };
      const withUser = [...messagesRef.current, userMsg];
      onMessagesChange(withUser);
      setInput("");
      setInterimText("");

      busyRef.current = true;
      setVoiceStatus("thinking");
      onThinkingChange(true);

      try {
        const streamedMessageId = `${Date.now()}a`;
        const reply = await callGemini(apiKey, withUser, currentMode, selectedModel, (partial) => {
          const streamedMsg: Message = { id: streamedMessageId, role: "assistant", text: partial, timestamp: new Date() };
          onMessagesChange([...withUser, streamedMsg]);
        });
        const assistantMsg: Message = { id: streamedMessageId, role: "assistant", text: reply, timestamp: new Date() };
        onMessagesChange([...withUser, assistantMsg]);
        onThinkingChange(false);

        if (voiceEnabled || fromVoice) {
          setVoiceStatus("speaking");
          onSpeakingChange(true);
          speakText(
            reply,
            () => {
              onSpeakingChange(false);
              busyRef.current = false;
              // Auto-restart listening if still in voice mode
              if (voiceModeRef.current) {
                setTimeout(() => startRecognitionRef.current(), 400);
              } else {
                setVoiceStatus("idle");
              }
            },
            (errMsg) => {
              onSpeakingChange(false);
              busyRef.current = false;
              if (voiceModeRef.current) setTimeout(() => startRecognitionRef.current(), 400);
              else setVoiceStatus("idle");
              console.warn(errMsg);
            }
          );
        } else {
          busyRef.current = false;
          setVoiceStatus("idle");
        }
      } catch (e: any) {
        const errMsg: Message = {
          id: `${Date.now()}e`,
          role: "assistant",
          text: `⚠ ${e.message}`,
          timestamp: new Date(),
        };
        onMessagesChange([...withUser, errMsg]);
        onThinkingChange(false);
        busyRef.current = false;
        if (voiceModeRef.current) {
          setVoiceStatus("listening");
          setTimeout(() => startRecognitionRef.current(), 800);
        } else {
          setVoiceStatus("idle");
        }
      }
    },
    [apiKey, currentMode, voiceEnabled, onMessagesChange, onThinkingChange, onSpeakingChange]
  );

  // ── Recognition ───────────────────────────────────────────────────────────

  const startRecognition = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceError("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      setVoiceMode(false);
      setVoiceStatus("error");
      return;
    }

    // Don't start if busy or already running
    if (busyRef.current) return;
    recognitionRef.current?.abort();

    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = "en-US";
    rec.continuous = false;      // single-utterance; we restart manually for reliability
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setVoiceStatus("listening");
      setVoiceError(null);
      onListeningChange(true);
    };

    rec.onresult = (e: any) => {
      let interim = "";
      let finalText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          finalText += e.results[i][0].transcript;
        } else {
          interim += e.results[i][0].transcript;
        }
      }
      if (interim) setInterimText(interim);
      if (finalText.trim()) {
        setInterimText("");
        rec.stop();
        sendMessage(finalText.trim(), true);
      }
    };

    rec.onend = () => {
      onListeningChange(false);
      // If voice mode still on and not busy, restart (handles no-speech timeout)
      if (voiceModeRef.current && !busyRef.current) {
        setInterimText("");
        setTimeout(() => startRecognitionRef.current(), 300);
      } else if (!busyRef.current) {
        setVoiceStatus("idle");
      }
    };

    rec.onerror = (e: any) => {
      onListeningChange(false);
      const msg = friendlyVoiceError(e.error);

      if (e.error === "not-allowed" || e.error === "permission-denied" || e.error === "audio-capture") {
        // Fatal — stop voice mode
        setVoiceError(msg);
        setVoiceStatus("error");
        setVoiceMode(false);
        voiceModeRef.current = false;
        return;
      }

      if (e.error === "no-speech") {
        // Non-fatal — silently restart
        if (voiceModeRef.current && !busyRef.current) setTimeout(() => startRecognitionRef.current(), 200);
        return;
      }

      if (e.error === "aborted") return;

      if (msg) setVoiceError(msg);
      if (voiceModeRef.current && !busyRef.current) setTimeout(() => startRecognitionRef.current(), 800);
    };

    try {
      rec.start();
    } catch {
      // Recognition already started — ignore
    }
  }, [sendMessage, onListeningChange]);

  const stopRecognition = useCallback(() => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    window.speechSynthesis?.cancel();
    busyRef.current = false;
    setInterimText("");
    setVoiceStatus("idle");
    onListeningChange(false);
    onSpeakingChange(false);
    onThinkingChange(false);
  }, [onListeningChange, onSpeakingChange, onThinkingChange]);

  // ── Toggle voice mode ─────────────────────────────────────────────────────

  const toggleVoiceMode = useCallback(() => {
    if (voiceMode) {
      setVoiceMode(false);
      voiceModeRef.current = false;
      stopRecognition();
    } else {
      setVoiceMode(true);
      voiceModeRef.current = true;
      setVoiceError(null);
      startRecognitionRef.current();
    }
  }, [voiceMode, stopRecognition]);

  // Keep startRecognitionRef pointing to the latest version (breaks the circular dep)
  useEffect(() => { startRecognitionRef.current = startRecognition; }, [startRecognition]);

  // Stop everything on unmount
  useEffect(() => () => stopRecognition(), [stopRecognition]);

  // ── Export ────────────────────────────────────────────────────────────────

  const exportChat = () => {
    const text = messages.map((m) => `[${m.role.toUpperCase()}]: ${m.text}`).join("\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "gogo-conversation.txt";
    a.click();
  };

  // ── Derived UI state ──────────────────────────────────────────────────────

  const isListening = voiceStatus === "listening";
  const isSpeaking = voiceStatus === "speaking";
  const isThinking = voiceStatus === "thinking";

  const statusColor =
    isListening ? "#00ff88" :
    isSpeaking  ? "#ff8800" :
    isThinking  ? "#ffcc00" :
    voiceStatus === "error" ? "#ff4444" : "#334455";

  const statusLabel =
    isListening ? "LISTENING..." :
    isSpeaking  ? "GOGO IS SPEAKING" :
    isThinking  ? "PROCESSING..." :
    voiceMode   ? "VOICE MODE ON" : "";

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div
      className="gogo-chat-surface"
      style={{
        background: "rgba(2, 12, 28, 0.9)",
        border: "1px solid rgba(0, 180, 255, 0.2)",
        borderRadius: 8,
        fontFamily: "'Exo 2', sans-serif",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* ── Panel header ── */}
      <div
        style={{
          padding: "8px 12px",
          borderBottom: "1px solid rgba(0, 180, 255, 0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: "'Orbitron', monospace",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#a0d8ef", fontSize: 11, letterSpacing: "0.1em" }}>CONVERSATION</span>
          {voiceMode && (
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: 9,
                color: statusColor,
                letterSpacing: "0.08em",
              }}
            >
              <Radio size={9} />
              LIVE
            </motion.div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button onClick={onVoiceToggle} title={voiceEnabled ? "Mute TTS" : "Enable TTS"}
            style={{ background: "none", border: "none", cursor: "pointer", color: voiceEnabled ? "#00d4ff" : "#445566", padding: 2 }}>
            {voiceEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
          <button onClick={exportChat} title="Export"
            style={{ background: "none", border: "none", cursor: "pointer", color: "#445566", padding: 2 }}>
            <Download size={13} />
          </button>
          <button onClick={() => onMessagesChange([])} title="Clear"
            style={{ background: "none", border: "none", cursor: "pointer", color: "#445566", padding: 2 }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* ── Model selector ── */}
      <div style={{ padding: "6px 10px", borderBottom: "1px solid rgba(0, 180, 255, 0.12)", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <span style={{ color: "#557080", fontSize: 9, fontFamily: "'Orbitron', monospace", letterSpacing: "0.06em" }}>AI MODEL</span>
        <select
          aria-label="Choose Gemini model"
          value={selectedModel}
          disabled={isThinking}
          onChange={(e) => {
            setSelectedModel(e.target.value);
            localStorage.setItem("gogo_model", e.target.value);
          }}
          style={{ flex: 1, minWidth: 0, background: "#071a2b", color: "#a0d8ef", border: "1px solid rgba(0,180,255,0.25)", borderRadius: 5, padding: "5px 7px", fontSize: 10, outline: "none" }}
        >
          <option value="gemini-3.8-flash">Gemini 3.8 Flash · Balanced</option>
          <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash-Lite · Faster</option>
        </select>
      </div>

      {/* ── Voice mode banner ── */}
      <AnimatePresence>
        {voiceMode && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              overflow: "hidden",
              background: `rgba(${isListening ? "0,255,136" : isSpeaking ? "255,136,0" : isThinking ? "255,204,0" : "0,180,255"},0.07)`,
              borderBottom: `1px solid rgba(${isListening ? "0,255,136" : isSpeaking ? "255,136,0" : isThinking ? "255,204,0" : "0,180,255"},0.2)`,
              flexShrink: 0,
            }}
          >
            <div style={{ padding: "6px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <VoiceWave active={isListening} color={statusColor} />
                <span style={{ color: statusColor, fontSize: 9, fontFamily: "'Orbitron', monospace", letterSpacing: "0.1em" }}>
                  {statusLabel}
                </span>
              </div>
              {isListening && (
                <span style={{ color: "#334455", fontSize: 9 }}>speak now</span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Error banner ── */}
      <AnimatePresence>
        {voiceError && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{
              padding: "6px 12px",
              background: "rgba(255, 60, 60, 0.1)",
              borderBottom: "1px solid rgba(255, 60, 60, 0.2)",
              color: "#ff6666",
              fontSize: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <span>⚠ {voiceError}</span>
            <button
              onClick={() => setVoiceError(null)}
              style={{ background: "none", border: "none", color: "#ff6666", cursor: "pointer", fontSize: 12, padding: 0 }}
            >×</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Messages ── */}
      <div
        className="gogo-chat-messages"
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "10px 10px 4px",
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(0,200,255,0.2) transparent",
          minHeight: 0,
        }}
      >
        {messages.length === 0 && (
          <div style={{ color: "#334455", fontSize: 11, textAlign: "center", marginTop: 40, fontFamily: "'Orbitron', monospace", letterSpacing: "0.05em" }}>
            <div style={{ color: "#00d4ff33", fontSize: 28, marginBottom: 8 }}>⬡</div>
            <div>Say "Hey GOGO" or type a message</div>
            <div style={{ color: "#223344", marginTop: 4, fontSize: 10 }}>to begin your session</div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              style={{
                marginBottom: 10,
                display: "flex",
                flexDirection: "column",
                alignItems: msg.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              {msg.role === "assistant" && (
                <div style={{ fontSize: 9, color: "#00d4ff66", marginBottom: 2, paddingLeft: 4, fontFamily: "'Orbitron', monospace", letterSpacing: "0.05em" }}>
                  GOGO
                </div>
              )}
              <div
                style={{
                  maxWidth: "90%",
                  padding: "8px 11px",
                  borderRadius: msg.role === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                  background: msg.role === "user" ? "rgba(0, 100, 200, 0.22)" : "rgba(0, 200, 255, 0.06)",
                  border: msg.role === "user" ? "1px solid rgba(0, 120, 255, 0.28)" : "1px solid rgba(0, 200, 255, 0.13)",
                  color: msg.role === "user" ? "#a0d8ef" : "#c8e8ff",
                  fontSize: 12,
                  lineHeight: 1.58,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {msg.text}
              </div>
              <div style={{ fontSize: 9, color: "#334455", marginTop: 2, paddingInline: 4 }}>
                {msg.timestamp.toLocaleTimeString()}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Thinking indicator */}
        {isThinking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: "4px 0 8px" }}>
            <div style={{ fontSize: 9, color: "#ffcc0066", marginBottom: 3, paddingLeft: 4, fontFamily: "'Orbitron', monospace" }}>
              GOGO
            </div>
            <div
              style={{
                display: "inline-flex",
                gap: 4,
                padding: "8px 12px",
                background: "rgba(255, 204, 0, 0.06)",
                border: "1px solid rgba(255, 204, 0, 0.15)",
                borderRadius: "12px 12px 12px 2px",
              }}
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                  transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }}
                  style={{ width: 5, height: 5, borderRadius: "50%", background: "#ffcc00" }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Interim voice transcript */}
        <AnimatePresence>
          {interimText && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", marginBottom: 8 }}
            >
              <div
                style={{
                  maxWidth: "90%",
                  padding: "7px 11px",
                  borderRadius: "12px 12px 2px 12px",
                  background: "rgba(0, 255, 136, 0.06)",
                  border: "1px dashed rgba(0, 255, 136, 0.25)",
                  color: "#00cc66",
                  fontSize: 12,
                  fontStyle: "italic",
                }}
              >
                {interimText}
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  style={{ marginLeft: 4, color: "#00ff88" }}
                >|</motion.span>
              </div>
              <div style={{ fontSize: 9, color: "#00ff8844", marginTop: 2, paddingRight: 4 }}>hearing...</div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* ── Input row ── */}
      <div
        className="gogo-chat-input-row"
        style={{
          padding: "8px 10px",
          borderTop: "1px solid rgba(0, 180, 255, 0.15)",
          display: "flex",
          gap: 6,
          alignItems: "center",
          flexShrink: 0,
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          disabled={isThinking}
          placeholder={isListening ? "Listening... (or type here)" : "Type a message..."}
          style={{
            flex: 1,
            background: "rgba(0, 20, 40, 0.8)",
            border: `1px solid ${isListening ? "rgba(0, 255, 136, 0.25)" : "rgba(0, 180, 255, 0.2)"}`,
            borderRadius: 6,
            color: "#a0d8ef",
            padding: "6px 10px",
            fontSize: 12,
            outline: "none",
            fontFamily: "'Exo 2', sans-serif",
            transition: "border-color 0.3s",
          }}
        />

        {/* Voice mode toggle button */}
        <button
          onClick={toggleVoiceMode}
          title={voiceMode ? "Stop voice mode" : "Start continuous voice mode"}
          style={{
            width: 32,
            height: 32,
            borderRadius: 6,
            border: `1px solid ${voiceMode ? `rgba(${isListening ? "0,255,136" : isSpeaking ? "255,136,0" : "0,180,255"},0.55)` : "rgba(0, 180, 255, 0.2)"}`,
            background: voiceMode
              ? `rgba(${isListening ? "0,255,136" : isSpeaking ? "255,136,0" : "0,180,255"},0.12)`
              : "rgba(0, 20, 40, 0.8)",
            color: voiceMode ? statusColor : "#446677",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            position: "relative",
            transition: "all 0.25s",
          }}
        >
          {voiceMode ? (
            <motion.div animate={{ scale: isListening ? [1, 1.15, 1] : 1 }} transition={{ duration: 0.6, repeat: isListening ? Infinity : 0 }}>
              <MicOff size={14} />
            </motion.div>
          ) : (
            <Mic size={14} />
          )}
          {voiceMode && isListening && (
            <motion.div
              animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
              style={{
                position: "absolute",
                inset: -2,
                borderRadius: 8,
                border: "1px solid #00ff88",
                pointerEvents: "none",
              }}
            />
          )}
        </button>

        {/* Send button */}
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || isThinking}
          style={{
            width: 32,
            height: 32,
            borderRadius: 6,
            border: "1px solid rgba(0, 180, 255, 0.3)",
            background: "rgba(0, 100, 200, 0.18)",
            color: "#00d4ff",
            cursor: input.trim() && !isThinking ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            opacity: !input.trim() || isThinking ? 0.35 : 1,
            transition: "opacity 0.2s",
          }}
        >
          <Send size={13} />
        </button>
      </div>

      {/* ── Speaking waveform footer ── */}
      <AnimatePresence>
        {isSpeaking && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{
              overflow: "hidden",
              borderTop: "1px solid rgba(255, 136, 0, 0.2)",
              background: "rgba(255, 136, 0, 0.05)",
              flexShrink: 0,
            }}
          >
            <div style={{ padding: "5px 12px", display: "flex", alignItems: "center", gap: 8 }}>
              <VoiceWave active={true} color="#ff8800" />
              <span style={{ color: "#ff8800", fontSize: 9, fontFamily: "'Orbitron', monospace", letterSpacing: "0.1em" }}>
                GOGO IS SPEAKING
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
