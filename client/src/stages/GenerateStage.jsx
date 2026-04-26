import { motion } from 'framer-motion';
import { useStage } from '../context/StageContext';

const domainIcons = {
  Healthcare: '🏥',
  Traffic: '🚦',
  Finance: '💰',
};

export default function GenerateStage() {
  const { state, dispatch } = useStage();
  const { problem, selectedGap } = state;

  if (!problem) return null;

  const handleStartSolving = () => {
    dispatch({ type: 'SET_STAGE', payload: 'solve' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl mx-auto"
    >
      {/* Bridging Banner */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        className="glass-card mb-6 flex items-center gap-3"
        style={{
          padding: '14px 20px',
          borderLeft: '4px solid #c96442',
        }}
      >
        <motion.span
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ color: '#c96442' }}
        >
          ⚡
        </motion.span>
        <span className="text-sm" style={{ color: '#5a5f72' }}>
          Bridging Gap:{' '}
          <strong style={{ color: '#1a1a2e' }}>{selectedGap?.skill}</strong>
        </span>
      </motion.div>

      {/* Problem Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        className="glass-card gradient-border relative overflow-hidden"
      >
        {/* Domain + SDG header */}
        <div className="flex items-center justify-between mb-6">
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            <motion.span
              className="text-2xl"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            >
              {domainIcons[problem.domain] || '🌍'}
            </motion.span>
            <div>
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: '#c96442' }}
              >
                {problem.domain} Domain
              </span>
              <span className="mx-2" style={{ color: '#d1d5db' }}>·</span>
              <span className="text-xs" style={{ color: '#5a5f72' }}>
                {problem.sdgAlignment}
              </span>
            </div>
          </motion.div>
          <div className="flex items-center gap-2">
            <motion.span
              className="badge"
              style={{
                background: 'rgba(201, 100, 66, 0.08)',
                color: '#c96442',
                border: '1px solid rgba(201, 100, 66, 0.2)',
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            >
              {problem.difficulty}
            </motion.span>
            <motion.span
              className="badge"
              style={{
                background: 'rgba(212, 145, 58, 0.08)',
                color: '#d4913a',
                border: '1px solid rgba(212, 145, 58, 0.2)',
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
            >
              ⏱ {problem.estimatedTime}
            </motion.span>
          </div>
        </div>

        {/* Title */}
        <motion.h2
          className="text-2xl font-bold mb-5"
          style={{ color: '#1a1a2e' }}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          {problem.title}
        </motion.h2>

        {/* Scenario */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <h4
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: '#9ca3af' }}
          >
            Scenario
          </h4>
          <p
            className="text-sm leading-relaxed whitespace-pre-line"
            style={{ color: '#5a5f72' }}
          >
            {problem.scenario}
          </p>
        </motion.div>

        {/* Requirements */}
        <div className="mb-6">
          <h4
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: '#9ca3af' }}
          >
            Requirements
          </h4>
          <div className="space-y-2">
            {problem.requirements.map((req, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.1, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                className="flex items-start gap-3 p-3 rounded-xl"
                style={{ background: 'rgba(201, 100, 66, 0.04)' }}
              >
                <motion.span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                  style={{
                    background: 'linear-gradient(135deg, #c96442, #d4913a)',
                    color: 'white',
                    boxShadow: '0 2px 6px rgba(201, 100, 66, 0.3)',
                  }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.8 + i * 0.1, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  {i + 1}
                </motion.span>
                <span className="text-sm" style={{ color: '#3d3d56' }}>
                  {req}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Expected Output */}
        <motion.div
          className="p-4 rounded-xl mb-6"
          style={{
            background: 'rgba(45, 159, 111, 0.06)',
            border: '1px solid rgba(45, 159, 111, 0.15)',
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <h4
            className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: '#2d9f6f' }}
          >
            Expected Output
          </h4>
          <p className="text-sm" style={{ color: '#3d3d56' }}>
            {problem.expectedOutput}
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="flex justify-end"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          <motion.button
            className="btn-primary text-base"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleStartSolving}
          >
            💻 Start Solving →
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
