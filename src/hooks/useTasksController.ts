import { useCallback, useEffect, useRef, useState } from 'react';
import { router, type Href } from 'expo-router';
import {
  createTask,
  deleteCompletedTasks,
  getTasks,
  setTaskAssignee,
  setTaskCompleted,
  taskDeadlineToTimestamp,
  updateTaskDeadline,
  updateTaskMessage,
  type HouseholdTask,
} from '../services/taskService';
import { getHouseholdMembers, type HouseholdMember } from '../services/householdService';
import { getOfflineSnapshot, saveOfflineSnapshot } from '../services/offlineCache';
import { useHouseholdShell } from '../state/HouseholdShellContext';
import { reportNetworkFailure, useNetworkStatus } from './useNetworkStatus';
import type { User } from '../types/User';

function sortTasks(tasks: HouseholdTask[]): HouseholdTask[] {
  return [...tasks].sort((first, second) => {
    const completionOrder = Number(first.isCompleted) - Number(second.isCompleted);
    if (completionOrder !== 0) return completionOrder;
    if (first.deadline === null || second.deadline === null) {
      if (first.deadline !== second.deadline) return first.deadline === null ? 1 : -1;
    } else {
      const dueDateOrder = first.deadline.localeCompare(second.deadline);
      if (dueDateOrder !== 0) return dueDateOrder;
    }
    return second.updatedAt.localeCompare(first.updatedAt);
  });
}

