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
import { reportNetworkFailure } from './useNetworkStatus';
import { useOnlineAction } from './useOnlineAction';
import { useOptimisticChanges } from './useOptimisticChanges';
import { refreshTaskNotifications } from './useTaskNotifications';

interface SavedTasks {
  tasks: HouseholdTask[];
}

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
  const { applyChange } = useOptimisticChanges(action);
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('open');
  const [newTaskId, setNewTaskId] = useState<number | null>(null);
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
    const isSaved = await applyChange({
      id: task.id,
      show: () => replaceTask(changedTask),
      undo: () => replaceTask(task),
      save,
      reload,
      failureMessage: 'Unable to update task.',
    });
    if (isSaved) refreshTaskNotifications();
    return isSaved;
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
    const isDeleted = await applyChange({
      id: task.id,
      show: () => updateTasks((tasks) => tasks.filter((other) => other.id !== task.id)),
      undo: () => updateTasks((tasks) => [...tasks, task]),
      save: () => deleteTask(household.id, task.id),
      reload,
      failureMessage: 'Unable to delete task.',
    });
    if (isDeleted) refreshTaskNotifications();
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

  const changeFilter = (chosenFilter: TaskFilter) => {
    setNewTaskId(null);
    setFilter(chosenFilter);
  };

  /** Adds a task right away; its card opens so the member can name it and fill in the rest. */
  const handleAddTask = async () => {
    if (!household || !user) return;
    await run(async () => {
      setNewTaskId(await createTask(household.id, user.id, filter === 'mine' ? user.id : null));
      // A new task is never overdue or done, so those filters would hide it.
      if (filter === 'overdue' || filter === 'done') setFilter('open');
      await refresh(reload);
      refreshTaskNotifications();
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

  const allTasks = data?.tasks ?? [];

  return {
    household,
    tasks: allTasks,
    filter,
    changeFilter,
    visibleTasks: filterTasks(allTasks, filter, user?.id ?? ''),
    members,
    /** The task that was just added, so its card can open by itself. */
    newTaskId,
    isOnline,
    isLoading,
    isBusy,
    isDeletingCompleted,
    error,
    handleEditTask: (task: HouseholdTask, message: string) => changeTask(task, { message: message.trim() }),
    handleAddTask,
    handleToggleTask,
    handleRepeatChange,
    handleDeleteTask,
    handleAssigneeChange: (task: HouseholdTask, assignedTo: string | null) => changeTask(task, { assignedTo }),
    handleUpdateTaskDeadline,
    handleDeleteCompletedTasks,
  };
}
