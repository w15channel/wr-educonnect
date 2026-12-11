export function completedOffensivePoints(response) {
  const totalQuestions = Number(response?.total_questions) || 8;
  const answeredQuestions = Math.max(
    Number(response?.questions_answered) || 0,
    Array.isArray(response?.answers) ? response.answers.length : 0,
  );
  return answeredQuestions >= totalQuestions ? 1 : 0;
}