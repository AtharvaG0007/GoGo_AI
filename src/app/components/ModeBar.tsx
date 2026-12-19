import { Brain, Code2, Search, BookOpen, Palette } from "lucide-react";

const MODES = [
  { id: "Normal", label: "NORMAL", icon: Brain },
  { id: "Coding", label: "CODE", icon: Code2 },
  { id: "Research", label: "RESEARCH", icon: Search },
  { id: "Study", label: "STUDY", icon: BookOpen },
  { id: "Creative", label: "CREATIVE", icon: Palette },
];

interface ModeBarProps {
  currentMode: string;
  onModeChange: (mode: string) => void;
}

export function ModeBar({ currentMode, onModeChange }: ModeBarProps) {
  return (
    <div
      className="gogo-modebar-inner"
      style={{
        display: "flex",
        gap: 6,
        padding: "6px 10px",
        background: "rgba(0, 5, 15, 0.6)",
        borderTop: "1px solid rgba(0, 180, 255, 0.1)",
        justifyContent: "center",
        flexWrap: "wrap",
      }}
    >
      {MODES.map(({ id, label, icon: Icon }) => {
        const active = currentMode === id;
        return (
          <button
            key={id}
            onClick={() => onModeChange(id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "5px 12px",
              background: active ? "rgba(0, 120, 255, 0.2)" : "rgba(0, 20, 40, 0.6)",
              border: `1px solid ${active ? "rgba(0, 180, 255, 0.5)" : "rgba(0, 180, 255, 0.12)"}`,
              borderRadius: 5,
              color: active ? "#00d4ff" : "#334455",
              cursor: "pointer",
              fontSize: 9,
              fontFamily: "'Orbitron', monospace",
              letterSpacing: "0.08em",
              transition: "all 0.2s",
              boxShadow: active ? "0 0 12px rgba(0, 180, 255, 0.2)" : "none",
            }}
          >
            <Icon size={11} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
