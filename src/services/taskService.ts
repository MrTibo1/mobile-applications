import { parseDateKey } from '../utils/date';
import { getNextDeadline, type RepeatInterval } from '../utils/repeat';
import { getProfileNames, type NameLookup } from './profileService';
import { getSupabaseClient } from './supabaseClient';
import type { TableRow } from './tableRow';

export interface HouseholdTask {
  id: number;
  message: string;
  deadline: string | null;
  isCompleted: boolean;
  updatedBy: string;
  updatedByName: string;
  updatedAt: string;
  /** Member the task is assigned to, or null when unassigned (Story_001). */
  assignedTo: string | null;
  /** Display name of the assignee, or null when unassigned (Story_001). */
  assignedToName: string | null;
  /** How often the task comes back after it is completed, or null when it does not repeat. */
  repeatInterval: RepeatInterval | null;
}

/** The parts of a task a member can change. Completing goes through `setTaskCompleted`. */
export type TaskChanges = Partial<Pick<HouseholdTask, 'message' | 'deadline' | 'assignedTo' | 'repeatInterval'>>;

export interface NewTask {
  message: string;
  /** Due date as YYYY-MM-DD, or an empty string for none. */
  dueDate: string;
  /** Null creates an unassigned task (Story_002, BR-ASSIGN-006). */
  assignedTo: string | null;
  /** A repeating task needs a due date. */
  repeatInterval: RepeatInterval | null;
}

/** Postgres error code for a violated foreign key (here: assignee is not a household member). */
const FOREIGN_KEY_VIOLATION = '23503';

/** Explains when the chosen assignee has left the household (AF-ASSIGN-001); keeps other errors as they are. */
function explainAssigneeError(error: { code: string }): unknown {
  return error.code === FOREIGN_KEY_VIOLATION
    ? new Error('That person is no longer in the household.')
    : error;
}

function cleanTaskMessage(message: string): string {
  const cleanMessage = message.trim();
  if (!cleanMessage) throw new Error('Enter a task.');
  return cleanMessage;
}

/** Converts a database row into the task shape used by the app. */
function mapTask(row: TableRow<'tasks'>, nameOf: NameLookup): HouseholdTask {
  return {
    id: row.id,
    message: row.message,
    deadline: row.deadline,
    isCompleted: row.is_completed,
    updatedBy: row.updated_by,
    updatedByName: nameOf(row.updated_by),
    updatedAt: row.updated_at,
    assignedTo: row.assigned_to,
    assignedToName: row.assigned_to && nameOf(row.assigned_to),
    repeatInterval: row.repeat_interval,
  };
}

export async function getTasks(householdId: number): Promise<HouseholdTask[]> {
  const { data, error } = await getSupabaseClient()
    .from('tasks')
    .select('id, household_id, message, deadline, is_completed, updated_by, updated_at, assigned_to, repeat_interval, repeated_from')
    .eq('household_id', householdId)
    .order('is_completed', { ascending: true })
    .order('deadline', { ascending: true, nullsFirst: false })
    .order('updated_at', { ascending: false });
  if (error) throw error;

  const userIds = data.flatMap((row) => row.assigned_to ? [row.updated_by, row.assigned_to] : [row.updated_by]);
  const nameOf = await getProfileNames(userIds);
  return data.map((row) => mapTask(row, nameOf));
}

/** Turns a chosen due date into the end of that day, or null when no date was chosen. */
export function dueDateToTimestamp(dueDate: string): string | null {
  if (!dueDate) return null;
  const date = parseDateKey(dueDate);
  if (!date) throw new Error('Enter a valid due date.');
  date.setHours(23, 59, 59);
  return date.toISOString();
}

export async function createTask(householdId: number, userId: string, task: NewTask): Promise<void> {
  const { error } = await getSupabaseClient().from('tasks').insert({
    household_id: householdId,
    message: cleanTaskMessage(task.message),
    deadline: dueDateToTimestamp(task.dueDate),
    updated_by: userId,
    assigned_to: task.assignedTo,
    repeat_interval: task.repeatInterval,
  });
  if (error) throw explainAssigneeError(error);
}

/**
 * Saves only the given changes; everything else about the task stays as it is (BR-ASSIGN-004).
 * The database records who made the change and when.
 */
export async function updateTask(householdId: number, taskId: number, changes: TaskChanges): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('tasks')
    .update({
      message: changes.message === undefined ? undefined : cleanTaskMessage(changes.message),
      deadline: changes.deadline,
      assigned_to: changes.assignedTo,
      repeat_interval: changes.repeatInterval,
    })
    .eq('id', taskId)
    .eq('household_id', householdId);
  if (error) throw explainAssigneeError(error);
}

/** Completing a repeating task also adds the next one; undoing that takes the next one back. */
export async function setTaskCompleted(task: HouseholdTask, isCompleted: boolean): Promise<void> {
  const nextDeadline = isCompleted && task.deadline && task.repeatInterval
    ? getNextDeadline(task.deadline, task.repeatInterval)
    : undefined;
  const { error } = await getSupabaseClient().rpc('set_task_completed', {
    p_task_id: task.id,
    p_is_completed: isCompleted,
    p_next_deadline: nextDeadline,
  });
  if (error) throw error;
}

export async function deleteTask(householdId: number, taskId: number): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('household_id', householdId);
  if (error) throw error;
}

export async function deleteCompletedTasks(householdId: number): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('tasks')
    .delete()
    .eq('household_id', householdId)
    .eq('is_completed', true);
  if (error) throw error;
}
