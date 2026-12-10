-- La planta empieza sin nombre: así la app sabe que es la primera vez
-- y muestra "Ponle nombre a tu planta 🌱".

alter table public.profiles
  alter column nombre_planta drop not null,
  alter column nombre_planta drop default;

-- Perfiles que todavía tenían el nombre por defecto: aún no la han nombrado.
update public.profiles set nombre_planta = null where nombre_planta = 'Mi planta';

create or replace function public.crear_profile_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre_planta)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'nombre_planta'), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
