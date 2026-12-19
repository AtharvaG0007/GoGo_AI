import { motion } from "motion/react";

interface CyberOrbProps {
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  currentMode: string;
}

export function CyberOrb({ isListening, isSpeaking, isThinking }: CyberOrbProps) {
  const coreColor = isListening ? "#00ff88" : isSpeaking ? "#ff6b00" : isThinking ? "#ffcc00" : "#00d4ff";
  const coreGlow = isListening ? "#00ff88" : isSpeaking ? "#ff6b00" : isThinking ? "#ffcc00" : "#00aaff";

  return (
    <div className="gogo-orb-root flex flex-col items-center justify-center gap-4">
      {/* Orb */}
      <div className="relative flex items-center justify-center" style={{ width: 260, height: 260 }}>
        {/* Outer spinning ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            width: 250,
            height: 250,
            borderRadius: "50%",
            border: "1px dashed rgba(0, 200, 255, 0.3)",
          }}
        />

        {/* Second ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            width: 200,
            height: 200,
            borderRadius: "50%",
            border: `1px solid rgba(0, 180, 255, 0.4)`,
          }}
        >
          {/* Orbiting dot */}
          <div
            style={{
              position: "absolute",
              top: -4,
              left: "50%",
              transform: "translateX(-50%)",
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: coreColor,
              boxShadow: `0 0 8px ${coreColor}`,
            }}
          />
        </motion.div>

        {/* Third ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            width: 150,
            height: 150,
            borderRadius: "50%",
            border: `1px solid rgba(0, 200, 255, 0.35)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: -4,
              left: "50%",
              transform: "translateX(-50%)",
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: "#0066ff",
              boxShadow: "0 0 6px #0066ff",
            }}
          />
        </motion.div>

        {/* Inner glow sphere */}
        <motion.div
          animate={{
            scale: isListening || isSpeaking ? [1, 1.12, 1] : [1, 1.04, 1],
          }}
          transition={{
            duration: isListening ? 0.6 : isSpeaking ? 0.4 : 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            width: 90,
            height: 90,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 35%, ${coreColor}33, ${coreGlow}11 60%, transparent)`,
            border: `1.5px solid ${coreColor}88`,
            boxShadow: `0 0 30px ${coreGlow}44, 0 0 60px ${coreGlow}22, inset 0 0 20px ${coreGlow}22`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: coreColor,
              boxShadow: `0 0 16px ${coreColor}, 0 0 32px ${coreColor}88`,
            }}
          />
        </motion.div>

        {/* Pulse rings on active state */}
        {(isListening || isSpeaking) && (
          <>
            <motion.div
              animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
              style={{
                position: "absolute",
                width: 90,
                height: 90,
                borderRadius: "50%",
                border: `1px solid ${coreColor}`,
              }}
            />
            <motion.div
              animate={{ scale: [1, 1.8], opacity: [0.4, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut", delay: 0.3 }}
              style={{
                position: "absolute",
                width: 90,
                height: 90,
                borderRadius: "50%",
                border: `1px solid ${coreColor}`,
              }}
            />
          </>
        )}

        {/* Thinking dots */}
        {isThinking && (
          <div style={{ position: "absolute", bottom: 24, display: "flex", gap: 5 }}>
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.2, 1, 0.2], y: [0, -4, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: "#ffcc00",
                  boxShadow: "0 0 6px #ffcc00",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Label */}
      <div className="text-center" style={{ fontFamily: "'Orbitron', monospace" }}>
        <div
          style={{
            color: "#00d4ff",
            fontSize: 22,
            letterSpacing: "0.3em",
            textShadow: "0 0 20px #00d4ff88",
          }}
        >
          GOGO
        </div>
        <div
          style={{
            color: isListening ? "#00ff88" : isSpeaking ? "#ff8800" : isThinking ? "#ffcc00" : "#0099cc",
            fontSize: 10,
            letterSpacing: "0.15em",
            marginTop: 4,
          }}
        >
          {isListening
            ? "● LISTENING..."
            : isSpeaking
            ? "● SPEAKING..."
            : isThinking
            ? "● PROCESSING..."
            : "● STANDBY"}
        </div>
      </div>
    </div>
  );
}
