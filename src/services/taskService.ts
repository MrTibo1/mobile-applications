import { getSupabaseClient } from './supabaseClient';

interface TaskRow {
  id: number;
  household_id: number;
  message: string;
  deadline: string | null;
  is_completed: boolean;
  updated_by: string;
  updated_at: string;
  assigned_to: string | null;
}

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
}

/** Postgres error code for a violated foreign key (here: assignee is not a household member). */
const FOREIGN_KEY_VIOLATION = '23503';

const ASSIGNEE_NOT_MEMBER_MESSAGE = 'That person is no longer in the household.';

/**
 * Turns a "assignee is not a household member" database failure into a friendly error
 * (Story_001/Story_002, AF-ASSIGN-001). Does nothing for any other failure, so callers
 * still throw the original error.
 */
function throwIfAssigneeNotMember(error: { code?: string }): void {
  if (error.code === FOREIGN_KEY_VIOLATION) throw new Error(ASSIGNEE_NOT_MEMBER_MESSAGE);
}

/**
 * Looks up display names for the given user ids in one query.
 * Used for both the member who last updated a task and its assignee (Story_001, ADR002).
 * Users without a username fall back to "Household member".
 */
async function getProfileNames(userIds: string[]): Promise<Map<string, string>> {
  if (userIds.length === 0) return new Map();

  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select('id, username')
    .in('id', userIds);
  if (error) throw error;

  return new Map(data.map((profile) => [profile.id, profile.username ?? 'Household member']));
}

/**
 * Converts a database row into the task shape used by the app.
 * An unassigned task has `assignedTo` and `assignedToName` set to null (Story_001, BR-ASSIGN-006).
 */
function mapTask(row: TaskRow, profileNames: Map<string, string>): HouseholdTask {
  return {
    id: row.id,
    message: row.message,
    deadline: row.deadline,
    isCompleted: row.is_completed,
    updatedBy: row.updated_by,
    updatedByName: profileNames.get(row.updated_by) ?? 'Household member',
    updatedAt: row.updated_at,
    assignedTo: row.assigned_to,
    assignedToName: row.assigned_to === null
      ? null
      : profileNames.get(row.assigned_to) ?? 'Household member',
  };
}

/** Returns the distinct user ids whose names are needed to display the given tasks. */
function collectProfileIds(rows: TaskRow[]): string[] {
  const ids = rows.flatMap((row) => (row.assigned_to === null ? [row.updated_by] : [row.updated_by, row.assigned_to]));
  return [...new Set(ids)];
}

export async function getTasks(householdId: number): Promise<HouseholdTask[]> {
  const { data, error } = await getSupabaseClient()
    .from('tasks')
    .select('id, household_id, message, deadline, is_completed, updated_by, updated_at, assigned_to')
    .eq('household_id', householdId)
    .order('is_completed', { ascending: true })
    .order('deadline', { ascending: true, nullsFirst: false })
    .order('updated_at', { ascending: false });
  if (error) throw error;

  const rows: TaskRow[] = data ?? [];
  const profileNames = await getProfileNames(collectProfileIds(rows));
  return rows.map((row) => mapTask(row, profileNames));
}

/**
 * Creates a task in the household. `assignedTo` is optional: null (the default) creates an
 * unassigned task (Story_002, BR-ASSIGN-006). When set, the database requires the assignee to be
 * a member of the household; otherwise a friendly error is thrown and no task is created
 * (Story_002 AC 4, BR-ASSIGN-003).
 */
export async function createTask(
  householdId: number,
  userId: string,
  message: string,
  deadline: string,
  assignedTo: string | null = null,
): Promise<void> {
  const cleanMessage = message.trim();
  if (!cleanMessage) throw new Error('Enter a task.');

  const deadlineValue = taskDeadlineToTimestamp(deadline);

  const { error } = await getSupabaseClient().from('tasks').insert({
    household_id: householdId,
    message: cleanMessage,
    deadline: deadlineValue,
    is_completed: false,
    updated_by: userId,
    assigned_to: assignedTo,
  });
  if (error) {
    if (assignedTo !== null) throwIfAssigneeNotMember(error);
    throw error;
  }
}

export function taskDeadlineToTimestamp(deadline: string): string | null {
  if (!deadline) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    throw new Error('Use YYYY-MM-DD for the due date.');
  }
  const [year, month, day] = deadline.split('-').map(Number);
  const parsedDeadline = new Date(year, month - 1, day, 23, 59, 59);
  if (
    Number.isNaN(parsedDeadline.getTime()) ||
    parsedDeadline.getFullYear() !== year ||
    parsedDeadline.getMonth() !== month - 1 ||
    parsedDeadline.getDate() !== day
  ) {
    throw new Error('Enter a valid due date.');
  }
  return parsedDeadline.toISOString();
}

export async function setTaskCompleted(
  householdId: number,
  taskId: number,
  userId: string,
  isCompleted: boolean,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('tasks')
    .update({ is_completed: isCompleted, updated_by: userId, updated_at: new Date().toISOString() })
    .eq('id', taskId)
    .eq('household_id', householdId);
  if (error) throw error;
}

export async function updateTaskDeadline(
  householdId: number,
  taskId: number,
  userId: string,
  deadline: string,
): Promise<void> {
  const deadlineValue = taskDeadlineToTimestamp(deadline);
  const { error } = await getSupabaseClient()
    .from('tasks')
    .update({ deadline: deadlineValue, updated_by: userId, updated_at: new Date().toISOString() })
    .eq('id', taskId)
    .eq('household_id', householdId);
  if (error) throw error;
}

/**
 * Sets or clears the assignee of a task (Story_001, CAP-001/CAP-002).
 *
 * Any household member may call this (BR-ASSIGN-002). Passing `null` unassigns the task.
 * Only the assignee is changed besides the usual "updated by" bookkeeping (BR-ASSIGN-004).
 * The database rejects an assignee who is not a member of the task's household (INV-TASK-001);
 * that case is reported as a friendly error and the task keeps its previous assignee (AF-ASSIGN-001).
 */
export async function setTaskAssignee(
  householdId: number,
  taskId: number,
  userId: string,
  assigneeId: string | null,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('tasks')
    .update({ assigned_to: assigneeId, updated_by: userId, updated_at: new Date().toISOString() })
    .eq('id', taskId)
    .eq('household_id', householdId);
  if (error) {
    throwIfAssigneeNotMember(error);
    throw error;
  }
}

export async function updateTaskMessage(
  householdId: number,
  taskId: number,
  userId: string,
  message: string,
): Promise<void> {
  const cleanMessage = message.trim();
  if (!cleanMessage) throw new Error('Enter a task.');

  const { error } = await getSupabaseClient()
    .from('tasks')
    .update({ message: cleanMessage, updated_by: userId, updated_at: new Date().toISOString() })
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
