import { Cloud, Droplets, Wind, Thermometer } from "lucide-react";
import { Widget } from "./SystemStats";

export function WeatherWidget() {
  return (
    <Widget title="Weather" icon={<Cloud size={11} />}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div>
          <div
            style={{
              color: "#00d4ff",
              fontSize: 26,
              fontFamily: "'Orbitron', monospace",
              lineHeight: 1,
            }}
          >
            25.3°C
          </div>
          <div style={{ color: "#7ab8cc", fontSize: 10, marginTop: 3 }}>Queen City, PH</div>
          <div style={{ color: "#557788", fontSize: 10, marginTop: 1 }}>Overcast clouds</div>
        </div>
        <Cloud size={36} style={{ color: "#334455", opacity: 0.7 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        <StatRow icon={<Droplets size={10} />} label="Humidity" value="93%" />
        <StatRow icon={<Wind size={10} />} label="Wind" value="5.8 m/s" />
        <StatRow icon={<Thermometer size={10} />} label="Feels Like" value="25.1°C" />
        <StatRow icon={<Cloud size={10} />} label="Cloud" value="100%" />
      </div>
    </Widget>
  );
}

function StatRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <span style={{ color: "#00d4ff", opacity: 0.6 }}>{icon}</span>
      <div>
        <div style={{ color: "#334455", fontSize: 9 }}>{label}</div>
        <div style={{ color: "#a0d8ef", fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}>{value}</div>
      </div>
    </div>
  );
}
