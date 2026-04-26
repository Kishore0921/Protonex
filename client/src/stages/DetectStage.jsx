import { motion } from 'framer-motion';
import { useStage } from '../context/StageContext';
import { generateProblem } from '../utils/api';

const GENERATE_STEPS = [
  'Analyzing skill gap requirements...',
  'Selecting optimal real-world domain...',
  'Mapping to industry dataset context...',
  'Crafting problem scenario...',
  'Generating requirements and rubric...',
  'Finalizing challenge...',
];

const severityColors = {
  critical: { bg: 'rgba(201, 66, 98, 0.08)', border: 'rgba(201, 66, 98, 0.2)', text: '#c94262', accent: '#c94262' },
  high: { bg: 'rgba(212, 145, 58, 0.08)', border: 'rgba(212, 145, 58, 0.2)', text: '#d4913a', accent: '#d4913a' },
  medium: { bg: 'rgba(58, 143, 189, 0.08)', border: 'rgba(58, 143, 189, 0.2)', text: '#3a8fbd', accent: '#3a8fbd' },
};

export default function DetectStage() {
  const { state, dispatch, setThinking } = useStage();

  const handleGenerateProblem = async (gap) => {
    dispatch({ type: 'SET_SELECTED_GAP', payload: gap });
    setThinking(true, 'Generating a real-world challenge...', GENERATE_STEPS);

    const minDelay = new Promise((resolve) => setTimeout(resolve, 6000));

    try {
      const [result] = await Promise.all([
        generateProblem(state.sessionId, gap),
        minDelay,
      ]);

      dispatch({ type: 'SET_PROBLEM', payload: result.problem });
      setThinking(false);
      dispatch({ type: 'SET_STAGE', payload: 'generate' });
    } catch (error) {
      console.error('Generation failed:', error);
      setThinking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          className="flex items-center gap-3 mb-2"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #c96442, #d4913a)',
              boxShadow: '0 4px 12px rgba(201, 100, 66, 0.25)',
            }}
          >
            <span className="text-lg">🔍</span>
          </motion.div>
          <h2 className="text-3xl font-bold">
            <span className="gradient-text">Gap Analysis Complete</span>
          </h2>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{ color: '#5a5f72' }}
        >
          We found <strong style={{ color: '#c94262' }}>{state.gaps.length} critical skill gaps</strong> in your syllabus
        </motion.p>
      </div>

      {/* Summary Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        className="glass-card flex items-center justify-between mb-6"
        style={{ padding: '16px 24px' }}
      >
        <div className="flex items-center gap-6">
          {[
            { label: 'Coverage', value: `${state.coveragePercentage}%`, isGradient: true },
            { label: 'Skills Analyzed', value: state.totalSkillsAnalyzed },
            { label: 'Gaps Found', value: state.gaps.length, color: '#c94262' },
          ].map((metric, i) => (
            <motion.div
              key={i}
              className="flex flex-col"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <p className="text-xs uppercase tracking-wider" style={{ color: '#9ca3af' }}>{metric.label}</p>
              <p className={`text-2xl font-bold ${metric.isGradient ? 'gradient-text' : ''}`}
                style={!metric.isGradient ? { color: metric.color || '#1a1a2e' } : undefined}
              >
                {metric.value}
              </p>
              {i < 2 && (
                <div className="absolute" style={{}} />
              )}
            </motion.div>
          ))}
        </div>

        {/* Coverage bar */}
        <div className="w-48">
          <div className="w-full h-2.5 rounded-full" style={{ background: 'rgba(0,0,0,0.06)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #c94262, #d4913a, #2d9f6f)' }}
              initial={{ width: 0 }}
              animate={{ width: `${state.coveragePercentage}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
        </div>
      </motion.div>

      {/* Gap Cards */}
      <div className="space-y-4">
        {state.gaps.map((gap, index) => {
          const severity = severityColors[gap.severity] || severityColors.medium;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -30, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{
                delay: 0.4 + index * 0.12,
                duration: 0.5,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className="glass-card relative overflow-hidden"
              style={{
                cursor: 'pointer',
                borderLeft: `4px solid ${severity.accent}`,
              }}
              onClick={() => handleGenerateProblem(gap)}
              whileHover={{
                scale: 1.01,
                boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <motion.span
                      className="text-lg"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5 + index * 0.12, ease: [0.34, 1.56, 0.64, 1] }}
                    >
                      ❌
                    </motion.span>
                    <h3 className="text-lg font-semibold" style={{ color: '#1a1a2e' }}>
                      {gap.skill}
                    </h3>
                    <span
                      className="badge"
                      style={{
                        background: severity.bg,
                        color: severity.text,
                        border: `1px solid ${severity.border}`,
                      }}
                    >
                      {gap.severity}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mb-3">
                    <span className="text-sm" style={{ color: '#5a5f72' }}>
                      📂 {gap.category}
                    </span>
                    <span className="text-sm" style={{ color: '#5a5f72' }}>
                      📈 Industry Demand: <strong style={{ color: severity.text }}>{gap.industryDemand}</strong>
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed" style={{ color: '#5a5f72' }}>
                    {gap.reason}
                  </p>
                </div>

                <motion.button
                  className="btn-primary ml-4 shrink-0"
                  style={{ padding: '10px 18px', fontSize: '13px' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateProblem(gap);
                  }}
                >
                  Generate Problem →
                </motion.button>
              </div>

              {/* Severity Bar */}
              <div className="mt-4">
                <div className="w-full h-1.5 rounded-full" style={{ background: 'rgba(0,0,0,0.04)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: severity.text }}
                    initial={{ width: 0 }}
                    animate={{ width: gap.industryDemand }}
                    transition={{ duration: 0.8, delay: 0.6 + index * 0.1 }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
