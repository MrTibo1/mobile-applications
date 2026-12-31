import type { HouseholdTask } from '../services/taskService';
import { daysFromToday, DUE_SOON_DAYS } from './date';

export type TaskFilter = 'open' | 'mine' | 'overdue' | 'unassigned' | 'done';

export const TASK_FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'open', label: 'To do' },
  { value: 'mine', label: 'Mine' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'done', label: 'Done' },
];

function getDaysLeft(task: HouseholdTask): number | null {
  return task.isCompleted || !task.deadline ? null : daysFromToday(task.deadline);
}

export function isOverdue(task: HouseholdTask): boolean {
  const daysLeft = getDaysLeft(task);
  return daysLeft !== null && daysLeft < 0;
}

/** Due today through the next few days; overdue tasks are counted separately. */
export function isDueSoon(task: HouseholdTask): boolean {
  const daysLeft = getDaysLeft(task);
  return daysLeft !== null && daysLeft >= 0 && daysLeft <= DUE_SOON_DAYS;
}

export function filterTasks(tasks: HouseholdTask[], filter: TaskFilter, userId: string): HouseholdTask[] {
  const matches: Record<TaskFilter, (task: HouseholdTask) => boolean> = {
    open: (task) => !task.isCompleted,
    mine: (task) => !task.isCompleted && task.assignedTo === userId,
    overdue: isOverdue,
    unassigned: (task) => !task.isCompleted && !task.assignedTo,
    done: (task) => task.isCompleted,
  };
  return tasks.filter(matches[filter]);
}
