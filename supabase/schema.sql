-- Invitación digital: almacenamiento compartido para la configuración (v1)
-- Ejecutar en el SQL Editor de Supabase antes de configurar las variables de entorno.

create table if not exists public.invitations (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.invitations enable row level security;

-- La invitación es pública: cualquiera puede leer el documento.
drop policy if exists "invitations_public_read" on public.invitations;
create policy "invitations_public_read"
  on public.invitations
  for select
  using (true);

-- Limitación v1 (sin cuentas): la fila única 'default' se puede crear/actualizar
-- con la anon key desde /config. Migrar a escrituras autenticadas en la etapa multi-usuario.
drop policy if exists "invitations_default_write" on public.invitations;
create policy "invitations_default_write"
  on public.invitations
  for insert
  with check (id = 'default');

drop policy if exists "invitations_default_update" on public.invitations;
create policy "invitations_default_update"
  on public.invitations
  for update
  using (id = 'default')
  with check (id = 'default');
