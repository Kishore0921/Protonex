import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useStage } from '../context/StageContext';
import MermaidViewer from '../components/MermaidViewer';

/* ── Animated Score Ring ── */
function ScoreRing({ score, size = 140, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const getColor = (s) => {
    if (s >= 80) return '#2d9f6f';
    if (s >= 60) return '#3a8fbd';
    if (s >= 40) return '#d4913a';
    return '#c94262';
  };
  const color = getColor(score);

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size/2} cy={size/2} r={radius} fill="none"
          stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (score / 100) * circumference }}
          transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <motion.span
          style={{ fontSize: 32, fontWeight: 800, color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {score}%
        </motion.span>
        <span style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Score</span>
      </div>
    </div>
  );
}

/* ── Donut Chart ── */
function DonutChart({ segments, size = 130 }) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.36;
  const strokeWidth = size * 0.16;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;
  const colors = ['#c96442', '#d4913a', '#3a8fbd', '#2d9f6f'];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {segments.map((seg, i) => {
        const dashLength = (seg.value / 100) * circumference;
        const dashOffset = -cumulative * (circumference / 100);
        cumulative += seg.value;
        return (
          <motion.circle
            key={i} cx={cx} cy={cy} r={radius} fill="none"
            stroke={colors[i % colors.length]} strokeWidth={strokeWidth}
            strokeDasharray={`${dashLength} ${circumference - dashLength}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${cx} ${cy})`}
            initial={{ strokeDasharray: `0 ${circumference}` }}
            animate={{ strokeDasharray: `${dashLength} ${circumference - dashLength}` }}
            transition={{ duration: 1, delay: 0.6 + i * 0.15, ease: 'easeOut' }}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={radius - strokeWidth / 2 + 2} fill="#ffffff" />
    </svg>
  );
}

/* ── Mini Bar Chart ── */
function MiniBarChart({ values, colors, labels, delay = 0 }) {
  const max = Math.max(...values, 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 60 }}>
      {values.map((v, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: (v / max) * 48 }}
            transition={{ delay: delay + i * 0.1, duration: 0.6, ease: 'easeOut' }}
            style={{
              width: 18, borderRadius: 4,
              background: colors[i] || '#c96442',
              minHeight: 4,
            }}
          />
          <span style={{ fontSize: 8, color: '#9ca3af', fontWeight: 600 }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Dashboard Card ── */
function DashCard({ title, children, delay = 0, span = 1, style = {} }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: '#ffffff',
        borderRadius: 16,
        padding: '16px', // Condensed from 20px
        border: '1px solid rgba(0,0,0,0.05)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.03)',
        gridColumn: span > 1 ? `span ${span}` : undefined,
        pageBreakInside: 'avoid',
        breakInside: 'avoid',
        ...style,
      }}
    >
      {title && (
        <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>
          {title}
        </div>
      )}
      {children}
    </motion.div>
  );
}

/* ── Stat Row ── */
function StatRow({ icon, label, value, valueColor, isLast }) {
  return (
    <div style={{
      display: 'table', width: '100%',
      padding: '8px 0',
      borderBottom: isLast ? 'none' : '1px solid rgba(0,0,0,0.04)',
    }}>
      <div style={{ display: 'table-cell', width: '20px', verticalAlign: 'top', paddingTop: '4px' }}>
        {icon && <div style={{ width: 8, height: 8, borderRadius: 3, background: icon }} />}
      </div>
      <div style={{ display: 'table-cell', verticalAlign: 'top' }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: valueColor || '#1a1a2e', wordBreak: 'break-word', lineHeight: 1.3, whiteSpace: 'pre-wrap' }}>{value}</div>
      </div>
    </div>
  );
}

