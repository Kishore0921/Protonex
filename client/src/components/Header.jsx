import { useStage, STAGES } from '../context/StageContext';
import { motion } from 'framer-motion';

const stageLabels = {
  upload: { label: 'Upload', icon: '📄' },
  detect: { label: 'Detect', icon: '🔍' },
  generate: { label: 'Generate', icon: '⚡' },
  solve: { label: 'Solve', icon: '💻' },
  prove: { label: 'Prove', icon: '✅' },
};

export default function Header() {
  const { state } = useStage();
  const currentIndex = STAGES.indexOf(state.currentStage);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className="fixed top-0 left-0 right-0 z-40"
      style={{
        background: 'rgba(244, 241, 236, 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{
            background: 'linear-gradient(135deg, #c96442, #d4913a)',
            boxShadow: '0 3px 12px rgba(201, 100, 66, 0.3)',
          }}>
            <span className="text-white font-bold text-sm">V</span>
          </div>
          <h1 className="text-xl font-bold">
            <span className="gradient-text">VantEdge</span>
          </h1>
        </motion.div>

        {/* Stage Indicator */}
        <nav className="hidden md:flex items-center gap-1">
          {STAGES.map((stage, index) => {
            const isActive = index === currentIndex;
            const isPast = index < currentIndex;
            const info = stageLabels[stage];

            return (
              <motion.div
                key={stage}
                className="flex items-center"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.08, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              >
                <motion.div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
                  animate={{
                    background: isActive
                      ? 'rgba(201, 100, 66, 0.12)'
                      : 'transparent',
                    color: isActive
                      ? '#c96442'
                      : isPast
                      ? '#2d9f6f'
                      : '#9ca3af',
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <span>{isPast ? '✓' : info.icon}</span>
                  <span className="font-medium">{info.label}</span>
                </motion.div>
                {index < STAGES.length - 1 && (
                  <div
                    className="w-6 h-px mx-1"
                    style={{
                      background: isPast
                        ? '#2d9f6f'
                        : 'rgba(0,0,0,0.1)',
                    }}
                  />
                )}
              </motion.div>
            );
          })}
        </nav>

      </div>
    </motion.header>
  );
}
