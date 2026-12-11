-- =========================================================
-- Tienda: macetas, cosméticos y compañeros
--
-- articulos   catálogo (lo ve todo usuario conectado)
-- inventario  lo que compró cada usuario (cada quien ve lo suyo)
-- profiles    qué tiene equipado (una maceta, un cosmético, un compañero)
--
-- Comprar y equipar se hace solo con funciones, que revisan precio,
-- coins y que el artículo sea tuyo.
-- =========================================================

-- ---------- Catálogo ----------
create table if not exists public.articulos (
  id        text primary key,
  categoria text not null check (categoria in ('maceta', 'cosmetico', 'companero')),
  nombre    text not null,
  precio    integer not null check (precio >= 0),
  orden     smallint not null default 0
);

insert into public.articulos (id, categoria, nombre, precio, orden) values
  ('maceta_barro',    'maceta',    'Maceta de barro',    0,   1),
  ('maceta_ceramica', 'maceta',    'Maceta de cerámica', 40,  2),
  ('maceta_dorada',   'maceta',    'Maceta dorada',      150, 3),
  ('sombrero',        'cosmetico', 'Sombrero',           25,  1),
  ('lentes',          'cosmetico', 'Lentes de sol',      35,  2),
  ('corona',          'cosmetico', 'Corona',             120, 3),
  ('abeja',           'companero', 'Abeja',              30,  1),
  ('mariposa',        'companero', 'Mariposa',           50,  2),
  ('gato',            'companero', 'Gato',               100, 3)
on conflict (id) do update
  set categoria = excluded.categoria,
      nombre    = excluded.nombre,
      precio    = excluded.precio,
      orden     = excluded.orden;

alter table public.articulos enable row level security;
grant select on public.articulos to authenticated;

drop policy if exists "articulos: todos los ven" on public.articulos;
create policy "articulos: todos los ven" on public.articulos
  for select to authenticated
  using (true);

-- ---------- Inventario ----------
create table if not exists public.inventario (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  articulo_id text not null references public.articulos (id),
  comprado_en timestamptz not null default now(),
  primary key (user_id, articulo_id)
);

alter table public.inventario enable row level security;
grant select on public.inventario to authenticated;

drop policy if exists "inventario: ver el propio" on public.inventario;
create policy "inventario: ver el propio" on public.inventario
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Lo equipado ----------
alter table public.profiles
  add column if not exists maceta_equipada    text not null default 'maceta_barro'
                                               references public.articulos (id),
  add column if not exists cosmetico_equipado text references public.articulos (id),
  add column if not exists companero_equipado text references public.articulos (id);

-- ---------- comprar_articulo ----------
-- Descuenta las coins, lo guarda en el inventario y lo deja equipado.
create or replace function public.comprar_articulo(p_articulo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_articulo public.articulos%rowtype;
  v_perfil   public.profiles%rowtype;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión';
  end if;

  select * into v_articulo from public.articulos a where a.id = p_articulo;
  if not found then
    raise exception 'Ese artículo no existe';
  end if;

  if v_articulo.precio = 0 or exists (
    select 1 from public.inventario i
    where i.user_id = v_uid and i.articulo_id = p_articulo
  ) then
    raise exception 'Ya lo tienes';
  end if;

  select * into v_perfil from public.profiles p where p.id = v_uid for update;

  if v_perfil.coins < v_articulo.precio then
    raise exception 'No te alcanzan las coins';
  end if;

  insert into public.inventario (user_id, articulo_id) values (v_uid, p_articulo);

  update public.profiles p
  set coins              = p.coins - v_articulo.precio,
      maceta_equipada    = case when v_articulo.categoria = 'maceta'    then p_articulo else p.maceta_equipada end,
      cosmetico_equipado = case when v_articulo.categoria = 'cosmetico' then p_articulo else p.cosmetico_equipado end,
      companero_equipado = case when v_articulo.categoria = 'companero' then p_articulo else p.companero_equipado end
  where p.id = v_uid
  returning * into v_perfil;

  return jsonb_build_object(
    'coins',              v_perfil.coins,
    'maceta_equipada',    v_perfil.maceta_equipada,
    'cosmetico_equipado', v_perfil.cosmetico_equipado,
    'companero_equipado', v_perfil.companero_equipado
  );
end;
$$;

-- ---------- equipar_articulo ----------
-- p_articulo null = quitar el cosmético o el compañero
-- (la maceta vuelve a ser la de barro).
create or replace function public.equipar_articulo(p_categoria text, p_articulo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_articulo public.articulos%rowtype;
  v_perfil   public.profiles%rowtype;
  v_valor    text := p_articulo;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión';
  end if;
  if p_categoria not in ('maceta', 'cosmetico', 'companero') then
    raise exception 'Categoría inválida';
  end if;

  if v_valor is null and p_categoria = 'maceta' then
    v_valor := 'maceta_barro';
  end if;

  if v_valor is not null then
    select * into v_articulo from public.articulos a where a.id = v_valor;
    if not found or v_articulo.categoria <> p_categoria then
      raise exception 'Ese artículo no existe';
    end if;
    if v_articulo.precio > 0 and not exists (
      select 1 from public.inventario i
      where i.user_id = v_uid and i.articulo_id = v_valor
    ) then
      raise exception 'Primero tienes que comprarlo';
    end if;
  end if;

  update public.profiles p
  set maceta_equipada    = case when p_categoria = 'maceta'    then v_valor else p.maceta_equipada end,
      cosmetico_equipado = case when p_categoria = 'cosmetico' then v_valor else p.cosmetico_equipado end,
      companero_equipado = case when p_categoria = 'companero' then v_valor else p.companero_equipado end
  where p.id = v_uid
  returning * into v_perfil;

  return jsonb_build_object(
    'coins',              v_perfil.coins,
    'maceta_equipada',    v_perfil.maceta_equipada,
    'cosmetico_equipado', v_perfil.cosmetico_equipado,
    'companero_equipado', v_perfil.companero_equipado
  );
end;
$$;

revoke execute on function public.comprar_articulo(text)       from public, anon;
revoke execute on function public.equipar_articulo(text, text) from public, anon;
grant execute on function public.comprar_articulo(text)       to authenticated;
grant execute on function public.equipar_articulo(text, text) to authenticated;

-- ---------- Seguridad: nada de coins o XP "gratis" ----------
-- XP, coins, salud, etapa y lo equipado solo cambian a través de las
-- funciones de arriba. Desde la app, el usuario solo puede editar
-- directamente el nombre de su planta.
revoke update on public.profiles from authenticated;
grant update (nombre_planta) on public.profiles to authenticated;
