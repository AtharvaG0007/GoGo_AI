import { useState } from "react";
import { Key, X, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ApiKeyModalProps {
  open: boolean;
  initialKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

export function ApiKeyModal({ open, initialKey, onSave, onClose }: ApiKeyModalProps) {
  const [value, setValue] = useState(initialKey);

  const handleSave = () => {
    if (value.trim()) {
      onSave(value.trim());
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 5, 20, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            style={{
              width: 420,
              background: "rgba(2, 10, 28, 0.97)",
              border: "1px solid rgba(0, 200, 255, 0.3)",
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: "0 0 60px rgba(0, 180, 255, 0.15), 0 20px 60px rgba(0,0,0,0.5)",
              fontFamily: "'Exo 2', sans-serif",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "14px 18px",
                borderBottom: "1px solid rgba(0, 180, 255, 0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(0, 50, 100, 0.15)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Key size={14} style={{ color: "#00d4ff" }} />
                <span
                  style={{ color: "#00d4ff", fontSize: 12, fontFamily: "'Orbitron', monospace", letterSpacing: "0.1em" }}
                >
                  GEMINI API CONFIGURATION
                </span>
              </div>
              <button
                onClick={onClose}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#446677", padding: 2 }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: "20px 18px" }}>
              <div style={{ color: "#7ab8d4", fontSize: 12, marginBottom: 6 }}>
                Enter your Google Gemini API Key to activate GOGO's intelligence.
              </div>
              <div style={{ color: "#446677", fontSize: 11, marginBottom: 16 }}>
                Your key is stored locally in your browser and never shared.
              </div>

              <div style={{ marginBottom: 12 }}>
                <label
                  style={{ display: "block", color: "#5588aa", fontSize: 10, marginBottom: 6, fontFamily: "'Orbitron', monospace" }}
                >
                  GEMINI API KEY
                </label>
                <input
                  type="password"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  placeholder="AIza..."
                  autoFocus
                  style={{
                    width: "100%",
                    background: "rgba(0, 20, 40, 0.8)",
                    border: "1px solid rgba(0, 180, 255, 0.25)",
                    borderRadius: 6,
                    color: "#a0d8ef",
                    padding: "9px 12px",
                    fontSize: 13,
                    outline: "none",
                    fontFamily: "'Share Tech Mono', monospace",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  color: "#0099cc",
                  fontSize: 11,
                  textDecoration: "none",
                  marginBottom: 20,
                }}
              >
                <ExternalLink size={11} />
                Get a free Gemini API key at aistudio.google.com
              </a>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={onClose}
                  style={{
                    flex: 1,
                    padding: "9px",
                    background: "rgba(0, 20, 40, 0.6)",
                    border: "1px solid rgba(0, 180, 255, 0.15)",
                    borderRadius: 6,
                    color: "#446677",
                    cursor: "pointer",
                    fontSize: 11,
                    fontFamily: "'Orbitron', monospace",
                    letterSpacing: "0.05em",
                  }}
                >
                  CANCEL
                </button>
                <button
                  onClick={handleSave}
                  disabled={!value.trim()}
                  style={{
                    flex: 2,
                    padding: "9px",
                    background: "rgba(0, 100, 200, 0.3)",
                    border: "1px solid rgba(0, 180, 255, 0.4)",
                    borderRadius: 6,
                    color: "#00d4ff",
                    cursor: value.trim() ? "pointer" : "not-allowed",
                    fontSize: 11,
                    fontFamily: "'Orbitron', monospace",
                    letterSpacing: "0.05em",
                    opacity: value.trim() ? 1 : 0.5,
                    boxShadow: value.trim() ? "0 0 16px rgba(0, 180, 255, 0.2)" : "none",
                  }}
                >
                  ACTIVATE GOGO
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
