import { createContext, useContext, useReducer, useCallback } from 'react';

const StageContext = createContext(null);

const STAGES = ['upload', 'detect', 'generate', 'solve', 'prove'];

const initialState = {
  currentStage: 'upload',
  sessionId: null,
  syllabusText: '',
  syllabusName: '',
  gaps: [],
  coveragePercentage: 0,
  totalSkillsAnalyzed: 0,
  selectedGap: null,
  problem: null,
  submission: '',
  evaluation: null,
  isThinking: false,
  thinkingMessage: '',
  thinkingSteps: [],
  // Track completed gap evaluations across tackles
  completedGaps: {},
};

function stageReducer(state, action) {
  switch (action.type) {
    case 'SET_STAGE':
      return { ...state, currentStage: action.payload };
    case 'SET_SESSION_ID':
      return { ...state, sessionId: action.payload };
    case 'SET_SYLLABUS':
      return { ...state, syllabusText: action.payload.text, syllabusName: action.payload.name || '' };
    case 'SET_GAPS':
      return {
        ...state,
        gaps: action.payload.gaps,
        coveragePercentage: action.payload.coveragePercentage,
        totalSkillsAnalyzed: action.payload.totalSkillsAnalyzed,
      };
    case 'SET_SELECTED_GAP':
      return { ...state, selectedGap: action.payload };
    case 'SET_PROBLEM':
      return { ...state, problem: action.payload };
    case 'SET_SUBMISSION':
      return { ...state, submission: action.payload };
    case 'SET_EVALUATION':
      return { ...state, evaluation: action.payload };
    case 'SAVE_COMPLETED_GAP':
      // Persist this gap's evaluation so it survives across tackles
      return {
        ...state,
        completedGaps: {
          ...state.completedGaps,
          [action.payload.skill]: {
            score: action.payload.score,
            acquired: action.payload.acquired,
            problem: action.payload.problem,
            evaluation: action.payload.evaluation,
          },
        },
      };
    case 'SET_THINKING':
      return {
        ...state,
        isThinking: action.payload.active,
        thinkingMessage: action.payload.message || '',
        thinkingSteps: action.payload.steps || [],
      };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

export function StageProvider({ children }) {
  const [state, dispatch] = useReducer(stageReducer, initialState);

  const setThinking = useCallback((active, message = '', steps = []) => {
    dispatch({ type: 'SET_THINKING', payload: { active, message, steps } });
  }, []);

  return (
    <StageContext.Provider value={{ state, dispatch, setThinking, STAGES }}>
      {children}
    </StageContext.Provider>
  );
}

export function useStage() {
  const context = useContext(StageContext);
  if (!context) {
    throw new Error('useStage must be used within a StageProvider');
  }
  return context;
}

export { STAGES };
