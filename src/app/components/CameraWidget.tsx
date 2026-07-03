import { useRef, useState, useEffect } from "react";
import { Camera, CameraOff, Maximize2 } from "lucide-react";
import { Widget } from "./SystemStats";

export function CameraWidget() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setActive(true);
      setError("");
    } catch {
      setError("Camera access denied");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  return (
    <Widget title="Camera" icon={<Camera size={11} />}>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4/3",
          background: "rgba(0, 5, 15, 0.9)",
          border: "1px solid rgba(0, 180, 255, 0.15)",
          borderRadius: 6,
          overflow: "hidden",
          marginBottom: 8,
        }}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: active ? "block" : "none",
          }}
        />

        {!active && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#334455",
            }}
          >
            <CameraOff size={20} />
            {error ? (
              <span style={{ fontSize: 9, color: "#ff4444", marginTop: 4 }}>{error}</span>
            ) : (
              <span style={{ fontSize: 9, marginTop: 4 }}>Camera off</span>
            )}
          </div>
        )}

        {active && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              border: "1px solid rgba(0, 255, 136, 0.25)",
              borderRadius: 6,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Corner markers */}
        {active && (
          <>
            <Corner pos={{ top: 4, left: 4 }} />
            <Corner pos={{ top: 4, right: 4 }} />
            <Corner pos={{ bottom: 4, left: 4 }} />
            <Corner pos={{ bottom: 4, right: 4 }} />
          </>
        )}
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <button
          onClick={active ? stopCamera : startCamera}
          style={{
            flex: 1,
            padding: "5px 0",
            background: active ? "rgba(255, 80, 80, 0.15)" : "rgba(0, 255, 136, 0.1)",
            border: `1px solid ${active ? "rgba(255, 80, 80, 0.3)" : "rgba(0, 255, 136, 0.25)"}`,
            borderRadius: 4,
            color: active ? "#ff5555" : "#00ff88",
            fontSize: 10,
            cursor: "pointer",
            fontFamily: "'Orbitron', monospace",
            letterSpacing: "0.05em",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
          }}
        >
          {active ? <CameraOff size={10} /> : <Camera size={10} />}
          {active ? "STOP" : "START"}
        </button>
        <button
          style={{
            padding: "5px 8px",
            background: "rgba(0, 100, 200, 0.1)",
            border: "1px solid rgba(0, 180, 255, 0.2)",
            borderRadius: 4,
            color: "#446677",
            cursor: "pointer",
          }}
        >
          <Maximize2 size={11} />
        </button>
      </div>

      {active && (
        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 5 }}>
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: "#00ff88",
              boxShadow: "0 0 6px #00ff88",
              animation: "pulse 2s infinite",
            }}
          />
          <span style={{ color: "#00ff88", fontSize: 9, fontFamily: "'Orbitron', monospace" }}>
            CAMERA ACTIVE
          </span>
        </div>
      )}
    </Widget>
  );
}

function Corner({ pos }: { pos: React.CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        width: 10,
        height: 10,
        borderColor: "#00ff88",
        borderStyle: "solid",
        borderWidth: 0,
        borderTopWidth: pos.top !== undefined ? 1.5 : 0,
        borderBottomWidth: pos.bottom !== undefined ? 1.5 : 0,
        borderLeftWidth: pos.left !== undefined ? 1.5 : 0,
        borderRightWidth: pos.right !== undefined ? 1.5 : 0,
        ...pos,
      }}
    />
  );
}
