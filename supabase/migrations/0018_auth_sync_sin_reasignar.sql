-- PerData: Evita que el alta o actualización en auth.users reasigne perfiles existentes o pise nombres sin confirmar.
-- Qué cambia:
--   1) handle_new_auth_user() usa ON CONFLICT DO NOTHING (cubre id y correo) para nunca cambiar el id de un perfil previo.
--   2) handle_update_auth_user() filtra solo por id = new.id::text y solo actualiza name si email_confirmed_at is not null.
--   3) La regla del dueño compara el hash SHA-256 de lower(new.email) sin incluir ningún correo en el archivo.
-- No ejecutar automáticamente; aplicar en el SQL Editor.
--
-- ROLLBACK:
--   Para revertir, basta volver a ejecutar las secciones 1 y 3 de supabase/migrations/0004_supabase_auth_sync.sql
--   (solo reemplaza las funciones; los triggers de 0004 siguen apuntando a ellas).

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_plan text := 'free';
  v_name text;
begin
  if encode(sha256(convert_to(lower(new.email), 'UTF8')), 'hex') = 'ccf3b3f632ab9cff2f6a1a05316165ad9c5771f2dd55692459f85a2694c681c1' then
    v_plan := 'pro';
  elsif (new.raw_app_meta_data->>'plan') is not null then
    v_plan := new.raw_app_meta_data->>'plan';
  end if;

  v_name := coalesce(new.raw_user_meta_data->>'name', split_part(new.email, chr(64), 1));

  insert into public.users (id, email, name, role, plan, created_at, updated_at)
  values (
    new.id::text,
    lower(new.email),
    v_name,
    'user',
    v_plan,
    coalesce(new.created_at, now()),
    now()
  )
  on conflict do nothing;

  return new;
end;
$$;

create or replace function public.handle_update_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.users
  set
    email = lower(new.email),
    name = case
      when new.email_confirmed_at is not null then coalesce(new.raw_user_meta_data->>'name', public.users.name)
      else public.users.name
    end,
    plan = case
      when encode(sha256(convert_to(lower(new.email), 'UTF8')), 'hex') = 'ccf3b3f632ab9cff2f6a1a05316165ad9c5771f2dd55692459f85a2694c681c1' then 'pro'
      when (new.raw_app_meta_data->>'plan') is not null then new.raw_app_meta_data->>'plan'
      else public.users.plan
    end,
    updated_at = now()
  where id = new.id::text;

  return new;
end;
$$;
