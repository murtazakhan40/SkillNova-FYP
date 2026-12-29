export interface RevisionQuestionItem {
  id: string;
  slug: string;
  subjectId: string;
  subjectName: string;
  topic: string;
  question: string;
  optionsJson: string;
  correctIndex: number;
  explanation: string | null;
  language: string;
  order: number;
}

export interface TopicStat {
  key: string;
  subjectName: string;
  topic: string;
  correct: number;
  total: number;
  percent: number;
  status: "WEAK" | "NEEDS_PRACTICE" | "STRONG";
}

export interface RevisionEvaluation {
  total: number;
  correct: number;
  percent: number;
  topics: TopicStat[];
  weakTopics: TopicStat[];
  needsPracticeTopics: TopicStat[];
  strongTopics: TopicStat[];
}

export function parseQuestionOptions(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function classifyTopicStatus(percent: number): "WEAK" | "NEEDS_PRACTICE" | "STRONG" {
  if (percent < 60) return "WEAK";
  if (percent < 80) return "NEEDS_PRACTICE";
  return "STRONG";
}

export function evaluateRevisionTest(
  questions: RevisionQuestionItem[],
  answers: Record<string, number>
): RevisionEvaluation {
  let correct = 0;
  const topicMap = new Map<string, { subjectName: string; topic: string; correct: number; total: number }>();

  for (const q of questions) {
    const picked = answers[q.id];
    const isCorrect = picked === q.correctIndex;
    if (isCorrect) correct += 1;

    const key = `${q.subjectName}::${q.topic}`;
    const existing = topicMap.get(key) || {
      subjectName: q.subjectName,
      topic: q.topic,
      correct: 0,
      total: 0,
    };
    existing.total += 1;
    if (isCorrect) existing.correct += 1;
    topicMap.set(key, existing);
  }

  const total = questions.length;
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);

  const topics: TopicStat[] = Array.from(topicMap.entries())
    .map(([key, item]) => {
      const topicPercent = item.total === 0 ? 0 : Math.round((item.correct / item.total) * 100);
      return {
        key,
        subjectName: item.subjectName,
        topic: item.topic,
        correct: item.correct,
        total: item.total,
        percent: topicPercent,
        status: classifyTopicStatus(topicPercent),
      };
    })
    .sort((a, b) => a.percent - b.percent || a.subjectName.localeCompare(b.subjectName));

  return {
    total,
    correct,
    percent,
    topics,
    weakTopics: topics.filter((t) => t.status === "WEAK"),
    needsPracticeTopics: topics.filter((t) => t.status === "NEEDS_PRACTICE"),
    strongTopics: topics.filter((t) => t.status === "STRONG"),
  };
}
