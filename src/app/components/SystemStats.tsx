import { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";

export function SystemStats() {
  const [cpu, setCpu] = useState(5);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setCpu(Math.floor(Math.random() * 18) + 2);
      setUptime((u) => u + 1);
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const memory = 71;
  const diskUsed = 383.1;
  const diskTotal = 476;
  const diskPct = Math.round((diskUsed / diskTotal) * 100);

  const formatUptime = (secs: number) => {
    const h = Math.floor(secs / 3600).toString().padStart(2, "0");
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const Bar = ({ value, color = "#00d4ff" }: { value: number; color?: string }) => (
    <div
      style={{
        height: 4,
        background: "rgba(0, 180, 255, 0.1)",
        borderRadius: 2,
        overflow: "hidden",
        flex: 1,
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${value}%`,
          background: `linear-gradient(90deg, ${color}88, ${color})`,
          borderRadius: 2,
          transition: "width 0.5s ease",
          boxShadow: `0 0 6px ${color}66`,
        }}
      />
    </div>
  );

  return (
    <Widget title="System Stats" icon={<RefreshCw size={11} />}>
      <Row label="CPU" value={`${cpu}%`}>
        <Bar value={cpu} color={cpu > 70 ? "#ff4444" : "#00d4ff"} />
      </Row>
      <Row label="Memory" value={`${memory}%`}>
        <Bar value={memory} color={memory > 80 ? "#ffaa00" : "#00d4ff"} />
      </Row>
      <Row label="Disk" value={`${diskUsed}/${diskTotal} GB`}>
        <Bar value={diskPct} color="#0088ff" />
      </Row>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        <Stat label="Uptime" value={formatUptime(uptime)} />
        <Stat label="Network" value="Active" />
      </div>
    </Widget>
  );
}

function Row({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
        <span style={{ color: "#446677", fontSize: 10, fontFamily: "'Exo 2', sans-serif" }}>{label}</span>
        <span style={{ color: "#a0d8ef", fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}>{value}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>{children}</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ color: "#334455", fontSize: 9 }}>{label}</div>
      <div style={{ color: "#00d4ff", fontSize: 11, fontFamily: "'Share Tech Mono', monospace" }}>{value}</div>
    </div>
  );
}

export function Widget({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "rgba(2, 10, 24, 0.85)",
        border: "1px solid rgba(0, 180, 255, 0.18)",
        borderRadius: 8,
        padding: "8px 10px",
        fontFamily: "'Exo 2', sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
          paddingBottom: 6,
          borderBottom: "1px solid rgba(0, 180, 255, 0.1)",
        }}
      >
        <span style={{ color: "#a0d8ef", fontSize: 10, fontFamily: "'Orbitron', monospace", letterSpacing: "0.08em" }}>
          {title.toUpperCase()}
        </span>
        <span style={{ color: "#334455" }}>{icon}</span>
      </div>
      {children}
    </div>
  );
}
