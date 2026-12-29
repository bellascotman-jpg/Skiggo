-- Tighten marketplace RLS predicates: avoid policy recursion and explicitly
-- qualify the outer participant row in the conversation participant policy.
drop policy if exists "task poster or applicant reads task" on public.marketplace_tasks;
create policy "task poster or public open task reads task"
on public.marketplace_tasks for select to authenticated
using (poster_id = auth.uid() or status = 'open');

drop policy if exists "participants read participant list" on public.conversation_participants;
create policy "participants read participant list"
on public.conversation_participants for select to authenticated
using (
  exists (
    select 1 from public.conversation_participants p
    where p.conversation_id = conversation_participants.conversation_id
      and p.user_id = auth.uid()
  )
);