export function useTasksController(user: User | null) {
  const { household, isLoading: isHouseholdLoading } = useHouseholdShell();
  const isOnline = useNetworkStatus();
  const [tasks, setTasks] = useState<HouseholdTask[]>([]);
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [deadline, setDeadline] = useState('');
  const [isDraftActive, setIsDraftActive] = useState(false);
  const [draftKey, setDraftKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingCompleted, setIsDeletingCompleted] = useState(false);
  const [pendingTaskIds, setPendingTaskIds] = useState<Set<number>>(() => new Set());
  const [error, setError] = useState('');
  const [draftAssigneeId, setDraftAssigneeId] = useState<string | null>(null);
  const draftMessage = useRef('');
  const draftDeadline = useRef('');
  const draftAssignee = useRef<string | null>(null);
  const taskSaveInProgress = useRef(false);
  const cacheKey = user ? `tasks:${user.id}` : '';

  const loadTasks = useCallback(async (householdId: number) => {
    setTasks(await getTasks(householdId));
  }, []);

  useEffect(() => {
    if (!user || isHouseholdLoading) return;
    let active = true;

    const load = async () => {
      if (!household) {
        if (isOnline) {
          router.replace('/(app)/household' as Href);
        } else {
          setError('No saved household is available while offline.');
        }
        setIsLoading(false);
        return;
      }

      if (!isOnline) {
        const snapshot = await getOfflineSnapshot<{ tasks: HouseholdTask[] }>(cacheKey);
        if (active && snapshot) {
          setError('');
          setTasks(snapshot.tasks);
        } else if (active) {
          setError('No saved tasks are available. Connect to the internet to load tasks.');
        }
        if (active) setIsLoading(false);
        return;
      }

      setError('');
      try {
        const result = await getTasks(household.id);
        if (active) setTasks(result);
      } catch (loadError) {
        reportNetworkFailure(loadError);
        const snapshot = await getOfflineSnapshot<{ tasks: HouseholdTask[] }>(cacheKey);
        if (active && snapshot) {
          setTasks(snapshot.tasks);
          setError('Unable to refresh tasks. Showing the saved copy.');
        } else if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load tasks.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void load();
    return () => { active = false; };
  }, [cacheKey, household, isHouseholdLoading, isOnline, user]);

  useEffect(() => {
    if (!isLoading && household && user) {
      void saveOfflineSnapshot(cacheKey, { household, tasks });
    }
  }, [cacheKey, household, isLoading, tasks, user]);

  /**
   * Loads the household members offered by the assignee picker (Story_001, CAP-001).
   * Only runs online: assigning is online-only (DEC-006), so the list is not cached.
   */
  useEffect(() => {
    if (!household || !isOnline) return undefined;
    let active = true;

    getHouseholdMembers(household.id, household.ownerId)
      .then((result) => { if (active) setMembers(result); })
      .catch((memberError: unknown) => {
        reportNetworkFailure(memberError);
        if (active) setError('Unable to load household members for assigning tasks.');
      });

    return () => { active = false; };
  }, [household, isOnline]);

  /** Clears the new-task draft: text, due date and assignee (Story_002). */
  const resetDraftFields = () => {
    draftMessage.current = '';
    draftDeadline.current = '';
    draftAssignee.current = null;
    setDeadline('');
    setDraftAssigneeId(null);
  };

  const persistTask = async (
    message: string,
    dueDate: string,
    assigneeId: string | null,
  ): Promise<boolean> => {
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return false;
    }
    if (!household || !user || !message.trim() || taskSaveInProgress.current) return false;
    taskSaveInProgress.current = true;
    setError('');
    setIsSaving(true);
    try {
      await createTask(household.id, user.id, message, dueDate, assigneeId);
      try {
        await loadTasks(household.id);
      } catch (loadError) {
        reportNetworkFailure(loadError);
        setError(
          loadError instanceof Error
            ? `The task was added, but the list could not be refreshed: ${loadError.message}`
            : 'The task was added, but the list could not be refreshed.',
        );
      }
      return true;
    } catch (saveError) {
      reportNetworkFailure(saveError);
      setError(saveError instanceof Error ? saveError.message : 'Unable to add task.');
      return false;
    } finally {
      taskSaveInProgress.current = false;
      setIsSaving(false);
    }
  };

  const handleCommitNewTask = async (message: string): Promise<boolean> => {
    if (!message.trim()) {
      resetDraftFields();
      setIsDraftActive(false);
      return true;
    }

    const saved = await persistTask(message, draftDeadline.current, draftAssignee.current);
    if (saved) {
      resetDraftFields();
      setIsDraftActive(false);
    }
    return saved;
  };

  const handleAddNewTask = async () => {
    if (!isDraftActive) {
      resetDraftFields();
      setDraftKey((current) => current + 1);
      setIsDraftActive(true);
      return;
    }

    const message = draftMessage.current.trim();
    if (!message) {
      setDraftKey((current) => current + 1);
      setIsDraftActive(true);
      return;
    }

    const saved = await persistTask(message, draftDeadline.current, draftAssignee.current);
    if (saved) {
      resetDraftFields();
      setDraftKey((current) => current + 1);
      setIsDraftActive(true);
    }
  };

  const handleEditTask = async (task: HouseholdTask, message: string): Promise<boolean> => {
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return false;
    }
    if (!household || !user || !message.trim()) return false;
    setError('');
    try {
      await updateTaskMessage(household.id, task.id, user.id, message);
      const updatedAt = new Date().toISOString();
      setTasks((current) => sortTasks(current.map((item) => item.id === task.id
        ? { ...item, message: message.trim(), updatedBy: user.id, updatedByName: user.name, updatedAt }
        : item)));
      try {
        await loadTasks(household.id);
      } catch (loadError) {
        reportNetworkFailure(loadError);
        setError(
          loadError instanceof Error
            ? `The task was updated, but the list could not be refreshed: ${loadError.message}`
            : 'The task was updated, but the list could not be refreshed.',
        );
      }
      return true;
    } catch (updateError) {
      reportNetworkFailure(updateError);
      setError(updateError instanceof Error ? updateError.message : 'Unable to update task.');
      return false;
    }
  };

  const handleToggleTask = async (task: HouseholdTask) => {
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return;
    }
    if (!household || !user || pendingTaskIds.has(task.id)) return;

    const isCompleted = !task.isCompleted;
    const updatedAt = new Date().toISOString();
    setError('');
    setPendingTaskIds((current) => new Set(current).add(task.id));
    setTasks((current) => sortTasks(current.map((item) => item.id === task.id
      ? { ...item, isCompleted, updatedBy: user.id, updatedByName: user.name, updatedAt }
      : item)));

    try {
      await setTaskCompleted(household.id, task.id, user.id, isCompleted);
      await loadTasks(household.id);
    } catch (updateError) {
      reportNetworkFailure(updateError);
      setTasks((current) => sortTasks(current.map((item) => item.id === task.id ? task : item)));
      setError(updateError instanceof Error ? updateError.message : 'Unable to update task.');
    } finally {
      setPendingTaskIds((current) => {
        const next = new Set(current);
        next.delete(task.id);
        return next;
      });
    }
  };

  const handleUpdateTaskDeadline = async (task: HouseholdTask, deadlineValue: string) => {
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return;
    }
    if (!household || !user || pendingTaskIds.has(task.id)) return;

    let timestamp: string | null;
    try {
      timestamp = taskDeadlineToTimestamp(deadlineValue);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Enter a valid due date.');
      return;
    }

    const updatedAt = new Date().toISOString();
    setError('');
    setPendingTaskIds((current) => new Set(current).add(task.id));
    setTasks((current) => sortTasks(current.map((item) => item.id === task.id
      ? {
        ...item,
        deadline: timestamp,
        updatedBy: user.id,
        updatedByName: user.name,
        updatedAt,
      }
      : item)));

    try {
      await updateTaskDeadline(household.id, task.id, user.id, deadlineValue);
      try {
        await loadTasks(household.id);
      } catch (loadError) {
        reportNetworkFailure(loadError);
        setError(
          loadError instanceof Error
            ? `The due date was updated, but the list could not be refreshed: ${loadError.message}`
            : 'The due date was updated, but the list could not be refreshed.',
        );
      }
    } catch (updateError) {
      reportNetworkFailure(updateError);
      setTasks((current) => sortTasks(current.map((item) => item.id === task.id ? task : item)));
      setError(updateError instanceof Error ? updateError.message : 'Unable to update due date.');
    } finally {
      setPendingTaskIds((current) => {
        const next = new Set(current);
        next.delete(task.id);
        return next;
      });
    }
  };

  /**
   * Sets or clears the assignee of a task (Story_001, CAP-001/CAP-002).
   *
   * Online only (DEC-006). Shows the new assignee immediately and restores the previous task
   * if the save fails, for example when the chosen member has just left the household (AF-ASSIGN-001).
   * Message, due date and completed state are not touched (BR-ASSIGN-004).
   */
  const handleAssigneeChange = async (task: HouseholdTask, assigneeId: string | null) => {
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return;
    }
    if (!household || !user || pendingTaskIds.has(task.id)) return;

    const assigneeName = assigneeId === null
      ? null
      : members.find((member) => member.id === assigneeId)?.name ?? 'Household member';
    const updatedAt = new Date().toISOString();
    setError('');
    setPendingTaskIds((current) => new Set(current).add(task.id));
    setTasks((current) => sortTasks(current.map((item) => item.id === task.id
      ? {
        ...item,
        assignedTo: assigneeId,
        assignedToName: assigneeName,
        updatedBy: user.id,
        updatedByName: user.name,
        updatedAt,
      }
      : item)));

    try {
      await setTaskAssignee(household.id, task.id, user.id, assigneeId);
      try {
        await loadTasks(household.id);
      } catch (loadError) {
        reportNetworkFailure(loadError);
        setError(
          loadError instanceof Error
            ? `The assignee was updated, but the list could not be refreshed: ${loadError.message}`
            : 'The assignee was updated, but the list could not be refreshed.',
        );
      }
    } catch (updateError) {
      reportNetworkFailure(updateError);
      setTasks((current) => sortTasks(current.map((item) => item.id === task.id ? task : item)));
      setError(updateError instanceof Error ? updateError.message : 'Unable to update the assignee.');
    } finally {
      setPendingTaskIds((current) => {
        const next = new Set(current);
        next.delete(task.id);
        return next;
      });
    }
  };

  const handleDeleteCompletedTasks = async () => {
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return;
    }
    if (!household || isDeletingCompleted) return;
    setError('');
    setIsDeletingCompleted(true);
    try {
      await deleteCompletedTasks(household.id);
      setTasks((current) => current.filter((task) => !task.isCompleted));
      try {
        await loadTasks(household.id);
      } catch (loadError) {
        reportNetworkFailure(loadError);
        setError(
          loadError instanceof Error
            ? `Completed tasks were deleted, but the list could not be refreshed: ${loadError.message}`
            : 'Completed tasks were deleted, but the list could not be refreshed.',
        );
      }
    } catch (deleteError) {
      reportNetworkFailure(deleteError);
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete completed tasks.');
    } finally {
      setIsDeletingCompleted(false);
    }
  };

  const updateDraftMessage = (message: string) => {
    draftMessage.current = message;
    setError('');
  };

  const updateDraftDeadline = (value: string) => {
    draftDeadline.current = value;
    setDeadline(value);
  };

  /** Remembers who the task being drafted will be assigned to, or null for nobody (Story_002). */
  const updateDraftAssignee = (assigneeId: string | null) => {
    draftAssignee.current = assigneeId;
    setDraftAssigneeId(assigneeId);
  };

  const draftAssigneeName = members.find((member) => member.id === draftAssigneeId)?.name ?? null;

  return {
    household,
    tasks,
    members,
    deadline,
    draftAssigneeId,
    draftAssigneeName,
    isDraftActive,
    draftKey,
    isLoading,
    isSaving,
    isDeletingCompleted,
    pendingTaskIds,
    error,
    handleCommitNewTask,
    handleAddNewTask,
    handleEditTask,
    handleToggleTask,
    handleUpdateTaskDeadline,
    handleAssigneeChange,
    handleDeleteCompletedTasks,
    updateDraftMessage,
    updateDraftDeadline,
    updateDraftAssignee,
  };
}
