-- =========================================================
-- Salud y racha
--
-- - Por cada día (hora de Chile) sin completar nada, la salud baja 25.
-- - Si la salud llega a 0, la planta retrocede una etapa: vuelve al
--   inicio de la etapa anterior (su XP baja a ese umbral) y la salud
--   queda en 50 para darle otra oportunidad. En la etapa 1 se queda en 0.
-- - Un día sin actividad corta la racha.
-- - Bonus de racha: +10% de XP por cada 7 días seguidos.
--
-- Los días se revisan al abrir la app (revisar_salud) y antes de
-- completar una tarea, así no hace falta ninguna tarea programada.
-- =========================================================

alter table public.profiles
  add column if not exists ultimo_chequeo date;

-- Nadie recibe castigo retroactivo: se empieza a contar desde hoy.
update public.profiles
set ultimo_chequeo = (now() at time zone 'America/Santiago')::date - 1
where ultimo_chequeo is null;

alter table public.profiles
  alter column ultimo_chequeo set default ((now() at time zone 'America/Santiago')::date - 1),
  alter column ultimo_chequeo set not null;

-- ---------- Revisión de días sin actividad (uso interno) ----------
create or replace function public.aplicar_dias_sin_actividad(p_uid uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ayer       date := (now() at time zone 'America/Santiago')::date - 1;
  v_umbrales   int[] := array[0, 30, 80, 160, 280, 450, 700, 1050, 1500, 2100];
  v_perfil     public.profiles%rowtype;
  v_dias       int;
  v_salud      int;
  v_etapa      int;
  v_xp         int;
  v_retrocesos int := 0;
  v_perdida    int := 0;
begin
  select * into v_perfil
  from public.profiles p
  where p.id = p_uid
  for update;

  if not found or v_perfil.ultimo_chequeo >= v_ayer then
    return jsonb_build_object('dias_perdidos', 0, 'salud_perdida', 0, 'retrocesos', 0);
  end if;

  -- Días entre el último chequeo y ayer, menos el día en que hubo actividad.
  v_dias := v_ayer - v_perfil.ultimo_chequeo;
  if v_perfil.ultima_actividad > v_perfil.ultimo_chequeo
     and v_perfil.ultima_actividad <= v_ayer then
    v_dias := v_dias - 1;
  end if;

  v_salud := v_perfil.salud;
  v_etapa := v_perfil.etapa;
  v_xp    := v_perfil.xp_total;

  for i in 1 .. v_dias loop
    exit when v_salud = 0 and v_etapa = 1;
    v_perdida := v_perdida + least(25, v_salud);
    v_salud := greatest(0, v_salud - 25);
    if v_salud = 0 and v_etapa > 1 then
      v_etapa := v_etapa - 1;
      v_xp := least(v_xp, v_umbrales[v_etapa]);
      v_salud := 50;
      v_retrocesos := v_retrocesos + 1;
    end if;
  end loop;

  update public.profiles p
  set salud          = v_salud,
      etapa          = v_etapa,
      xp_total       = v_xp,
      racha_dias     = case when v_dias > 0 then 0 else p.racha_dias end,
      ultimo_chequeo = v_ayer
  where p.id = p_uid;

  return jsonb_build_object(
    'dias_perdidos', v_dias,
    'salud_perdida', v_perdida,
    'retrocesos',    v_retrocesos
  );
end;
$$;

-- Solo la usan las otras funciones; nadie puede llamarla directo.
revoke execute on function public.aplicar_dias_sin_actividad(uuid) from public, anon, authenticated;

-- ---------- revisar_salud: se llama al abrir la app ----------
create or replace function public.revisar_salud()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión';
  end if;
  return public.aplicar_dias_sin_actividad(auth.uid());
end;
$$;

revoke execute on function public.revisar_salud() from public, anon;
grant execute on function public.revisar_salud() to authenticated;

-- ---------- completar_tarea con bonus de racha ----------
create or replace function public.completar_tarea(p_tarea_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_hoy       date := (now() at time zone 'America/Santiago')::date;
  v_umbrales  int[] := array[0, 30, 80, 160, 280, 450, 700, 1050, 1500, 2100];
  v_tarea     public.tareas%rowtype;
  v_perfil    public.profiles%rowtype;
  v_revision  jsonb;
  v_mult      int;
  v_xp_base   int;
  v_xp        int;
  v_coins     int;
  v_racha     int;
  v_bonus     int;
  v_etapa     smallint;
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

  if v_tarea.tipo = 'meta' then
    if v_tarea.ultima_completada is not null then
      raise exception 'Ya cumpliste esta meta';
    end if;
    v_mult := 3;
  else
    if v_tarea.ultima_completada = v_hoy then
      raise exception 'Ya la completaste hoy';
    end if;
    v_mult := 1;
  end if;

  -- Primero se cobran los días sin actividad que falten por revisar.
  v_revision := public.aplicar_dias_sin_actividad(v_uid);

  select * into v_perfil
  from public.profiles p
  where p.id = v_uid
  for update;

  v_racha := case
               when v_perfil.ultima_actividad = v_hoy     then greatest(v_perfil.racha_dias, 1)
               when v_perfil.ultima_actividad = v_hoy - 1 then v_perfil.racha_dias + 1
               else 1
             end;
  v_bonus := (v_racha / 7) * 10;  -- +10% por cada 7 días de racha

  v_xp_base := v_mult * case v_tarea.dificultad
    when 'mega_facil'  then 5
    when 'facil'       then 10
    when 'normal'      then 20
    when 'dificil'     then 35
    when 'muy_dificil' then 50
  end;
  v_xp := round(v_xp_base * (100 + v_bonus) / 100.0);
  v_coins := v_mult * case v_tarea.dificultad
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

  select count(*)::smallint into v_etapa
  from unnest(v_umbrales) as u(xp)
  where u.xp <= v_perfil.xp_total + v_xp;

  update public.profiles p
  set xp_total         = p.xp_total + v_xp,
      coins            = p.coins + v_coins,
      salud            = least(100, p.salud + 10),
      etapa            = greatest(p.etapa, v_etapa),
      racha_dias       = v_racha,
      ultima_actividad = v_hoy
  where p.id = v_uid
  returning * into v_perfil;

  return jsonb_build_object(
    'tipo',             v_tarea.tipo,
    'xp_ganada',        v_xp,
    'bonus_pct',        v_bonus,
    'coins_ganadas',    v_coins,
    'hoy',              v_hoy,
    'revision',         v_revision,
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
