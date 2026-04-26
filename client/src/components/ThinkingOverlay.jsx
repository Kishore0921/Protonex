import { motion, AnimatePresence } from 'framer-motion';
import { useStage } from '../context/StageContext';
import { useState, useEffect } from 'react';

/* Animated SVG spinner icon */
function SpinnerIcon() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      style={{ width: 56, height: 56 }}
    >
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
        <circle cx="28" cy="28" r="24" stroke="rgba(201,100,66,0.12)" strokeWidth="4" />
        <motion.path
          d="M28 4 A24 24 0 0 1 52 28"
          stroke="url(#spinGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <defs>
          <linearGradient id="spinGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c96442" />
            <stop offset="100%" stopColor="#d4913a" />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}

/* Pulsing concentric rings */
function PulseRings() {
  return (
    <div style={{ position: 'relative', width: 80, height: 80, margin: '0 auto' }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2px solid rgba(201,100,66,0.15)',
          }}
          animate={{
            scale: [1, 1.6 + i * 0.3, 1],
            opacity: [0.4, 0, 0.4],
          }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            delay: i * 0.5,
            ease: 'easeOut',
          }}
        />
      ))}
      <motion.div
        style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 20, height: 20,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #c96442, #d4913a)',
          boxShadow: '0 0 20px rgba(201,100,66,0.3)',
        }}
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/* Floating dots background */
function FloatingDots() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            width: i % 3 === 0 ? 10 : 6,
            height: i % 3 === 0 ? 10 : 6,
            borderRadius: i % 4 === 0 ? '3px' : '50%',
            background: i % 2 === 0
              ? 'rgba(201,100,66,0.12)'
              : 'rgba(212,145,58,0.1)',
            left: `${8 + (i * 7.5) % 85}%`,
            top: `${10 + (i * 13) % 80}%`,
          }}
          animate={{
            y: [0, -(20 + i * 3), 0],
            x: [0, (i % 2 === 0 ? 12 : -12), 0],
            opacity: [0.15, 0.35, 0.15],
          }}
          transition={{
            duration: 3 + i * 0.4,
            repeat: Infinity,
            delay: i * 0.3,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

export default function ThinkingOverlay() {
  const { state } = useStage();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!state.isThinking) {
      setProgress(0);
      return;
    }

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95;
        return prev + Math.random() * 6 + 2;
      });
    }, 700);

    return () => clearInterval(progressInterval);
  }, [state.isThinking]);

  return (
    <AnimatePresence>
      {state.isThinking && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            background: 'rgba(244, 241, 236, 0.94)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <FloatingDots />

          <motion.div
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center max-w-sm w-full mx-6"
          >
            {/* Pulse rings */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              style={{ marginBottom: 32 }}
            >
              <PulseRings />
            </motion.div>

            {/* Spinner */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              style={{ marginBottom: 28 }}
            >
              <SpinnerIcon />
            </motion.div>

            {/* Message — clean single line */}
            <motion.p
              key={state.thinkingMessage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#1a1a2e',
                textAlign: 'center',
                marginBottom: 24,
              }}
            >
              {state.thinkingMessage}
            </motion.p>

            {/* Progress bar */}
            <div style={{
              width: '100%',
              height: 6,
              borderRadius: 100,
              background: 'rgba(0,0,0,0.06)',
              overflow: 'hidden',
              marginBottom: 12,
            }}>
              <motion.div
                style={{
                  height: '100%',
                  borderRadius: 100,
                  background: 'linear-gradient(90deg, #c96442, #d4913a)',
                }}
                animate={{ width: `${Math.min(progress, 95)}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>

            {/* Percentage */}
            <motion.span
              style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af' }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {Math.round(Math.min(progress, 95))}%
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
