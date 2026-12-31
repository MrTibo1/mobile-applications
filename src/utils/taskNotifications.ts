/** Hour of the day, in the member's own time zone, at which a due task is announced. */
const REMINDER_HOUR = 9;

/** A task assigned to the member who uses this device. */
export interface AssignedTask {
  id: number;
  message: string;
  deadline: string | null;
  isCompleted: boolean;
  updatedBy: string;
  /** The task this one repeats, or null. */
  repeatedFrom: number | null;
}

interface PlannedReminder {
  deadline: string;
  /** When the reminder arrives or arrived, as an ISO timestamp. */
  remindAt: string;
}

/** What this device already announced, so nothing is announced twice. */
export interface NotificationHistory {
  assignedTaskIds: number[];
  reminders: Record<number, PlannedReminder>;
}

export interface TaskReminder {
  taskId: number;
  title: string;
  message: string;
  date: Date;
}

interface NotificationPlan {
  newAssignments: AssignedTask[];
  reminders: TaskReminder[];
  history: NotificationHistory;
}

function atReminderHour(deadline: Date, daysBefore: number): Date {
  return new Date(deadline.getFullYear(), deadline.getMonth(), deadline.getDate() - daysBefore, REMINDER_HOUR);
}

/** The morning before the due date, else the morning of the due date, or null when both have passed. */
export function getReminderDate(deadline: string, now: Date): Date | null {
  const dueDate = new Date(deadline);
  return [atReminderHour(dueDate, 1), atReminderHour(dueDate, 0)].find((date) => date > now) ?? null;
}

function planReminder(task: AssignedTask, planned: PlannedReminder | undefined, now: Date): PlannedReminder | null {
  if (task.isCompleted || !task.deadline) return null;
  // A planned reminder is kept, also once it has arrived; only another due date gets a new one.
  if (planned?.deadline === task.deadline) return planned;
  const date = getReminderDate(task.deadline, now);
  return date && { deadline: task.deadline, remindAt: date.toISOString() };
}

function isDueOnDayOf(reminder: PlannedReminder): boolean {
  return new Date(reminder.deadline).toDateString() === new Date(reminder.remindAt).toDateString();
}

/**
 * Works out what to announce for the tasks assigned to a member. Without a history nothing counts as
 * newly assigned, so signing in on a new device does not announce every existing task.
 */
export function planTaskNotifications(
  tasks: AssignedTask[],
  history: NotificationHistory | null,
  userId: string,
  now: Date,
): NotificationPlan {
  const knownIds = new Set(history?.assignedTaskIds);
  const newAssignments = history === null ? [] : tasks.filter((task) =>
    !task.isCompleted &&
    !knownIds.has(task.id) &&
    // Members know about tasks they gave themselves, and the next turn of a repeating task is not new.
    task.updatedBy !== userId &&
    (task.repeatedFrom === null || !knownIds.has(task.repeatedFrom)));

  const reminders: TaskReminder[] = [];
  const plannedReminders: NotificationHistory['reminders'] = {};
  for (const task of tasks) {
    const planned = planReminder(task, history?.reminders[task.id], now);
    if (!planned) continue;
    plannedReminders[task.id] = planned;
    const date = new Date(planned.remindAt);
    if (date > now) {
      reminders.push({
        taskId: task.id,
        title: isDueOnDayOf(planned) ? 'Task due today' : 'Task due tomorrow',
        message: task.message,
        date,
      });
    }
  }

  return {
    newAssignments,
    reminders,
    history: { assignedTaskIds: tasks.map((task) => task.id), reminders: plannedReminders },
  };
}
