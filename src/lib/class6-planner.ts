export const CLASS6_CORE_SUBJECTS = [
  "English",
  "Urdu",
  "Mathematics",
  "General Science",
  "History",
  "Geography",
  "Islamiat",
  "Computer Education",
] as const;

export const CLASS6_OPTIONAL_SUBJECTS = ["Arabic", "Pashto"] as const;

export type HomeworkPriority = "LOW" | "MEDIUM" | "HIGH";

export interface HomeworkTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: HomeworkPriority;
  notes?: string;
  completed: boolean;
}

export type HomeworkStatus = "DONE" | "OVERDUE" | "DUE_TODAY" | "UPCOMING";

export function getHomeworkStatus(
  task: Pick<HomeworkTask, "completed" | "dueDate">,
  todayIso: string
): HomeworkStatus {
  if (task.completed) return "DONE";
  if (!task.dueDate) return "UPCOMING";
  if (task.dueDate < todayIso) return "OVERDUE";
  if (task.dueDate === todayIso) return "DUE_TODAY";
  return "UPCOMING";
}

export function sortHomeworkByDueDate(tasks: HomeworkTask[]): HomeworkTask[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    const weight: Record<HomeworkPriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    return weight[a.priority] - weight[b.priority];
  });
}

export function computePlannerStats(tasks: HomeworkTask[], todayIso: string): {
  total: number;
  done: number;
  pending: number;
  overdue: number;
  dueToday: number;
  percent: number;
} {
  const total = tasks.length;
  let done = 0;
  let overdue = 0;
  let dueToday = 0;

  for (const t of tasks) {
    const status = getHomeworkStatus(t, todayIso);
    if (status === "DONE") done += 1;
    else if (status === "OVERDUE") overdue += 1;
    else if (status === "DUE_TODAY") dueToday += 1;
  }

  return {
    total,
    done,
    pending: total - done,
    overdue,
    dueToday,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}
