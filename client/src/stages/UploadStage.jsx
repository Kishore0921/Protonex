import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStage } from '../context/StageContext';
import { createSession, detectGaps, getSyllabusById } from '../utils/api';

const SAMPLE_SYLLABI = [
  { id: 'cs101', name: 'CS101 — Intro to Computer Science', icon: '💻' },
  { id: 'ds201', name: 'DS201 — Data Science & Analytics', icon: '📊' },
];

/* Inline fallback content so buttons work even when server is down */
const FALLBACK_CONTENT = {
  cs101: `COURSE: CS101 — Introduction to Computer Science
University: National Institute of Technology
Semester: I & II (2024-2025)

Module 1: Programming Fundamentals
- Introduction to problem solving and algorithms
- Variables, data types, operators, and expressions
- Control structures: if-else, switch-case, loops
- Functions, recursion, and modular programming
- Practice: Basic programs in C/Python

Module 2: Data Structures
- Arrays, strings, and matrix operations
- Linked lists: singly, doubly, circular
- Stacks and queues: implementation and applications
- Trees: binary trees, BST, traversal algorithms
- Graphs: representation, BFS, DFS
- Hashing and hash tables

Module 3: Object-Oriented Programming
- Classes, objects, constructors, destructors
- Inheritance, polymorphism, encapsulation, abstraction
- Exception handling
- File I/O operations
- Practice: Mini-project in Java/Python

Module 4: Database Management Systems
- Introduction to DBMS concepts
- Relational model and SQL basics
- SELECT, INSERT, UPDATE, DELETE queries
- Joins, subqueries, and aggregate functions
- Normalization (1NF, 2NF, 3NF)
- ER diagrams and schema design

Module 5: Operating Systems Concepts
- Process management and scheduling
- Memory management: paging, segmentation
- File systems and I/O management
- Deadlock detection and prevention
- Introduction to concurrency and threads

Module 6: Computer Networks
- OSI and TCP/IP models
- IP addressing and subnetting
- HTTP protocol basics
- Introduction to client-server architecture
- Network security fundamentals

Module 7: Software Engineering Basics
- Software Development Life Cycle (SDLC)
- Requirements analysis and specification
- UML diagrams: use case, class, sequence
- Introduction to testing: black box, white box
- Project documentation

Module 8: Mathematics for Computing
- Discrete mathematics: sets, relations, functions
- Probability and statistics basics
- Linear algebra: matrices, vectors
- Graph theory fundamentals

Lab Work:
- Programming labs (C, Python, Java)
- DBMS lab (SQL queries)
- Data structures lab
- Mini project in teams of 3-4 students

Textbooks:
- Cormen et al., Introduction to Algorithms
- Silberschatz, Database System Concepts
- Tanenbaum, Computer Networks`,

  ds201: `COURSE: DS201 — Data Science & Analytics
University: Indian Institute of Information Technology
Semester: III & IV (2024-2025)

Module 1: Statistical Foundations
- Descriptive statistics: mean, median, mode, variance
- Probability distributions: normal, binomial, Poisson
- Hypothesis testing and p-values
- Correlation and regression analysis
- Bayesian statistics introduction

Module 2: Python for Data Science
- NumPy: array operations and linear algebra
- Pandas: DataFrames, data cleaning, manipulation
- Matplotlib and Seaborn: data visualization
- Scikit-learn: basic ML models
- Jupyter notebook workflows

Module 3: Machine Learning Fundamentals
- Supervised learning: linear regression, logistic regression
- Classification: decision trees, random forests, SVM
- Unsupervised learning: k-means, hierarchical clustering
- Model evaluation: accuracy, precision, recall, F1
- Cross-validation and hyperparameter tuning

Module 4: Data Preprocessing
- Handling missing values and outliers
- Feature engineering and selection
- Data normalization and standardization
- Encoding categorical variables
- Dealing with imbalanced datasets

Module 5: Deep Learning Introduction
- Neural network architecture: perceptrons, layers
- Activation functions and backpropagation
- Convolutional Neural Networks (CNN) basics
- Introduction to TensorFlow/Keras
- Image classification project

Module 6: Data Visualization & Storytelling
- Dashboard design principles
- Interactive visualizations with Plotly
- Tableau fundamentals
- Presenting data insights to stakeholders
- Ethical data visualization

Lab Work:
- Python programming labs
- ML model building and evaluation
- Data visualization projects
- Kaggle competition participation

Textbooks:
- James et al., Introduction to Statistical Learning
- Géron, Hands-On Machine Learning with Scikit-Learn`,
};

