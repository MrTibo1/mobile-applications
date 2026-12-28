import { AddNewListEntryButton } from '../../src/components/common/AddNewListEntryButton';
import { DatePickerField } from '../../src/components/common/DatePickerField';
import { FeedbackMessage } from '../../src/components/common/FeedbackMessage';
import { ListGroup } from '../../src/components/common/ListGroup';
import { MutedText } from '../../src/components/common/MutedText';
import { NewListEntryRow } from '../../src/components/common/NewListEntryRow';
import { PageContainer } from '../../src/components/common/PageContainer';
import { PageHeading } from '../../src/components/common/PageHeading';
import { PageLoadingState } from '../../src/components/common/PageLoadingState';
import { HouseholdTaskCard } from '../../src/components/tasks/HouseholdTaskCard';
import { NewTaskAssignee } from '../../src/components/tasks/NewTaskAssignee';
import { TaskDueSoonSummary } from '../../src/components/tasks/TaskDueSoonSummary';
import { TaskListHeader } from '../../src/components/tasks/TaskListHeader';
import { useTasksController } from '../../src/hooks/useTasksController';
import { useAuthStore } from '../../src/state/useAuthStore';

export default function TasksScreen() {
  const user = useAuthStore((state) => state.user);
  const {
    household,
    tasks,
    members,
    draft,
    isOnline,
    isLoading,
    isBusy,
    isDeletingCompleted,
    pendingTaskIds,
    error,
    handleEditTask,
    handleToggleTask,
    handleAssigneeChange,
    handleUpdateTaskDeadline,
    handleDeleteCompletedTasks,
  } = useTasksController(user);

  if (isLoading) return <PageLoadingState />;
  if (!household || !user) {
    return (
      <PageContainer safeArea={false}>
        <FeedbackMessage message={error || 'Household details are unavailable.'} />
      </PageContainer>
    );
  }

  return (
    <PageContainer safeArea={false}>
      <PageHeading title="Tasks" description="Shared to-do list for your household." />
      <TaskDueSoonSummary tasks={tasks} currentUserId={user.id} />
      <FeedbackMessage message={error} />
      <TaskListHeader
        completedTaskCount={tasks.filter((task) => task.isCompleted).length}
        isDeletingCompleted={isDeletingCompleted}
        disabled={!isOnline}
        onDeleteCompleted={() => { void handleDeleteCompletedTasks(); }}
      />
      <ListGroup>
        {tasks.length === 0 ? (
          <MutedText>No tasks yet. Add one to get started.</MutedText>
        ) : tasks.map((task) => (
          <HouseholdTaskCard
            key={task.id}
            task={task}
            members={members}
            disabled={!isOnline || isDeletingCompleted || pendingTaskIds.has(task.id)}
            onToggle={() => { void handleToggleTask(task); }}
            onEdit={(message) => handleEditTask(task, message)}
            onDeadlineChange={(dueDate) => { void handleUpdateTaskDeadline(task, dueDate); }}
            onAssigneeChange={(assigneeId) => { void handleAssigneeChange(task, assigneeId); }}
          />
        ))}
        {draft.isActive ? (
          <>
            <NewListEntryRow
              key={draft.rowKey}
              accessibilityLabel="New task"
              placeholder="New task"
              onDraftChange={draft.setText}
              onCommit={draft.commit}
              disabled={!isOnline}
              trailingAccessory={(focusInput) => (
                <DatePickerField
                  label="Optional due date"
                  value={draft.dueDate}
                  compact
                  onChange={draft.setDueDate}
                  onClose={focusInput}
                />
              )}
            />
            <NewTaskAssignee
              members={members}
              assigneeId={draft.assigneeId}
              assigneeName={draft.assigneeName}
              disabled={!isOnline}
              onChange={draft.setAssignee}
            />
          </>
        ) : null}
        <AddNewListEntryButton
          accessibilityLabel="Add new task"
          disabled={!isOnline || isBusy}
          onPress={() => { void draft.addNew(); }}
        />
      </ListGroup>
    </PageContainer>
  );
}