/* ── Horizontal Progress ── */
function HProgress({ label, value, max = 100, color, delay = 0, tag }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: '#5a5f72', fontWeight: 500 }}>{label}</span>
          {tag && (
            <span style={{
              fontSize: 8, fontWeight: 700, color: '#fff',
              background: color, padding: '1px 6px', borderRadius: 4,
              textTransform: 'uppercase', letterSpacing: '0.04em',
            }}>{tag}</span>
          )}
        </div>
        <span style={{ fontSize: 11, color, fontWeight: 700 }}>{value}%</span>
      </div>
      <div style={{ height: 6, borderRadius: 100, background: 'rgba(0,0,0,0.04)', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / max) * 100}%` }}
          transition={{ delay, duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', borderRadius: 100, background: color }}
        />
      </div>
    </div>
  );
}

/* ── PDF Export ── */
async function exportToPDF(elementRef, filename) {
  const html2pdf = (await import('html2pdf.js')).default;
  
  const opt = {
    margin: [10, 10, 10, 10], // Standard professional A4 margins
    filename: filename || 'VantEdge_Report.pdf',
    image: { type: 'jpeg', quality: 1.0 },
    html2canvas: { 
      scale: 2, 
      useCORS: true, 
      backgroundColor: '#f4f1ec',
      scrollY: 0,
      windowWidth: 960,
      width: 920,
      onclone: (clonedDoc) => {
        // Strip framer-motion transforms for clean capturing
        const elements = clonedDoc.querySelectorAll('*');
        elements.forEach(el => {
          el.style.transform = 'none';
          el.style.opacity = '1';
          el.style.animation = 'none';
          el.style.transition = 'none';
        });
      }
    },
    // Strict A4 Layout creates a highly professional, native PDF scaling
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: 'css' }
  };

  return html2pdf().set(opt).from(elementRef).save();
}

/* ═══════ MAIN REPORT ═══════ */
export default function ProveStage() {
  const { state, dispatch } = useStage();
  const { evaluation, gaps, selectedGap, problem, completedGaps } = state;
  const [animatedScore, setAnimatedScore] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const animationRef = useRef(null);
  const reportRef = useRef(null);

  const score = evaluation?.overallScore || 0;

  useEffect(() => {
    if (!score) return;
    const duration = 1500;
    const startTime = performance.now();
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(score * eased));
      if (progress < 1) animationRef.current = requestAnimationFrame(animate);
    };
    const timeout = setTimeout(() => { animationRef.current = requestAnimationFrame(animate); }, 400);
    return () => { clearTimeout(timeout); if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [score]);

  if (!evaluation) return null;

  const handleNextGap = () => dispatch({ type: 'SET_STAGE', payload: 'detect' });

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const sessionTag = state.sessionId ? state.sessionId.slice(-6).toUpperCase() : 'REPORT';
      await exportToPDF(reportRef.current, `VantEdge_Report_${sessionTag}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    }
    setIsExporting(false);
  };

  const getScoreColor = (s) => {
    if (s >= 80) return '#2d9f6f';
    if (s >= 60) return '#3a8fbd';
    if (s >= 40) return '#d4913a';
    return '#c94262';
  };
  const scoreColor = getScoreColor(score);

  const strengthScore = Math.min(evaluation.strengths?.length * 15, 45);
  const improvementPenalty = Math.min(evaluation.improvements?.length * 10, 30);
  const codeQuality = Math.max(score - strengthScore, 10);
  const totalRaw = strengthScore + codeQuality + improvementPenalty + 10;
  const donutSegments = [
    { label: 'Strengths', value: Math.round((strengthScore / totalRaw) * 100) },
    { label: 'Code Quality', value: Math.round((codeQuality / totalRaw) * 100) },
    { label: 'Improvements', value: Math.round((improvementPenalty / totalRaw) * 100) },
    { label: 'Evidence', value: Math.round((10 / totalRaw) * 100) },
  ];
  const donutColors = ['#c96442', '#d4913a', '#3a8fbd', '#2d9f6f'];

  // Build gap progress using completedGaps for persistence
  const gapProgress = gaps.map(g => {
    const completed = completedGaps[g.skill];
    const isCurrentTarget = g.skill === selectedGap?.skill;
    const progressScore = completed ? completed.score : 0;
    const acquired = completed ? completed.acquired : false;
    const isCurrent = isCurrentTarget && !completed;

    return {
      skill: g.skill,
      severity: g.severity,
      progress: progressScore,
      acquired,
      color: acquired ? '#2d9f6f' : g.severity === 'critical' ? '#c94262' : g.severity === 'high' ? '#d4913a' : '#3a8fbd',
      tag: acquired ? 'Done' : isCurrent ? 'Current' : progressScore > 0 ? `${progressScore}%` : null,
    };
  });

  const completedCount = Object.values(completedGaps).filter(c => c.acquired).length;
  const totalGaps = gaps.length;
  const overallProgress = totalGaps > 0 ? Math.round((completedCount / totalGaps) * 100) : 0;

  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeNow = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ maxWidth: 960, margin: '0 auto', padding: '0 16px' }}
    >
      {/* ═══ Exportable Report Area ═══ */}
      <div ref={reportRef}>
        {/* ═══ TOP BAR ═══ */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: 16, paddingBottom: 12, // Condensed header gap
            borderBottom: '2px solid rgba(201,100,66,0.12)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
                style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'linear-gradient(135deg, #c96442, #d4913a)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 3px 10px rgba(201,100,66,0.25)',
                }}
              >
                <span style={{ color: '#fff', fontSize: 14, fontWeight: 800 }}>VE</span>
              </motion.div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: '#1a1a2e' }}>
                Skill Analytics Report
              </h1>
            </div>
            <p style={{ fontSize: 12, color: '#9ca3af' }}>
              Session #{state.sessionId ? state.sessionId.slice(-6).toUpperCase() : '—'} • {today} • {timeNow}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              style={{
                padding: '6px 14px', borderRadius: 8,
                background: evaluation.skillAcquired ? 'rgba(45,159,111,0.1)' : 'rgba(201,66,98,0.1)',
                border: `1px solid ${evaluation.skillAcquired ? 'rgba(45,159,111,0.2)' : 'rgba(201,66,98,0.2)'}`,
                fontSize: 12, fontWeight: 700,
                color: evaluation.skillAcquired ? '#2d9f6f' : '#c94262',
              }}
            >
              {evaluation.skillAcquired ? '✓ SKILL ACQUIRED' : '⏳ PENDING'}
            </motion.div>
            {/* Overall progress badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 }}
              style={{
                padding: '6px 14px', borderRadius: 8,
                background: 'rgba(201,100,66,0.08)',
                border: '1px solid rgba(201,100,66,0.15)',
                fontSize: 12, fontWeight: 700, color: '#c96442',
              }}
            >
              {completedCount}/{totalGaps} Gaps Resolved
            </motion.div>
          </div>
        </motion.div>

        {/* ═══ ROW 1: Score Ring + Quick Stats + Assessment Info ═══ */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
          <DashCard delay={0.1} style={{ width: '220px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <ScoreRing score={animatedScore} />
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e' }}>Overall Assessment</div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>
                {score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work'}
              </div>
            </div>
          </DashCard>

          <DashCard title="Quick Stats" delay={0.15} style={{ flex: '1', minWidth: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'Strengths', value: `+${evaluation.strengths?.length || 0}`, color: '#2d9f6f', bg: 'rgba(45,159,111,0.06)' },
                { label: 'To Improve', value: evaluation.improvements?.length || 0, color: '#d4913a', bg: 'rgba(212,145,58,0.06)' },
                { label: 'Gaps Done', value: `${completedCount}/${totalGaps}`, color: '#c96442', bg: 'rgba(201,100,66,0.06)' },
                { label: 'Difficulty', value: problem?.difficulty || '—', color: '#3a8fbd', bg: 'rgba(58,143,189,0.06)' },
              ].map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 + i * 0.06, ease: [0.34, 1.56, 0.64, 1] }}
                  style={{ textAlign: 'center', padding: '12px 8px', borderRadius: 12, background: s.bg }}
                >
                  <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 9, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>{s.label}</div>
                </motion.div>
              ))}
            </div>
          </DashCard>

          <DashCard title="Assessment Details" delay={0.2} style={{ flex: '1.3', minWidth: 0 }}>
            {evaluation.antiCheat && (
              <StatRow 
                icon={evaluation.antiCheat.verified ? "#2d9f6f" : "#f43f5e"} 
                label="Anti-Cheat Integrity" 
                value={evaluation.antiCheat.verified ? "VERIFIED — Logic Matches Code" : "FLAGGED — Logic Mismatch"} 
                valueColor={evaluation.antiCheat.verified ? "#2d9f6f" : "#f43f5e"} 
              />
            )}
            <StatRow icon="#c96442" label="Skill Tested" value={selectedGap?.skill || '—'} />
            <StatRow icon="#d4913a" label="Category" value={selectedGap?.category || '—'} />
            <StatRow icon="#3a8fbd" label="Domain" value={problem?.domain || '—'} />
            <StatRow icon="#c94262" label="Industry Demand" value={selectedGap?.industryDemand || '—'} valueColor="#c94262" isLast={!evaluation.antiCheat} />
            {evaluation.antiCheat && (
              <div style={{ marginTop: '8px', padding: '8px', background: 'rgba(0,0,0,0.02)', borderRadius: '6px', fontSize: '11px', color: '#5a5f72', fontStyle: 'italic' }}>
                <span style={{ fontWeight: 600 }}>AI Note: </span>{evaluation.antiCheat.reason}
              </div>
            )}
          </DashCard>
        </div>

        {/* ═══ ROW 2: Strengths & Improvements & Score Composition ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 12, marginBottom: 12 }}>
          <DashCard title="Strengths Analysis" delay={0.3} style={{ gridColumn: 'span 6' }}>
            {evaluation.strengths.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.06 }}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 8,
                  padding: '6px 0',
                  borderBottom: i < evaluation.strengths.length - 1 ? '1px solid rgba(0,0,0,0.04)' : 'none',
                }}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: 4,
                  background: 'rgba(45,159,111,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, marginTop: 1,
                }}>
                  <span style={{ fontSize: 8, color: '#2d9f6f', fontWeight: 800 }}>✓</span>
                </div>
                <span style={{ fontSize: 12, color: '#3d3d56', lineHeight: 1.4 }}>{s}</span>
              </motion.div>
            ))}
          </DashCard>

          <DashCard title="Score Composition" delay={0.35} style={{ gridColumn: 'span 6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <DonutChart segments={donutSegments} size={90} />
              <div style={{ flex: 1 }}>
                {donutSegments.map((seg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: donutColors[i] }} />
                      <span style={{ fontSize: 11, color: '#5a5f72' }}>{seg.label}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#1a1a2e' }}>{seg.value}%</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </DashCard>
        </div>

        {/* ═══ ROW 3: Gap Breakdown ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 12, marginBottom: 12 }}>
          <DashCard title="Areas for Improvement" delay={0.5} style={{ gridColumn: 'span 6' }}>
            {evaluation.improvements.map((imp, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.06 }}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 8,
                  padding: '6px 0',
                  borderBottom: i < evaluation.improvements.length - 1 ? '1px solid rgba(0,0,0,0.04)' : 'none',
                }}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: 4,
                  background: 'rgba(212,145,58,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, marginTop: 1,
                }}>
                  <span style={{ fontSize: 8, color: '#d4913a', fontWeight: 800 }}>▸</span>
                </div>
                <span style={{ fontSize: 12, color: '#3d3d56', lineHeight: 1.4 }}>{imp}</span>
              </motion.div>
            ))}
          </DashCard>

          <DashCard title="Evidence Statement" delay={0.55} style={{ gridColumn: 'span 6' }}>
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              style={{
                fontSize: 12, color: '#3d3d56', fontStyle: 'italic',
                lineHeight: 1.6, paddingLeft: 10,
                borderLeft: '3px solid #c96442',
                marginBottom: 12,
              }}
            >
              "{evaluation.evidenceStatement}"
            </motion.p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              {[
                { label: 'Score', value: `${score}%`, color: scoreColor },
                { label: 'Status', value: evaluation.skillAcquired ? 'Verified' : 'Pending', color: evaluation.skillAcquired ? '#2d9f6f' : '#c94262' },
                { label: 'Demand', value: selectedGap?.industryDemand || '—', color: '#d4913a' },
                { label: 'Domain', value: problem?.domain || '—', color: '#c96442' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.05, ease: [0.34, 1.56, 0.64, 1] }}
                  style={{
                    textAlign: 'center', padding: '10px 6px',
                    borderRadius: 10, background: '#fafaf8',
                    border: '1px solid rgba(0,0,0,0.04)',
                  }}
                >
                  <div style={{ fontSize: 9, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{item.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: item.color }}>{item.value}</div>
                </motion.div>
              ))}
            </div>
          </DashCard>
        </div>

        {/* ═══ ROW 5: Completed Gaps History (if any) ═══ */}
        {Object.keys(completedGaps).length > 1 && (
          <DashCard title="Completed Assessments History" delay={0.6} style={{ marginBottom: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
              {Object.entries(completedGaps).map(([skill, data], i) => (
                <motion.div
                  key={skill}
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.05 }}
                  style={{
                    padding: '14px 16px', borderRadius: 14,
                    background: data.acquired ? 'rgba(45,159,111,0.04)' : 'rgba(201,66,98,0.04)',
                    border: `1px solid ${data.acquired ? 'rgba(45,159,111,0.12)' : 'rgba(201,66,98,0.12)'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#1a1a2e' }}>{skill}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 700,
                      color: data.acquired ? '#2d9f6f' : '#c94262',
                    }}>
                      {data.acquired ? '✓' : '✗'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 4, borderRadius: 100, background: 'rgba(0,0,0,0.04)', overflow: 'hidden' }}>
                      <div style={{
                        width: `${data.score}%`, height: '100%', borderRadius: 100,
                        background: data.acquired ? '#2d9f6f' : '#c94262',
                      }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: data.acquired ? '#2d9f6f' : '#c94262' }}>
                      {data.score}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </DashCard>
        )}
      </div>

      {/* ═══ ACTIONS ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, paddingBottom: 24 }}
      >
        <motion.button className="btn-primary" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleNextGap}>
          🔄 Tackle Next Gap
        </motion.button>
        <motion.button
          className="btn-secondary"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleExportPDF}
          disabled={isExporting}
          style={{ opacity: isExporting ? 0.6 : 1 }}
        >
          {isExporting ? '⏳ Generating...' : '📥 Download Report PDF'}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
