-- Historical rows remain ownerless and inaccessible to application roles.
alter table public.checks add column owner_id uuid;
alter table public.checks alter column owner_id set default auth.uid();
create index checks_by_owner on public.checks(owner_id, created_at desc);

-- Restrictive policies intersect the existing size and role policies.
create policy check_owner on public.checks as restrictive for all to public
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy source_owner on public.sources as restrictive for all to public
  using (exists (select 1 from public.checks c where c.id = check_id and c.owner_id = auth.uid()));
create policy claim_owner on public.claims as restrictive for all to public
  using (exists (select 1 from public.checks c where c.id = check_id and c.owner_id = auth.uid()));
