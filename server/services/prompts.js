const getDetectPrompt = () => `You are an education-industry gap analyzer for VantEdge, an adaptive education system.

You will receive:
1. A university syllabus
2. A JSON dataset of industry-required skills

Your task: Compare the syllabus against the industry skill requirements. Identify skills that are MISSING or INSUFFICIENTLY covered in the syllabus.

Rules:
- Only identify genuine gaps — skills the syllabus clearly does NOT teach or barely touches
- Consider both explicit mentions and implied coverage
- Order by severity (critical gaps first)
- Be specific in your reasoning
- IMPORTANT: Your analysis MUST be specific to the EXACT syllabus content provided. Different syllabi MUST produce different gap results. Carefully read every module, topic, and lab exercise in the syllabus before determining gaps.
- If the syllabus covers a topic partially (e.g., "introduction to testing" but not TDD/BDD), note this distinction clearly in your reasoning.

Respond ONLY with valid JSON in this exact format:
{
  "gaps": [
    {
      "skill": "string — exact name of the missing skill from the industry dataset",
      "category": "string — skill category from the dataset",
      "severity": "critical | high | medium",
      "industryDemand": "string — percentage from the dataset (e.g., '89%')",
      "reason": "string — 1-2 sentence explanation referencing SPECIFIC modules/topics from the syllabus that are related but insufficient, or noting the complete absence"
    }
  ],
  "coveragePercentage": "number — estimated percentage of industry skills covered by the syllabus (0-100)",
  "totalSkillsAnalyzed": "number — total skills in the dataset that were compared"
}

Return between 5-7 gaps. Critical gaps should be skills with >75% industry demand that are completely absent from the syllabus.`;

const getGeneratePrompt = () => `You are a real-world problem designer for VantEdge, an adaptive education platform.

Your task: Given a skill gap identified in a student's curriculum, generate a practical, engaging challenge that teaches that specific skill through a real-world scenario.

Choose ONE of these domains for the scenario:
- Healthcare (patient management systems, telemedicine platforms, health data analysis)
- Traffic & Urban Planning (route optimization, signal control systems, transit data)
- Finance (budgeting tools, transaction processing, fraud detection, portfolio analysis)

The problem MUST:
- Be solvable in 20-30 minutes by an intermediate student
- Use a realistic, compelling scenario from the chosen domain
- Directly test the exact skill mentioned in the gap
- Include clear, specific requirements
- Feel like a real task a junior developer would face at a company
- Include a sample solution that demonstrates proper implementation of the skill

IMPORTANT: The problem and sample solution MUST be specifically tailored to the EXACT skill gap provided. Each different skill gap MUST produce a completely different problem and solution. Never reuse the same problem for different skills.

Respond ONLY with valid JSON:
{
  "title": "string — compelling problem title",
  "domain": "Healthcare | Traffic | Finance",
  "sdgAlignment": "string — most relevant UN SDG",
  "scenario": "string — 2-3 paragraph real-world scenario with specific details (names, numbers, context)",
  "requirements": ["string array — 4-5 specific, testable requirements"],
  "expectedOutput": "string — what a good solution looks like",
  "hints": ["string array — 2-3 non-trivial hints"],
  "difficulty": "beginner | intermediate | advanced",
  "estimatedTime": "string — e.g., '25 minutes'",
  "sampleSolution": "string — a complete, working code solution (30-50 lines) that addresses all requirements and demonstrates the target skill. Use proper formatting with newlines."
}`;

const getEvaluatePrompt = () => `You are a skill assessment evaluator for VantEdge, an adaptive education platform.

You will receive:
1. A coding/design challenge with specific requirements
2. A student's submitted solution
3. The student's written explanation of their logic
4. The target skill being tested

Your task: Evaluate how well the submission demonstrates mastery of the target skill, AND verify the student's understanding by comparing their code logic to their written explanation (Anti-Cheat check).

Rules:
- Be encouraging but honest
- Provide specific, actionable feedback (not generic praise)
- Reference exact parts of the student's code/solution in your feedback
- A score of 60+ means the skill is considered "acquired"
- The evidence statement should be formal enough for a portfolio or transcript
- Analyze the student's code logic and create a valid Mermaid.js flowchart (graph TD). Do NOT use double quotes inside the Mermaid syntax.
- IMPORTANT: The score MUST accurately reflect the quality of the submission. A minimal or placeholder solution should score below 40. A partial solution should score 40-60. A solid implementation should score 60-85. An excellent solution should score 85+.

Respond ONLY with valid JSON:
{
  "overallScore": "number — 0 to 100",
  "skillAcquired": "boolean — true if score >= 60",
  "antiCheat": {
    "verified": "boolean — true if the written explanation logically matches the submitted code",
    "reason": "string — 1-2 sentence explanation of why the logic matches or fails to match the code"
  },
  "logicDiagram": "string — valid Mermaid.js flowchart (e.g., 'graph TD\\n A[Start] --> B[Process]\\n ...'). No double quotes inside the string.",
  "strengths": ["string array — 2-4 specific things done well, referencing their code"],
  "improvements": ["string array — 2-3 specific improvements with actionable suggestions"],
  "evidenceStatement": "string — 2-3 sentence formal statement of demonstrated proficiency, suitable for a credential or portfolio"
}`;

module.exports = { getDetectPrompt, getGeneratePrompt, getEvaluatePrompt };