const DETECT_STEPS = [
  'Parsing syllabus modules and topics...',
  'Loading industry skill requirements database...',
  'Cross-referencing 2,847 skill requirements...',
  'Identifying critical coverage gaps...',
  'Ranking gaps by industry demand severity...',
  'Generating gap analysis report...',
];

/* Decorative floating icons that animate on mount */
function FloatingIcons() {
  const icons = [
    { emoji: '🎯', top: '5%', left: '2%', size: 32, delay: 0.5, duration: 7 },
    { emoji: '📊', top: '15%', right: '5%', size: 28, delay: 1, duration: 9 },
    { emoji: '🧠', top: '55%', left: '1%', size: 26, delay: 1.5, duration: 8 },
    { emoji: '📈', top: '70%', right: '3%', size: 30, delay: 0.8, duration: 10 },
    { emoji: '💡', top: '85%', left: '8%', size: 24, delay: 2, duration: 6 },
    { emoji: '🌍', top: '40%', right: '2%', size: 22, delay: 1.2, duration: 11 },
  ];

  return (
    <>
      {icons.map((ic, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none z-0"
          style={{
            top: ic.top,
            left: ic.left,
            right: ic.right,
            fontSize: ic.size,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 0.2, 0.12, 0.2],
            scale: [0, 1, 0.9, 1],
            y: [0, -15, 8, 0],
          }}
          transition={{
            delay: ic.delay,
            duration: ic.duration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {ic.emoji}
        </motion.div>
      ))}
    </>
  );
}

export default function UploadStage() {
  const { state, dispatch, setThinking } = useStage();
  const [syllabusText, setSyllabusText] = useState('');
  const [syllabusName, setSyllabusName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const loadSample = async (id) => {
    try {
      const syllabus = await getSyllabusById(id);
      setSyllabusText(syllabus.content);
      setSyllabusName(syllabus.name);
    } catch {
      // Fallback: load from inline static data
      const sample = SAMPLE_SYLLABI.find(s => s.id === id);
      setSyllabusName(sample?.name || 'Sample Syllabus');
      setSyllabusText(FALLBACK_CONTENT[id] || '');
    }
  };

  // Demo mode: Ctrl+Shift+D auto-fills and submits
  useEffect(() => {
    const handleKeyDown = async (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        await loadSample('cs101');
        // Slight delay then auto-submit
        setTimeout(() => {
          document.getElementById('analyze-btn')?.click();
        }, 300);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAnalyze = async () => {
    if (!syllabusText.trim()) return;

    setIsLoading(true);
    setThinking(true, 'Analyzing syllabus against industry requirements...', DETECT_STEPS);

    const minDelay = new Promise((resolve) => setTimeout(resolve, 6000));

    try {
      // Create session
      const session = await createSession(syllabusText, syllabusName);
      dispatch({ type: 'SET_SESSION_ID', payload: session.sessionId });
      dispatch({ type: 'SET_SYLLABUS', payload: { text: syllabusText, name: syllabusName } });

      // Detect gaps
      const [result] = await Promise.all([
        detectGaps(session.sessionId, syllabusText),
        minDelay,
      ]);

      dispatch({
        type: 'SET_GAPS',
        payload: {
          gaps: result.gaps,
          coveragePercentage: result.coveragePercentage,
          totalSkillsAnalyzed: result.totalSkillsAnalyzed,
        },
      });

      setThinking(false);
      dispatch({ type: 'SET_STAGE', payload: 'detect' });
    } catch (error) {
      console.error('Analysis failed:', error);
      setThinking(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl mx-auto relative"
    >
      {/* Floating decorative icons */}
      <FloatingIcons />

      {/* Hero */}
      <div className="text-center mb-10 relative z-10">
        <motion.div
          initial={{ scale: 0.6, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
        >
          {/* Decorative element */}
          <motion.div
            className="mx-auto mb-5 flex items-center justify-center"
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #c96442, #d4913a)',
                boxShadow: '0 8px 24px rgba(201, 100, 66, 0.3)',
              }}
            >
              <span className="text-2xl">🎓</span>
            </div>
          </motion.div>

          <motion.h2
            className="text-4xl md:text-5xl font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <span className="gradient-text">Detect the Gap.</span>
            <br />
            <span style={{ color: '#1a1a2e' }}>Bridge the Future.</span>
          </motion.h2>
          <motion.p
            className="text-lg max-w-xl mx-auto"
            style={{ color: '#5a5f72' }}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
          >
            Upload any syllabus and VantEdge will analyze it against real-world
            industry requirements to identify critical skill gaps.
          </motion.p>
        </motion.div>
      </div>

      {/* Upload Card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        className="glass-card relative z-10"
      >
        {/* Sample Buttons */}
        <div className="flex flex-wrap gap-3 mb-5">
          <span className="text-sm font-medium" style={{ color: '#5a5f72' }}>
            Quick load:
          </span>
          {SAMPLE_SYLLABI.map((s, i) => (
            <motion.button
              key={s.id}
              onClick={() => loadSample(s.id)}
              className="btn-secondary text-sm"
              style={{ padding: '6px 14px' }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1, duration: 0.4 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {s.icon} {s.name}
            </motion.button>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          id="syllabus-input"
          value={syllabusText}
          onChange={(e) => setSyllabusText(e.target.value)}
          placeholder="Paste your syllabus content here, or click a sample above to get started..."
          className="textarea-styled mb-5"
          rows={12}
        />

        {/* Analyze Button */}
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: '#9ca3af' }}>
            {syllabusText.length > 0
              ? `${syllabusText.split('\n').length} lines · ${syllabusText.length.toLocaleString()} characters`
              : 'No syllabus loaded'}
          </p>
          <motion.button
            id="analyze-btn"
            onClick={handleAnalyze}
            disabled={!syllabusText.trim() || isLoading}
            className="btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🔍 Analyze Syllabus
            <span>→</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Feature Cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 relative z-10"
      >
        {[
          { icon: '🎯', title: 'AI-Powered Detection', desc: 'GPT-4o analyzes coverage against industry data' },
          { icon: '🌍', title: 'Real-World Problems', desc: 'Challenges from healthcare, traffic & finance' },
          { icon: '📜', title: 'Verified Credentials', desc: 'Machine-generated proof of skill acquisition' },
        ].map((feature, i) => (
          <motion.div
            key={i}
            className="glass-card text-center"
            style={{ padding: '20px' }}
            initial={{ opacity: 0, y: 30, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 0.8 + i * 0.12,
              duration: 0.5,
              ease: [0.34, 1.56, 0.64, 1],
            }}
            whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(201, 100, 66, 0.12)' }}
          >
            <motion.div
              className="text-2xl mb-2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.9 + i * 0.12,
                duration: 0.4,
                ease: [0.34, 1.56, 0.64, 1],
              }}
            >
              {feature.icon}
            </motion.div>
            <h4 className="text-sm font-semibold mb-1" style={{ color: '#1a1a2e' }}>{feature.title}</h4>
            <p className="text-xs" style={{ color: '#5a5f72' }}>{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
