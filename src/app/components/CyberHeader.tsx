import { useState, useEffect } from "react";
import { Wifi, Battery, Signal } from "lucide-react";

interface CyberHeaderProps {
  onOpenSettings: () => void;
}

export function CyberHeader({ onOpenSettings }: CyberHeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = time.getHours();
  const mins = pad(time.getMinutes());
  const secs = pad(time.getSeconds());
  const ampm = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 || 12;
  const dateStr = time.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <header
      style={{
        background: "rgba(2, 10, 25, 0.95)",
        borderBottom: "1px solid rgba(0, 200, 255, 0.2)",
        fontFamily: "'Orbitron', monospace",
      }}
      className="gogo-header flex items-center justify-between px-4 py-2 relative z-50 shrink-0"
    >
      {/* Left: Logo */}
      <div className="flex items-center gap-2">
        <div
          style={{ color: "#00d4ff", letterSpacing: "0.15em" }}
          className="flex items-center gap-2"
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#00ff88",
              boxShadow: "0 0 8px #00ff88",
              animation: "pulse 2s infinite",
            }}
          />
          <span style={{ fontSize: 13 }}>GOGO</span>
          <span style={{ fontSize: 10, color: "#00ff88", marginLeft: 2 }}>● Online</span>
        </div>
      </div>

      {/* Center: Time + Date */}
      <div className="gogo-header-clock absolute left-1/2 -translate-x-1/2 flex items-center gap-3">
        <span style={{ color: "#a0d8ef", fontSize: 12 }}>
          {h12}:{mins}:{secs} {ampm}
        </span>
        <span style={{ color: "rgba(0, 200, 255, 0.4)", fontSize: 12 }}>|</span>
        <span style={{ color: "#a0d8ef", fontSize: 12 }}>{dateStr}</span>
      </div>

      {/* Right: Stats + Settings */}
      <div className="gogo-header-status flex items-center gap-3">
        <div style={{ color: "#a0d8ef", fontSize: 11 }} className="flex items-center gap-1">
          <Wifi size={12} style={{ color: "#00d4ff" }} />
          <span>Connected</span>
        </div>
        <div style={{ color: "#a0d8ef", fontSize: 11 }} className="flex items-center gap-1">
          <Battery size={12} style={{ color: "#00d4ff" }} />
          <span>98%</span>
        </div>
        <div style={{ color: "#a0d8ef", fontSize: 11 }} className="flex items-center gap-1">
          <Signal size={12} style={{ color: "#00d4ff" }} />
          <span>25.3°C</span>
        </div>
        <button
          onClick={onOpenSettings}
          style={{
            background: "rgba(0, 180, 255, 0.1)",
            border: "1px solid rgba(0, 180, 255, 0.3)",
            color: "#00d4ff",
            borderRadius: 4,
            padding: "2px 8px",
            fontSize: 10,
            cursor: "pointer",
            fontFamily: "'Orbitron', monospace",
            letterSpacing: "0.05em",
          }}
        >
          API KEY
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </header>
  );
}
