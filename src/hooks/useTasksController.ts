import { useEffect, useState } from 'react';
import { getHouseholdMembers, type HouseholdMember } from '../services/householdService';
import {
  createTask,
  deleteCompletedTasks,
  dueDateToTimestamp,
  getTasks,
  updateTask,
  type HouseholdTask,
  type TaskChanges,
} from '../services/taskService';
import type { User } from '../types/User';
import { getErrorMessage } from '../utils/errors';
import { useHouseholdData } from './useHouseholdData';
import { useNewEntryDraft } from './useNewEntryDraft';
import { reportNetworkFailure } from './useNetworkStatus';
import { useOnlineAction } from './useOnlineAction';
import { useOptimisticChanges } from './useOptimisticChanges';

interface SavedTasks {
  tasks: HouseholdTask[];
}

/** The parts of a new task besides its text. */
interface TaskDraftDetails {
  dueDate: string;
  assigneeId: string | null;
}

const EMPTY_DRAFT: TaskDraftDetails = { dueDate: '', assigneeId: null };

const MESSAGES = {
  notSaved: 'No saved tasks are available. Connect to the internet to load tasks.',
  showingSaved: 'Unable to refresh tasks. Showing the saved copy.',
  loadFailed: 'Unable to load tasks.',
};

async function fetchTasks(householdId: number): Promise<SavedTasks> {
  return { tasks: await getTasks(householdId) };
}

/** Orders by due date with undated tasks last. */
function compareDeadlines(first: string | null, second: string | null): number {
  if (first === second) return 0;
  if (first === null) return 1;
  if (second === null) return -1;
  return first.localeCompare(second);
}

/** Open tasks first, then by due date, then the most recently changed. */
function sortTasks(tasks: HouseholdTask[]): HouseholdTask[] {
  return [...tasks].sort((first, second) =>
    Number(first.isCompleted) - Number(second.isCompleted) ||
    compareDeadlines(first.deadline, second.deadline) ||
    second.updatedAt.localeCompare(first.updatedAt));
}

export function useTasksController(user: User | null) {
  const action = useOnlineAction();
  const { isOnline, isBusy, error, setError, run, refresh } = action;
  const { household, data, setData, isLoading, reload } = useHouseholdData({
    cacheKey: user ? `tasks:${user.id}` : '',
    fetchData: fetchTasks,
    messages: MESSAGES,
    action,
  });
  const { pendingIds, applyChange } = useOptimisticChanges(action);
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [draftDetails, setDraftDetails] = useState(EMPTY_DRAFT);
  const [isDeletingCompleted, setIsDeletingCompleted] = useState(false);

  /** Loads the members offered as assignees. Assigning is online only, so they are not cached (DEC-006). */
  useEffect(() => {
    if (!household || !isOnline) return undefined;
    let isActive = true;

    getHouseholdMembers(household.id, household.ownerId)
      .then((result) => { if (isActive) setMembers(result); })
      .catch((memberError: unknown) => {
        reportNetworkFailure(memberError);
        if (isActive) setError('Unable to load household members for assigning tasks.');
      });
    return () => { isActive = false; };
  }, [household, isOnline, setError]);

  const findMemberName = (memberId: string | null): string | null =>
    members.find((member) => member.id === memberId)?.name ?? null;

  const replaceTask = (task: HouseholdTask) => setData((current) => current && {
    tasks: sortTasks(current.tasks.map((other) => other.id === task.id ? task : other)),
  });

  /** Shows a change to a task at once, saves it, and restores the task when saving fails. */
  const changeTask = async (task: HouseholdTask, changes: TaskChanges): Promise<boolean> => {
    if (!household || !user) return false;
    const changedTask: HouseholdTask = {
      ...task,
      ...changes,
      assignedToName: changes.assignedTo === undefined ? task.assignedToName : findMemberName(changes.assignedTo),
      updatedBy: user.id,
      updatedByName: findMemberName(user.id) ?? user.name,
      updatedAt: new Date().toISOString(),
    };
    return applyChange({
      id: task.id,
      show: () => replaceTask(changedTask),
      undo: () => replaceTask(task),
      save: () => updateTask(household.id, task.id, changes),
      reload,
      failureMessage: 'Unable to update task.',
    });
  };

  const handleUpdateTaskDeadline = async (task: HouseholdTask, dueDate: string) => {
    try {
      await changeTask(task, { deadline: dueDateToTimestamp(dueDate) });
    } catch (dateError) {
      setError(getErrorMessage(dateError, 'Enter a valid due date.'));
    }
  };

  const saveNewTask = async (message: string): Promise<boolean> => {
    if (!household || !user) return false;
    return run(async () => {
      await createTask(household.id, user.id, {
        message,
        dueDate: draftDetails.dueDate,
        assignedTo: draftDetails.assigneeId,
      });
      await refresh(reload);
    }, 'Unable to add task.');
  };

  const handleDeleteCompletedTasks = async () => {
    if (!household) return;
    setIsDeletingCompleted(true);
    await run(async () => {
      await deleteCompletedTasks(household.id);
      setData((current) => current && { tasks: current.tasks.filter((task) => !task.isCompleted) });
      await refresh(reload);
    }, 'Unable to delete completed tasks.');
    setIsDeletingCompleted(false);
  };

  const newEntry = useNewEntryDraft({ save: saveNewTask, onReset: () => setDraftDetails(EMPTY_DRAFT) });

  return {
    household,
    tasks: data?.tasks ?? [],
    members,
    /** The task being typed at the end of the list. */
    draft: {
      ...newEntry,
      ...draftDetails,
      assigneeName: findMemberName(draftDetails.assigneeId),
      setDueDate: (dueDate: string) => setDraftDetails((current) => ({ ...current, dueDate })),
      setAssignee: (assigneeId: string | null) => setDraftDetails((current) => ({ ...current, assigneeId })),
    },
    isOnline,
    isLoading,
    isBusy,
    isDeletingCompleted,
    pendingTaskIds: pendingIds,
    error,
    handleEditTask: (task: HouseholdTask, message: string) => changeTask(task, { message: message.trim() }),
    handleToggleTask: (task: HouseholdTask) => changeTask(task, { isCompleted: !task.isCompleted }),
    handleAssigneeChange: (task: HouseholdTask, assignedTo: string | null) => changeTask(task, { assignedTo }),
    handleUpdateTaskDeadline,
    handleDeleteCompletedTasks,
  };
}
