import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Animated background shapes ── */
function HeroShapes() {
  const shapes = [
    { w: 220, h: 220, top: '8%', left: '6%', bg: 'rgba(201,100,66,0.07)', radius: '50%', dur: 14 },
    { w: 160, h: 160, top: '60%', right: '5%', bg: 'rgba(212,145,58,0.06)', radius: '50%', dur: 18 },
    { w: 120, h: 120, top: '30%', right: '15%', bg: 'rgba(45,159,111,0.05)', radius: '30%', dur: 12 },
    { w: 80, h: 80, bottom: '12%', left: '12%', bg: 'rgba(201,100,66,0.06)', radius: '20%', dur: 16 },
    { w: 300, h: 300, top: '45%', left: '50%', bg: 'rgba(212,145,58,0.03)', radius: '50%', dur: 20 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {shapes.map((s, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{
            width: s.w, height: s.h,
            top: s.top, left: s.left, right: s.right, bottom: s.bottom,
            background: s.bg,
            borderRadius: s.radius,
            filter: 'blur(40px)',
          }}
          animate={{
            y: [0, -25, 10, 0],
            x: [0, 15, -10, 0],
            scale: [1, 1.08, 0.95, 1],
          }}
          transition={{
            duration: s.dur,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/* ── Feature card ── */
function FeatureCard({ icon, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6, boxShadow: '0 16px 48px rgba(201,100,66,0.12)' }}
      style={{
        background: '#ffffff',
        borderRadius: 20,
        padding: '28px 24px',
        border: '1px solid rgba(0,0,0,0.05)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.04)',
        cursor: 'default',
        transition: 'box-shadow 0.3s ease',
      }}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: delay + 0.15, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        style={{
          width: 48, height: 48, borderRadius: 14,
          background: 'linear-gradient(135deg, #c96442, #d4913a)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 14,
          boxShadow: '0 4px 14px rgba(201,100,66,0.25)',
        }}
      >
        <span style={{ fontSize: 22 }}>{icon}</span>
      </motion.div>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e', marginBottom: 6 }}>{title}</h3>
      <p style={{ fontSize: 13, color: '#5a5f72', lineHeight: 1.6 }}>{desc}</p>
    </motion.div>
  );
}

/* ── Stat pill ── */
function StatPill({ value, label, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      style={{
        textAlign: 'center',
        padding: '16px 20px',
        background: '#ffffff',
        borderRadius: 16,
        border: '1px solid rgba(0,0,0,0.05)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.03)',
        minWidth: 100,
      }}
    >
      <div style={{ fontSize: 24, fontWeight: 800 }} className="gradient-text">{value}</div>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: 2 }}>{label}</div>
    </motion.div>
  );
}

/* ── Sign In Modal ── */
function SignInModal({ isOpen, onClose, onSignIn }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(244,241,236,0.85)',
            backdropFilter: 'blur(12px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <motion.div
            initial={{ scale: 0.85, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 24,
              padding: '40px 36px',
              width: '100%',
              maxWidth: 400,
              boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
              border: '1px solid rgba(0,0,0,0.05)',
            }}
          >
            {/* Logo */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.15, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              style={{
                width: 52, height: 52, borderRadius: 16,
                background: 'linear-gradient(135deg, #c96442, #d4913a)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 6px 20px rgba(201,100,66,0.3)',
              }}
            >
              <span style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>V</span>
            </motion.div>

            <h2 style={{ textAlign: 'center', fontSize: 22, fontWeight: 700, color: '#1a1a2e', marginBottom: 4 }}>
              Welcome back
            </h2>
            <p style={{ textAlign: 'center', fontSize: 13, color: '#9ca3af', marginBottom: 24 }}>
              Sign in to continue to VantEdge
            </p>

            {/* Email */}
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5a5f72', marginBottom: 6 }}>Email</label>
            <input
              type="email"
              defaultValue="demo@vantedge.edu"
              style={{
                width: '100%', padding: '12px 16px',
                borderRadius: 12, border: '1.5px solid rgba(0,0,0,0.08)',
                fontSize: 14, color: '#1a1a2e', outline: 'none',
                background: '#fafaf8',
                marginBottom: 16,
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => e.target.style.borderColor = '#c96442'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.08)'}
            />

            {/* Password */}
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5a5f72', marginBottom: 6 }}>Password</label>
            <input
              type="password"
              defaultValue="demo1234"
              style={{
                width: '100%', padding: '12px 16px',
                borderRadius: 12, border: '1.5px solid rgba(0,0,0,0.08)',
                fontSize: 14, color: '#1a1a2e', outline: 'none',
                background: '#fafaf8',
                marginBottom: 24,
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => e.target.style.borderColor = '#c96442'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.08)'}
            />

            {/* Sign In Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onSignIn}
              style={{
                width: '100%', padding: '13px 0',
                background: 'linear-gradient(135deg, #c96442, #d4913a)',
                color: '#fff', border: 'none', borderRadius: 14,
                fontSize: 15, fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(201,100,66,0.3)',
                marginBottom: 16,
              }}
            >
              Sign In
            </motion.button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(0,0,0,0.06)' }} />
              <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500 }}>or continue with</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(0,0,0,0.06)' }} />
            </div>

            {/* Social buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { icon: '🔵', label: 'Google' },
                { icon: '⚫', label: 'GitHub' },
              ].map((s) => (
                <motion.button
                  key={s.label}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onSignIn}
                  style={{
                    flex: 1, padding: '10px 0',
                    background: 'transparent',
                    border: '1.5px solid rgba(0,0,0,0.08)',
                    borderRadius: 12, cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, color: '#5a5f72',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}
                >
                  {s.icon} {s.label}
                </motion.button>
              ))}
            </div>

            <p style={{ textAlign: 'center', fontSize: 11, color: '#9ca3af', marginTop: 18 }}>
              Demo mode — any credentials will work
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══════ MAIN LANDING PAGE ═══════ */
export default function LandingPage({ onEnter }) {
  const [showSignIn, setShowSignIn] = useState(false);

  const handleSignIn = () => {
    setShowSignIn(false);
    onEnter();
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f4f1ec', position: 'relative', overflow: 'hidden' }}>
      <HeroShapes />
      <SignInModal isOpen={showSignIn} onClose={() => setShowSignIn(false)} onSignIn={handleSignIn} />

      {/* ── Navbar ── */}
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative', zIndex: 20,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          maxWidth: 1100, margin: '0 auto', padding: '20px 28px',
        }}
      >
        {/* Logo */}
        <motion.div
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.15, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <div style={{
            width: 38, height: 38, borderRadius: 12,
            background: 'linear-gradient(135deg, #c96442, #d4913a)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 3px 12px rgba(201,100,66,0.3)',
          }}>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: 16 }}>V</span>
          </div>
          <span style={{ fontSize: 20, fontWeight: 800 }} className="gradient-text">VantEdge</span>
        </motion.div>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {['Features', 'About', 'Contact'].map((link, i) => (
            <motion.span
              key={link}
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
              style={{ fontSize: 14, fontWeight: 500, color: '#5a5f72', cursor: 'pointer' }}
              onMouseEnter={(e) => e.target.style.color = '#c96442'}
              onMouseLeave={(e) => e.target.style.color = '#5a5f72'}
            >
              {link}
            </motion.span>
          ))}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSignIn(true)}
            style={{
              padding: '9px 22px',
              background: 'transparent',
              border: '1.5px solid rgba(201,100,66,0.3)',
              borderRadius: 12, fontSize: 14, fontWeight: 600,
              color: '#c96442', cursor: 'pointer',
            }}
          >
            Sign In
          </motion.button>
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.55, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onEnter}
            style={{
              padding: '9px 22px',
              background: 'linear-gradient(135deg, #c96442, #d4913a)',
              border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 600,
              color: '#fff', cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(201,100,66,0.25)',
            }}
          >
            Get Started →
          </motion.button>
        </div>
      </motion.nav>

      {/* ── Hero Section ── */}
      <div style={{ position: 'relative', zIndex: 10, maxWidth: 1100, margin: '0 auto', padding: '60px 28px 40px' }}>
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto' }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '6px 16px', borderRadius: 50,
              background: 'rgba(201,100,66,0.08)',
              border: '1px solid rgba(201,100,66,0.15)',
              marginBottom: 20,
            }}
          >
            <span style={{ fontSize: 12 }}>✦</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#c96442' }}>Where AI meets Academia — Smarter Learning Starts Here</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: '#1a1a2e', marginBottom: 16 }}
          >
            Education that{' '}
            <span className="gradient-text">adapts</span>
            <br />
            to the real world
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            style={{ fontSize: 17, color: '#5a5f72', lineHeight: 1.7, marginBottom: 32 }}
          >
            VantEdge detects skill gaps in university syllabi, generates real-world challenges,
            and produces verified proof of skill acquisition — all powered by AI.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.5 }}
            style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 40 }}
          >
            <motion.button
              whileHover={{ scale: 1.04, boxShadow: '0 8px 30px rgba(201,100,66,0.35)' }}
              whileTap={{ scale: 0.97 }}
              onClick={onEnter}
              className="btn-primary"
              style={{ padding: '14px 32px', fontSize: 16 }}
            >
              🚀 Start Analyzing
              <span style={{ marginLeft: 4 }}>→</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowSignIn(true)}
              className="btn-secondary"
              style={{ padding: '14px 28px', fontSize: 16 }}
            >
              Sign In to Dashboard
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <StatPill value="5" label="Stage Pipeline" delay={0.85} />
            <StatPill value="2,847" label="Skills Mapped" delay={0.9} />
            <StatPill value="GPT-4o" label="AI Engine" delay={0.95} />
          </motion.div>
        </div>
      </div>

      {/* ── Pipeline Flow ── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.05, duration: 0.6 }}
        style={{
          position: 'relative', zIndex: 10,
          maxWidth: 800, margin: '40px auto 0',
          padding: '0 28px',
        }}
      >
        <div style={{
          background: '#ffffff',
          borderRadius: 20,
          padding: '20px 28px',
          border: '1px solid rgba(0,0,0,0.05)',
          boxShadow: '0 2px 16px rgba(0,0,0,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0,
        }}>
          {[
            { icon: '📄', label: 'Upload', color: '#c96442' },
            { icon: '🔍', label: 'Detect', color: '#d4913a' },
            { icon: '⚡', label: 'Generate', color: '#c94262' },
            { icon: '💻', label: 'Solve', color: '#3a8fbd' },
            { icon: '✅', label: 'Prove', color: '#2d9f6f' },
          ].map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.15 + i * 0.1, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  padding: '8px 16px',
                }}
              >
                <div style={{
                  width: 42, height: 42, borderRadius: 12,
                  background: `${step.color}12`,
                  border: `1.5px solid ${step.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18,
                }}>
                  {step.icon}
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: step.color }}>{step.label}</span>
              </motion.div>
              {i < 4 && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 1.3 + i * 0.1, duration: 0.3 }}
                  style={{
                    width: 32, height: 2,
                    background: 'linear-gradient(90deg, rgba(201,100,66,0.2), rgba(45,159,111,0.2))',
                    borderRadius: 2,
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Features Grid ── */}
      <div style={{
        position: 'relative', zIndex: 10,
        maxWidth: 1100, margin: '56px auto 0', padding: '0 28px 60px',
      }}>
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.5 }}
          style={{ textAlign: 'center', fontSize: 28, fontWeight: 800, color: '#1a1a2e', marginBottom: 8 }}
        >
          Why <span className="gradient-text">VantEdge</span>?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{ textAlign: 'center', fontSize: 14, color: '#5a5f72', marginBottom: 32 }}
        >
          A complete adaptive education pipeline aligned with UN Sustainable Development Goals
        </motion.p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
          <FeatureCard icon="🎯" title="AI Gap Detection" desc="GPT-4o analyzes syllabi against 2,847+ industry skill requirements in real-time." delay={1.55} />
          <FeatureCard icon="🌍" title="Real-World Challenges" desc="Problems sourced from healthcare, traffic management, and financial domains." delay={1.65} />
          <FeatureCard icon="📜" title="Verified Credentials" desc="Machine-generated, evidence-based proof of skill acquisition and competency." delay={1.75} />
          <FeatureCard icon="📊" title="Coverage Analytics" desc="Dashboard-style reports showing syllabus coverage, gaps, and industry demand." delay={1.85} />
          <FeatureCard icon="🧠" title="Adaptive Pipeline" desc="Five-stage workflow that automatically adapts challenge difficulty to your level." delay={1.95} />
          <FeatureCard icon="🛡️" title="Fallback System" desc="Built-in redundancy ensures the demo never fails, even without API access." delay={2.05} />
        </div>
      </div>

      {/* ── Footer ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.1 }}
        style={{
          position: 'relative', zIndex: 10,
          textAlign: 'center', padding: '24px 0',
          borderTop: '1px solid rgba(0,0,0,0.05)',
        }}
      >
        <p style={{ fontSize: 12, color: '#9ca3af' }}>
          VantEdge — Adaptive Education System · Powered by AI
        </p>
      </motion.div>
    </div>
  );
}
