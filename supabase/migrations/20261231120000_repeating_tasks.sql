-- Repeating tasks: a task can come back every day, week or month.
--
-- Completing a repeating task adds the next one. The app works out the next deadline, because a due
-- date ends at midnight in the member's own time zone, which the database does not know.
-- repeated_from links the next task to the one before it. Its unique index stops two members who
-- complete a task at the same moment from adding the next one twice.
--
-- Rollback:
--   drop function public.set_task_completed(bigint, boolean, timestamptz);
--   alter table public.tasks drop column repeated_from, drop column repeat_interval;

alter table public.tasks
  add column repeat_interval text,
  add column repeated_from bigint references public.tasks (id) on delete set null,
  add constraint tasks_repeat_interval_check check (repeat_interval in ('daily', 'weekly', 'monthly')),
  add constraint tasks_repeat_needs_deadline check (repeat_interval is null or deadline is not null);

create unique index tasks_repeated_from_key on public.tasks (repeated_from);

-- Runs with the member's own rights, so the household rules on tasks keep applying.
create function public.set_task_completed(
  p_task_id bigint,
  p_is_completed boolean,
  p_next_deadline timestamptz default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_task public.tasks;
begin
  update public.tasks
  set is_completed = p_is_completed, updated_by = (select auth.uid())
  where id = p_task_id
  returning * into v_task;
  if not found then
    raise exception 'This task no longer exists.';
  end if;

  if not p_is_completed then
    -- Undoing a completion takes back the next task, unless that one was completed too.
    delete from public.tasks where repeated_from = p_task_id and not is_completed;
  elsif v_task.repeat_interval is not null and p_next_deadline is not null then
    insert into public.tasks
      (household_id, message, deadline, assigned_to, repeat_interval, repeated_from, updated_by)
    values
      (v_task.household_id, v_task.message, p_next_deadline, v_task.assigned_to,
       v_task.repeat_interval, v_task.id, (select auth.uid()))
    on conflict (repeated_from) do nothing;
  end if;
end;
$$;

revoke execute on function public.set_task_completed(bigint, boolean, timestamptz) from public, anon;
grant execute on function public.set_task_completed(bigint, boolean, timestamptz) to authenticated;
