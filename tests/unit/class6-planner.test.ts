import { describe, expect, it } from "vitest";
import {
  CLASS6_CORE_SUBJECTS,
  CLASS6_OPTIONAL_SUBJECTS,
  HomeworkTask,
  computePlannerStats,
  getHomeworkStatus,
  sortHomeworkByDueDate,
} from "../../src/lib/class6-planner";

describe("Class 6 subjects and homework planner helpers", () => {
  it("defines 8 core subjects and Arabic/Pashto optional languages", () => {
    expect(CLASS6_CORE_SUBJECTS).toHaveLength(8);
    expect(CLASS6_CORE_SUBJECTS).toContain("History");
    expect(CLASS6_CORE_SUBJECTS).toContain("Geography");
    expect(CLASS6_OPTIONAL_SUBJECTS).toEqual(["Arabic", "Pashto"]);
  });

  it("classifies homework status accurately", () => {
    expect(getHomeworkStatus({ completed: true, dueDate: "2026-12-20" }, "2026-12-29")).toBe("DONE");
    expect(getHomeworkStatus({ completed: false, dueDate: "2026-12-20" }, "2026-12-29")).toBe("OVERDUE");
    expect(getHomeworkStatus({ completed: false, dueDate: "2026-12-29" }, "2026-12-29")).toBe("DUE_TODAY");
    expect(getHomeworkStatus({ completed: false, dueDate: "2026-12-31" }, "2026-12-29")).toBe("UPCOMING");
  });

  it("sorts pending tasks before done, by due date then priority", () => {
    const tasks: HomeworkTask[] = [
      { id: "1", title: "Done task", subject: "Urdu", dueDate: "2026-12-28", priority: "HIGH", completed: true },
      { id: "2", title: "Later low", subject: "Math", dueDate: "2026-12-31", priority: "LOW", completed: false },
      { id: "3", title: "Today high", subject: "English", dueDate: "2026-12-29", priority: "HIGH", completed: false },
      { id: "4", title: "Today medium", subject: "History", dueDate: "2026-12-29", priority: "MEDIUM", completed: false },
    ];
    expect(sortHomeworkByDueDate(tasks).map((t) => t.id)).toEqual(["3", "4", "2", "1"]);
  });

  it("computes planner statistics correctly", () => {
    const tasks: HomeworkTask[] = [
      { id: "1", title: "A", subject: "Math", dueDate: "2026-12-20", priority: "HIGH", completed: false },
      { id: "2", title: "B", subject: "Urdu", dueDate: "2026-12-29", priority: "MEDIUM", completed: false },
      { id: "3", title: "C", subject: "English", dueDate: "2026-12-30", priority: "LOW", completed: true },
    ];
    expect(computePlannerStats(tasks, "2026-12-29")).toEqual({
      total: 3,
      done: 1,
      pending: 2,
      overdue: 1,
      dueToday: 1,
      percent: 33,
    });
  });
});
