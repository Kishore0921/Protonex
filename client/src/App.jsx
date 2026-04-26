import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStage } from './context/StageContext';
import Header from './components/Header';
import ThinkingOverlay from './components/ThinkingOverlay';
import LandingPage from './components/LandingPage';
import UploadStage from './stages/UploadStage';
import DetectStage from './stages/DetectStage';
import GenerateStage from './stages/GenerateStage';
import SolveStage from './stages/SolveStage';
import ProveStage from './stages/ProveStage';

const stageComponents = {
  upload: UploadStage,
  detect: DetectStage,
  generate: GenerateStage,
  solve: SolveStage,
  prove: ProveStage,
};

/* Floating decorative shapes that drift on page load */
function FloatingDecorations() {
  const shapes = [
    { type: 'circle', size: 60, top: '12%', left: '5%', delay: 0, duration: 8 },
    { type: 'ring', size: 40, top: '25%', right: '8%', delay: 1.5, duration: 10 },
    { type: 'dot', size: 8, top: '45%', left: '3%', delay: 0.5, duration: 6 },
    { type: 'square', size: 24, top: '60%', right: '4%', delay: 2, duration: 9 },
    { type: 'dot', size: 6, top: '70%', left: '10%', delay: 1, duration: 7 },
    { type: 'circle', size: 30, top: '80%', right: '12%', delay: 0.8, duration: 11 },
    { type: 'ring', size: 50, top: '15%', right: '25%', delay: 2.5, duration: 12 },
    { type: 'dot', size: 10, top: '35%', left: '15%', delay: 1.8, duration: 8 },
    { type: 'square', size: 18, top: '90%', left: '20%', delay: 3, duration: 10 },
  ];

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {shapes.map((s, i) => (
        <motion.div
          key={i}
          className={`floating-shape ${s.type}`}
          style={{
            width: s.size,
            height: s.size,
            top: s.top,
            left: s.left,
            right: s.right,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 0.08, 0.04, 0.08],
            scale: [0, 1, 0.95, 1],
            y: [0, -20, 10, 0],
            x: [0, 10, -5, 0],
          }}
          transition={{
            delay: s.delay,
            duration: s.duration,
            repeat: Infinity,
            repeatType: 'loop',
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

function Dashboard() {
  const { state } = useStage();
  const StageComponent = stageComponents[state.currentStage];

  return (
    <motion.div
      className="min-h-screen relative"
      style={{ background: '#f4f1ec' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background */}
      <div className="bg-grid" />

      {/* Floating animated decorations */}
      <FloatingDecorations />

      {/* Header */}
      <Header />

      {/* Thinking Overlay */}
      <ThinkingOverlay />

      {/* Main Content */}
      <main className="relative z-10 pt-24 pb-16 px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.currentStage}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {StageComponent && <StageComponent />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center pb-6">
        <p className="text-xs" style={{ color: '#9ca3af' }}>
          VantEdge — Adaptive Education System · Powered by AI
        </p>
      </footer>
    </motion.div>
  );
}

export default function App() {
  const [showLanding, setShowLanding] = useState(true);

  return (
    <AnimatePresence mode="wait">
      {showLanding ? (
        <motion.div
          key="landing"
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.4 }}
        >
          <LandingPage onEnter={() => setShowLanding(false)} />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Dashboard />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
