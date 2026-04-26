import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000, // 60s — OpenAI can be slow
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function createSession(syllabusText, syllabusName) {
  const { data } = await api.post('/session', { syllabusText, syllabusName });
  return data;
}

export async function detectGaps(sessionId, syllabusText) {
  const { data } = await api.post('/detect', { sessionId, syllabusText });
  return data;
}

export async function generateProblem(sessionId, gap) {
  const { data } = await api.post('/generate', { sessionId, gap });
  return data;
}

export async function evaluateSubmission(sessionId, submission, problem, gap, explanation) {
  const { data } = await api.post('/evaluate', { sessionId, submission, problem, gap, explanation });
  return data;
}

export async function getSyllabi() {
  const { data } = await api.get('/syllabi');
  return data;
}

export async function getSyllabusById(id) {
  const { data } = await api.get(`/syllabi/${id}`);
  return data;
}

export async function getSession(sessionId) {
  const { data } = await api.get(`/session/${sessionId}`);
  return data;
}

export async function askTutor(code, question, problemTitle, skill) {
  const { data } = await api.post('/tutor', { code, question, problemTitle, skill });
  return data;
}
