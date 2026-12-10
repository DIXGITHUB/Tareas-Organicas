-- =========================================================
-- Completar hábitos y tareas diarias
--
-- Una sola función hace todo en una transacción:
--   marca la tarea como hecha hoy (hora de Chile), suma XP y coins
--   según la dificultad, sube la salud 10 (máx. 100), recalcula la
--   etapa con los umbrales de XP y actualiza la racha.
--
-- "Hecha hoy" = ultima_completada es la fecha de hoy en America/Santiago.
-- Por eso se reinician solas cada día, sin tareas programadas.
-- =========================================================

create or replace function public.completar_tarea(p_tarea_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_hoy      date := (now() at time zone 'America/Santiago')::date;
  -- XP acumulada para llegar a cada etapa (1 a 10).
  v_umbrales int[] := array[0, 30, 80, 160, 280, 450, 700, 1050, 1500, 2100];
  v_tarea    public.tareas%rowtype;
  v_perfil   public.profiles%rowtype;
  v_xp       int;
  v_coins    int;
  v_etapa    smallint;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión';
  end if;

  select * into v_tarea
  from public.tareas t
  where t.id = p_tarea_id and t.user_id = v_uid
  for update;

  if not found then
    raise exception 'Tarea no encontrada';
  end if;

  if v_tarea.ultima_completada = v_hoy then
    raise exception 'Ya la completaste hoy';
  end if;

  v_xp := case v_tarea.dificultad
    when 'mega_facil'  then 5
    when 'facil'       then 10
    when 'normal'      then 20
    when 'dificil'     then 35
    when 'muy_dificil' then 50
  end;
  v_coins := case v_tarea.dificultad
    when 'mega_facil'  then 1
    when 'facil'       then 2
    when 'normal'      then 4
    when 'dificil'     then 7
    when 'muy_dificil' then 10
  end;

  update public.tareas t
  set completada_hoy = true,
      ultima_completada = v_hoy
  where t.id = p_tarea_id;

  select * into v_perfil
  from public.profiles p
  where p.id = v_uid
  for update;

  select count(*)::smallint into v_etapa
  from unnest(v_umbrales) as u(xp)
  where u.xp <= v_perfil.xp_total + v_xp;

  update public.profiles p
  set xp_total   = p.xp_total + v_xp,
      coins      = p.coins + v_coins,
      salud      = least(100, p.salud + 10),
      etapa      = greatest(p.etapa, v_etapa),
      racha_dias = case
                     when p.ultima_actividad = v_hoy     then greatest(p.racha_dias, 1)
                     when p.ultima_actividad = v_hoy - 1 then p.racha_dias + 1
                     else 1
                   end,
      ultima_actividad = v_hoy
  where p.id = v_uid
  returning * into v_perfil;

  return jsonb_build_object(
    'xp_ganada',        v_xp,
    'coins_ganadas',    v_coins,
    'hoy',              v_hoy,
    'xp_total',         v_perfil.xp_total,
    'etapa',            v_perfil.etapa,
    'salud',            v_perfil.salud,
    'coins',            v_perfil.coins,
    'racha_dias',       v_perfil.racha_dias,
    'ultima_actividad', v_perfil.ultima_actividad
  );
end;
$$;

revoke execute on function public.completar_tarea(uuid) from public, anon;
grant execute on function public.completar_tarea(uuid) to authenticated;

-- Ajusta la etapa de los perfiles existentes a los nuevos umbrales.
update public.profiles p
set etapa = (
  select count(*)
  from unnest(array[0, 30, 80, 160, 280, 450, 700, 1050, 1500, 2100]) as u(xp)
  where u.xp <= p.xp_total
);

create index if not exists tareas_user_creada_idx on public.tareas (user_id, creada_en);
