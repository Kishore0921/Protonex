import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStage } from '../context/StageContext';
import { evaluateSubmission, askTutor } from '../utils/api';
import _Editor from 'react-simple-code-editor';
const Editor = _Editor.default || _Editor;
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

const EVALUATE_STEPS = [
  'Reading submitted solution...',
  'Analyzing code structure and patterns...',
  'Comparing against requirement rubric...',
  'Evaluating skill demonstration...',
  'Generating evidence statement...',
  'Compiling final assessment...',
];

export default function SolveStage() {
  const { state, dispatch, setThinking } = useStage();
  const { problem, selectedGap } = state;
  const [code, setCode] = useState('// Write your solution here...\n\n');
  const [showHints, setShowHints] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [explanation, setExplanation] = useState('');
  const timerRef = useRef(null);

  // Tutor state
  const [showTutor, setShowTutor] = useState(false);
  const [tutorChat, setTutorChat] = useState([
    { role: 'tutor', content: "Hi! I'm your Socratic Tutor. Need a hint or stuck on a concept? Ask away, and I'll help guide you (without giving you the answer directly)." }
  ]);
  const [tutorInput, setTutorInput] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (showTutor && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [tutorChat, showTutor]);

  const handleAskTutor = async (e) => {
    e?.preventDefault();
    if (!tutorInput.trim() || isTutorLoading) return;
    const q = tutorInput.trim();
    setTutorInput('');
    setTutorChat(prev => [...prev, { role: 'user', content: q }]);
    setIsTutorLoading(true);
    try {
      const res = await askTutor(code, q, problem.title, selectedGap?.skill);
      setTutorChat(prev => [...prev, { role: 'tutor', content: res.reply }]);
    } catch (err) {
      setTutorChat(prev => [...prev, { role: 'tutor', content: "Oops, my connection dropped. Make sure your logic handles edge cases and review the requirements!" }]);
    } finally {
      setIsTutorLoading(false);
    }
  };

  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed(p => p + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Ctrl+Shift+S loads the sample solution from the generated problem
  useEffect(() => {
    const h = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        // Use the dynamic sample solution from the problem, not a hardcoded one
        const sampleCode = problem?.sampleSolution || generateFallbackSample(selectedGap, problem);
        setCode(sampleCode);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [problem, selectedGap]);

  const fmt = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const handleSubmit = async () => {
    if (code.trim().length < 20) return;
    if (explanation.trim().length < 10) return; // Enforce explanation
    setIsSubmitting(true);
    clearInterval(timerRef.current);
    setThinking(true, 'Evaluating logic and submission...', EVALUATE_STEPS);
    const minDelay = new Promise(r => setTimeout(r, 6000));
    try {
      dispatch({ type: 'SET_SUBMISSION', payload: code });
      const [result] = await Promise.all([evaluateSubmission(state.sessionId, code, problem, selectedGap, explanation), minDelay]);
      dispatch({ type: 'SET_EVALUATION', payload: result.evaluation });
      // Persist this gap's progress so it survives across tackles
      dispatch({
        type: 'SAVE_COMPLETED_GAP',
        payload: {
          skill: selectedGap?.skill,
          score: result.evaluation.overallScore,
          acquired: result.evaluation.skillAcquired,
          antiCheat: result.evaluation.antiCheat, // Save anti-cheat result
          problem,
          evaluation: result.evaluation,
        },
      });
      setThinking(false);
      dispatch({ type: 'SET_STAGE', payload: 'prove' });
    } catch (err) {
      console.error('Eval failed:', err);
      setThinking(false);
    } finally { setIsSubmitting(false); }
  };

  if (!problem) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-5xl mx-auto">
      {/* Info Bar */}
      <motion.div
        className="glass-card mb-5 flex items-center justify-between"
        style={{ padding: '14px 20px', borderLeft: '4px solid #c96442' }}
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <div className="flex items-center gap-3">
          <motion.span
            className="text-lg"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
          >
            💻
          </motion.span>
          <div>
            <p className="text-sm font-semibold" style={{ color: '#1a1a2e' }}>{problem.title}</p>
            <p className="text-xs" style={{ color: '#5a5f72' }}>{selectedGap?.skill} · {problem.difficulty}</p>
          </div>
        </div>
        <motion.div
          className="px-3 py-1.5 rounded-lg"
          style={{
            background: 'rgba(201, 100, 66, 0.08)',
            border: '1px solid rgba(201, 100, 66, 0.15)',
          }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <span className="text-sm font-mono font-semibold" style={{ color: '#c96442' }}>⏱ {fmt(elapsed)}</span>
        </motion.div>
      </motion.div>

      {/* Code Editor — kept dark for readability */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        className="code-editor-container mb-5"
      >
        <div className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
          <div className="flex items-center gap-2">
            <motion.div className="w-3 h-3 rounded-full" style={{ background: '#f43f5e' }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 }} />
            <motion.div className="w-3 h-3 rounded-full" style={{ background: '#f59e0b' }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.45 }} />
            <motion.div className="w-3 h-3 rounded-full" style={{ background: '#10b981' }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 }} />
            <span className="text-xs ml-3" style={{ color: '#6b7280' }}>solution.js</span>
          </div>
          <span className="text-xs" style={{ color: '#6b7280' }}>{code.split('\n').length} lines</span>
        </div>
        <div style={{ maxHeight: '450px', overflow: 'auto', padding: '4px 0' }}>
          <Editor value={code} onValueChange={setCode} highlight={c => highlight(c, languages.javascript, 'javascript')} padding={16}
            style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '14px', lineHeight: '1.6', minHeight: '300px', color: '#c9d1d9', background: 'transparent' }} />
        </div>
      </motion.div>

      {/* Tutor & Hints Controls */}
      <motion.div
        className="mb-5 flex items-start gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div style={{ flex: 1 }}>
          <motion.button
            onClick={() => {
              setShowTutor(!showTutor);
              if (showHints) setShowHints(false);
            }}
            className="btn-secondary w-full justify-center"
            style={{ background: showTutor ? '#c96442' : '', color: showTutor ? '#fff' : '', borderColor: showTutor ? '#c96442' : '' }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            🤖 {showTutor ? 'Hide AI Tutor' : 'Ask Socratic AI Tutor'}
          </motion.button>
          
          <AnimatePresence>
            {showTutor && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="glass-card mt-3 flex flex-col" style={{ height: '350px', padding: '0', overflow: 'hidden' }}>
                  {/* Chat History */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    {tutorChat.map((msg, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div style={{
                          maxWidth: '85%', padding: '10px 14px', borderRadius: '12px',
                          background: msg.role === 'user' ? '#c96442' : 'white',
                          color: msg.role === 'user' ? '#fff' : '#1a1a2e',
                          boxShadow: msg.role === 'tutor' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
                          border: msg.role === 'tutor' ? '1px solid rgba(0,0,0,0.06)' : 'none',
                          fontSize: '13px', lineHeight: '1.5'
                        }}>
                          {msg.content}
                        </div>
                      </motion.div>
                    ))}
                    {isTutorLoading && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                        <div style={{ padding: '10px 14px', borderRadius: '12px', background: 'white', border: '1px solid rgba(0,0,0,0.06)' }}>
                          <span className="text-xs" style={{ color: '#9ca3af' }}>Thinking...</span>
                        </div>
                      </motion.div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  {/* Chat Input */}
                  <form onSubmit={handleAskTutor} className="p-3 border-t flex gap-2" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                    <input
                      type="text"
                      className="flex-1 focus:outline-none bg-transparent"
                      placeholder="Ask for a hint about your code..."
                      value={tutorInput}
                      onChange={e => setTutorInput(e.target.value)}
                      style={{ fontSize: '13px', color: '#1a1a2e' }}
                      disabled={isTutorLoading}
                    />
                    <button type="submit" disabled={isTutorLoading || !tutorInput.trim()} style={{ color: tutorInput.trim() ? '#c96442' : '#d1d5db', fontWeight: 600, fontSize: '13px' }}>
                      Send
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ flex: 1 }}>
          <motion.button
            onClick={() => {
              setShowHints(!showHints);
              if (showTutor) setShowTutor(false);
            }}
            className="btn-secondary w-full justify-center"
            style={{ background: showHints ? '#d4913a' : '', color: showHints ? '#fff' : '', borderColor: showHints ? '#d4913a' : '' }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            💡 {showHints ? 'Hide Hints' : 'Show Hints'}
          </motion.button>
          <AnimatePresence>
            {showHints && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="glass-card mt-3 space-y-3" style={{ padding: '16px 20px', background: 'rgba(212,145,58,0.05)', border: '1px solid rgba(212,145,58,0.1)' }}>
                  {problem.hints.map((h, i) => (
                    <motion.div key={i} className="flex items-start gap-2 text-sm" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                      <span style={{ color: '#d4913a' }}>💡</span>
                      <span style={{ color: '#3d3d56', lineHeight: 1.5 }}>{h}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Anti-Cheat Logic Verification Form */}
      <motion.div
        className="mb-5 glass-card"
        style={{ padding: '16px 20px', borderLeft: '4px solid #f59e0b' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <h4 className="text-sm font-semibold mb-2" style={{ color: '#1a1a2e' }}>🛡️ Anti-Cheat Logic Check</h4>
        <p className="text-xs mb-3" style={{ color: '#5a5f72' }}>To verify your understanding, briefly explain how your code solves the problem. AI will cross-reference your explanation with your submission.</p>
        <textarea
          className="w-full bg-transparent focus:outline-none"
          style={{ border: '1px solid rgba(0,0,0,0.1)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#1a1a2e', minHeight: '80px' }}
          placeholder="I used a hash map to count the frequencies because... then I iterated..."
          value={explanation}
          onChange={e => setExplanation(e.target.value)}
        />
        {explanation.length > 0 && explanation.length < 10 && (
          <span className="text-xs mt-1" style={{ color: '#f43f5e' }}>Explanation must be at least 10 characters</span>
        )}
      </motion.div>

      {/* Submit Area */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-xs" style={{ color: '#9ca3af' }}>Ctrl+Shift+S to load sample solution</p>
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={isSubmitting || code.trim().length < 20 || explanation.trim().length < 10}
        >
          🚀 Submit Solution →
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

/**
 * Generates a minimal fallback sample if problem.sampleSolution is not available.
 * Uses the gap and problem details to create relevant code.
 */
function generateFallbackSample(gap, problem) {
  if (!gap || !problem) return '// Write your solution here...\n';

  const skill = gap.skill || 'Unknown Skill';
  const title = problem.title || 'Challenge';
  const reqs = (problem.requirements || []).map((r, i) => `// ${i + 1}. ${r}`).join('\n');

  return `// ${title}
// Skill: ${skill}
//
// Requirements:
${reqs}
//
// Your implementation below:

/**
 * Solution for: ${skill}
 * Address each requirement listed above.
 */

function solve() {
  // TODO: Implement your solution here
  console.log('Solving: ${title}');
}

solve();
`;
}
