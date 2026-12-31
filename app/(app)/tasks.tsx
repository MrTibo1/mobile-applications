import { AddNewListEntryButton } from '../../src/components/common/AddNewListEntryButton';
import { ChoiceChips } from '../../src/components/common/ChoiceChips';
import { DatePickerField } from '../../src/components/common/DatePickerField';
import { FeedbackMessage } from '../../src/components/common/FeedbackMessage';
import { ListGroup } from '../../src/components/common/ListGroup';
import { MutedText } from '../../src/components/common/MutedText';
import { NewListEntryRow } from '../../src/components/common/NewListEntryRow';
import { PageContainer } from '../../src/components/common/PageContainer';
import { PageHeading } from '../../src/components/common/PageHeading';
import { PageLoadingState } from '../../src/components/common/PageLoadingState';
import { DeleteCompletedTasksButton } from '../../src/components/tasks/DeleteCompletedTasksButton';
import { HouseholdTaskCard } from '../../src/components/tasks/HouseholdTaskCard';
import { NewTaskDetails } from '../../src/components/tasks/NewTaskDetails';
import { TaskSummary } from '../../src/components/tasks/TaskSummary';
import { useTasksController } from '../../src/hooks/useTasksController';
import { useAuthStore } from '../../src/state/useAuthStore';
import { TASK_FILTERS } from '../../src/utils/taskFilters';

export default function TasksScreen() {
  const user = useAuthStore((state) => state.user);
  const {
    household,
    tasks,
    visibleTasks,
    filter,
    setFilter,
    members,
    draft,
    isOnline,
    isLoading,
    isBusy,
    isDeletingCompleted,
    pendingTaskIds,
    error,
    handleAddNew,
    handleEditTask,
    handleToggleTask,
    handleAssigneeChange,
    handleRepeatChange,
    handleDeleteTask,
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
      <PageHeading title="Tasks" />
      <TaskSummary tasks={tasks} currentUserId={user.id} />
      <ChoiceChips accessibilityLabel="Show tasks" options={TASK_FILTERS} value={filter} onChange={setFilter} />
      <FeedbackMessage message={error} />
      {filter === 'done' ? (
        <DeleteCompletedTasksButton
          completedTaskCount={visibleTasks.length}
          isDeleting={isDeletingCompleted}
          disabled={!isOnline}
          onDelete={() => { void handleDeleteCompletedTasks(); }}
        />
      ) : null}
      <ListGroup>
        {visibleTasks.length === 0 && !draft.isActive ? <MutedText>No tasks here.</MutedText> : null}
        {visibleTasks.map((task) => (
          <HouseholdTaskCard
            key={task.id}
            task={task}
            members={members}
            disabled={!isOnline || isDeletingCompleted || pendingTaskIds.has(task.id)}
            onToggle={() => { void handleToggleTask(task); }}
            onEdit={(message) => handleEditTask(task, message)}
            onDeadlineChange={(dueDate) => { void handleUpdateTaskDeadline(task, dueDate); }}
            onAssigneeChange={(assigneeId) => { void handleAssigneeChange(task, assigneeId); }}
            onRepeatChange={(interval) => { void handleRepeatChange(task, interval); }}
            onDelete={() => { void handleDeleteTask(task); }}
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
            <NewTaskDetails
              members={members}
              assigneeId={draft.assigneeId}
              assigneeName={draft.assigneeName}
              disabled={!isOnline}
              repeatInterval={draft.repeatInterval}
              onAssigneeChange={draft.setAssignee}
              onRepeatChange={draft.setRepeatInterval}
            />
          </>
        ) : null}
        <AddNewListEntryButton
          accessibilityLabel="Add new task"
          disabled={!isOnline || isBusy}
          onPress={() => { void handleAddNew(); }}
        />
      </ListGroup>
    </PageContainer>
  );
}
