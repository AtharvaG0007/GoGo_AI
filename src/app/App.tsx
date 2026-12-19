import { useState, useEffect } from "react";
import { CyberHeader } from "./components/CyberHeader";
import { CyberOrb } from "./components/CyberOrb";
import { ChatPanel, type Message } from "./components/ChatPanel";
import { SystemStats } from "./components/SystemStats";
import { WeatherWidget } from "./components/WeatherWidget";
import { CameraWidget } from "./components/CameraWidget";
import { ApiKeyModal } from "./components/ApiKeyModal";
import { ModeBar } from "./components/ModeBar";

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("gogo_api_key") || "");
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [currentMode, setCurrentMode] = useState("Normal");

  useEffect(() => {
    if (!apiKey) {
      setApiModalOpen(true);
    } else {
      // Greet on load
      const greeting: Message = {
        id: "greeting",
        role: "assistant",
        text: "Hello, I am GOGO — your intelligent AI assistant created by Atharva Gogawale. I'm online and ready to assist you. How can I help you today?",
        timestamp: new Date(),
      };
      setMessages([greeting]);
    }
  }, []);

  const handleSaveKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("gogo_api_key", key);
    if (messages.length === 0) {
      setMessages([
        {
          id: "greeting",
          role: "assistant",
          text: "Hello, I am GOGO — your intelligent AI assistant created by Atharva Gogawale. I'm online and ready to assist you. How can I help you today?",
          timestamp: new Date(),
        },
      ]);
    }
  };

  return (
    <div
      className="gogo-shell"
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#030d1a",
        color: "#a0d8ef",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Scanline overlay */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 180, 255, 0.012) 2px, rgba(0, 180, 255, 0.012) 4px)",
        }}
      />

      {/* Background grid */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          backgroundImage:
            "linear-gradient(rgba(0, 80, 160, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 80, 160, 0.04) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Radial glow in center */}
      <div
        style={{
          position: "fixed",
          top: "40%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "60vw",
          height: "60vh",
          background: "radial-gradient(ellipse, rgba(0, 100, 200, 0.06) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Header */}
      <CyberHeader onOpenSettings={() => setApiModalOpen(true)} />

      {/* Main content */}
      <div
        className="gogo-main"
        style={{
          flex: 1,
          display: "flex",
          gap: 6,
          padding: "6px",
          overflow: "hidden",
          position: "relative",
          zIndex: 1,
          minHeight: 0,
        }}
      >
        {/* Left column — widgets */}
        <div
          className="gogo-sidebar"
          style={{
            width: 195,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            overflowY: "auto",
            flexShrink: 0,
            scrollbarWidth: "none",
          }}
        >
          <SystemStats />
          <WeatherWidget />
          <CameraWidget />
        </div>

        {/* Center column — orb */}
        <div
          className="gogo-orb-panel"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            minWidth: 0,
          }}
        >
          <CyberOrb
            isListening={isListening}
            isSpeaking={isSpeaking}
            isThinking={isThinking}
            currentMode={currentMode}
          />

          {/* Mode indicator under orb */}
          <div
            style={{
              marginTop: 16,
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "'Orbitron', monospace",
              fontSize: 9,
              color: "#334455",
              letterSpacing: "0.1em",
            }}
          >
            <span>MODE:</span>
            <span style={{ color: "#00d4ff" }}>{currentMode.toUpperCase()}</span>
          </div>

          {/* API key indicator */}
          {!apiKey && (
            <div
              style={{
                marginTop: 10,
                padding: "6px 14px",
                background: "rgba(255, 100, 0, 0.1)",
                border: "1px solid rgba(255, 100, 0, 0.3)",
                borderRadius: 6,
                color: "#ff8844",
                fontSize: 10,
                fontFamily: "'Orbitron', monospace",
                letterSpacing: "0.05em",
                cursor: "pointer",
              }}
              onClick={() => setApiModalOpen(true)}
            >
              ⚠ API KEY REQUIRED — CLICK TO CONFIGURE
            </div>
          )}
        </div>

        {/* Right column — chat */}
        <div
          className="gogo-chat-panel"
          style={{
            width: 290,
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            minHeight: 0,
          }}
        >
          <ChatPanel
            apiKey={apiKey}
            currentMode={currentMode}
            isListening={isListening}
            isSpeaking={isSpeaking}
            isThinking={isThinking}
            messages={messages}
            onMessagesChange={setMessages}
            onListeningChange={setIsListening}
            onSpeakingChange={setIsSpeaking}
            onThinkingChange={setIsThinking}
            voiceEnabled={voiceEnabled}
            onVoiceToggle={() => setVoiceEnabled((v) => !v)}
          />
        </div>
      </div>

      {/* Mode bar */}
      <div className="gogo-modebar" style={{ position: "relative", zIndex: 1 }}>
        <ModeBar currentMode={currentMode} onModeChange={setCurrentMode} />
      </div>

      {/* API Key Modal */}
      <ApiKeyModal
        open={apiModalOpen}
        initialKey={apiKey}
        onSave={handleSaveKey}
        onClose={() => setApiModalOpen(false)}
      />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 8px currentColor; }
          50% { opacity: 0.5; box-shadow: 0 0 4px currentColor; }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(0, 180, 255, 0.2); border-radius: 2px; }
        input::placeholder { color: #334455 !important; }
        body { background: #030d1a !important; }
      `}</style>
    </div>
  );
}
