import { useEffect, useState } from 'react';
import { getHouseholdMembers, type HouseholdMember } from '../services/householdService';
import {
  createTask,
  deleteCompletedTasks,
  deleteTask,
  dueDateToTimestamp,
  getTasks,
  setTaskCompleted,
  updateTask,
  type HouseholdTask,
  type TaskChanges,
} from '../services/taskService';
import type { User } from '../types/User';
import { toDateKey } from '../utils/date';
import { getErrorMessage } from '../utils/errors';
import type { RepeatInterval } from '../utils/repeat';
import { filterTasks, type TaskFilter } from '../utils/taskFilters';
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
  repeatInterval: RepeatInterval | null;
}

const EMPTY_DRAFT: TaskDraftDetails = { dueDate: '', assigneeId: null, repeatInterval: null };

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
  const [filter, setFilter] = useState<TaskFilter>('open');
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

  const updateTasks = (update: (tasks: HouseholdTask[]) => HouseholdTask[]) =>
    setData((current) => current && { tasks: sortTasks(update(current.tasks)) });

  const replaceTask = (task: HouseholdTask) =>
    updateTasks((tasks) => tasks.map((other) => other.id === task.id ? task : other));

  /** Shows a change to a task at once, saves it, and restores the task when saving fails. */
  const applyTaskChange = async (
    task: HouseholdTask,
    changes: Partial<HouseholdTask>,
    save: () => Promise<void>,
  ): Promise<boolean> => {
    if (!user) return false;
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
      save,
      reload,
      failureMessage: 'Unable to update task.',
    });
  };

  const changeTask = async (task: HouseholdTask, changes: TaskChanges): Promise<boolean> => {
    if (!household) return false;
    return applyTaskChange(task, changes, () => updateTask(household.id, task.id, changes));
  };

  const handleToggleTask = (task: HouseholdTask) => {
    const isCompleted = !task.isCompleted;
    return applyTaskChange(task, { isCompleted }, () => setTaskCompleted(task, isCompleted));
  };

  /** Repeating needs a date to count from, so a task without one becomes due today. */
  const handleRepeatChange = (task: HouseholdTask, repeatInterval: RepeatInterval | null) =>
    changeTask(task, {
      repeatInterval,
      deadline: repeatInterval && !task.deadline ? dueDateToTimestamp(toDateKey(new Date())) : task.deadline,
    });

  const handleDeleteTask = async (task: HouseholdTask) => {
    if (!household) return;
    await applyChange({
      id: task.id,
      show: () => updateTasks((tasks) => tasks.filter((other) => other.id !== task.id)),
      undo: () => updateTasks((tasks) => [...tasks, task]),
      save: () => deleteTask(household.id, task.id),
      reload,
      failureMessage: 'Unable to delete task.',
    });
  };

  /** Clearing the due date also stops a task from repeating. */
  const handleUpdateTaskDeadline = async (task: HouseholdTask, dueDate: string) => {
    try {
      const deadline = dueDateToTimestamp(dueDate);
      await changeTask(task, deadline ? { deadline } : { deadline, repeatInterval: null });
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
        repeatInterval: draftDetails.repeatInterval,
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

  /** While looking at their own tasks, a member probably adds one for themselves. */
  const resetDraftDetails = () => setDraftDetails({
    ...EMPTY_DRAFT,
    assigneeId: filter === 'mine' && user ? user.id : null,
  });
  const newEntry = useNewEntryDraft({ save: saveNewTask, onReset: resetDraftDetails });

  const changeDraft = (changes: Partial<TaskDraftDetails>) =>
    setDraftDetails((current) => ({ ...current, ...changes }));

  /** A new task is never overdue or done, so those filters would hide it right after saving. */
  const handleAddNew = async () => {
    if (filter === 'overdue' || filter === 'done') setFilter('open');
    await newEntry.addNew();
  };

  const allTasks = data?.tasks ?? [];

  return {
    household,
    tasks: allTasks,
    filter,
    setFilter,
    visibleTasks: filterTasks(allTasks, filter, user?.id ?? ''),
    members,
    /** The task being typed at the end of the list. */
    draft: {
      ...newEntry,
      ...draftDetails,
      assigneeName: findMemberName(draftDetails.assigneeId),
      setDueDate: (dueDate: string) => changeDraft(dueDate ? { dueDate } : { dueDate, repeatInterval: null }),
      setAssignee: (assigneeId: string | null) => changeDraft({ assigneeId }),
      setRepeatInterval: (repeatInterval: RepeatInterval | null) => changeDraft({
        repeatInterval,
        dueDate: repeatInterval && !draftDetails.dueDate ? toDateKey(new Date()) : draftDetails.dueDate,
      }),
    },
    isOnline,
    isLoading,
    isBusy,
    isDeletingCompleted,
    pendingTaskIds: pendingIds,
    error,
    handleEditTask: (task: HouseholdTask, message: string) => changeTask(task, { message: message.trim() }),
    handleAddNew,
    handleToggleTask,
    handleRepeatChange,
    handleDeleteTask,
    handleAssigneeChange: (task: HouseholdTask, assignedTo: string | null) => changeTask(task, { assignedTo }),
    handleUpdateTaskDeadline,
    handleDeleteCompletedTasks,
  };
}
