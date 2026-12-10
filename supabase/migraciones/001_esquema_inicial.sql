-- =========================================================
-- Tareas Orgánicas 🌱 — esquema inicial
-- =========================================================

-- ---------- PROFILES ----------
create table if not exists public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  nombre_planta    text        not null default 'Mi planta'
                     check (char_length(nombre_planta) between 1 and 40),
  xp_total         integer     not null default 0   check (xp_total >= 0),
  etapa            smallint    not null default 1   check (etapa between 1 and 10),
  salud            smallint    not null default 100 check (salud between 0 and 100),
  coins            integer     not null default 0   check (coins >= 0),
  racha_dias       integer     not null default 0   check (racha_dias >= 0),
  ultima_actividad date,
  creado_en        timestamptz not null default now()
);

-- ---------- TAREAS ----------
create table if not exists public.tareas (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid()
                      references auth.users (id) on delete cascade,
  titulo            text not null check (char_length(titulo) between 1 and 200),
  tipo              text not null default 'tarea'
                      check (tipo in ('habito', 'tarea', 'meta')),
  dificultad        text not null default 'normal'
                      check (dificultad in ('mega_facil', 'facil', 'normal', 'dificil', 'muy_dificil')),
  completada_hoy    boolean not null default false,
  ultima_completada date,
  creada_en         timestamptz not null default now()
);

create index if not exists tareas_user_id_idx on public.tareas (user_id);

-- ---------- PERMISOS PARA LA API ----------
grant select, update                 on public.profiles to authenticated;
grant select, insert, update, delete on public.tareas   to authenticated;

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.tareas   enable row level security;

drop policy if exists "profiles: ver el propio"    on public.profiles;
drop policy if exists "profiles: editar el propio" on public.profiles;

create policy "profiles: ver el propio" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: editar el propio" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "tareas: ver las propias"    on public.tareas;
drop policy if exists "tareas: crear las propias"  on public.tareas;
drop policy if exists "tareas: editar las propias" on public.tareas;
drop policy if exists "tareas: borrar las propias" on public.tareas;

create policy "tareas: ver las propias" on public.tareas
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "tareas: crear las propias" on public.tareas
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "tareas: editar las propias" on public.tareas
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "tareas: borrar las propias" on public.tareas
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- TRIGGER: crear el profile al registrarse ----------
create or replace function public.crear_profile_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre_planta)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre_planta'), ''), 'Mi planta')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists al_registrarse_crear_profile on auth.users;
create trigger al_registrarse_crear_profile
  after insert on auth.users
  for each row execute function public.crear_profile_nuevo_usuario();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;
