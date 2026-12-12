-- =====================================================================
-- FlowStock · Endurecimiento de seguridad (12 dic 2026)
-- NO APLICADA. Aplicar en Supabase justo DESPUÉS de publicar el código
-- de la rama security/endurecimiento-dic-2026 (el POS ya no suma puntos
-- desde el navegador; esto lo hace ahora la base de datos).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Puntos, saldo y total comprado de clientes: solo dueño o gerente
--    pueden cambiarlos a mano. Un vendedor puede crear y editar nombre,
--    teléfono y correo, pero no puntos ni saldos.
-- ---------------------------------------------------------------------
create or replace function public.protect_client_balances()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_priv boolean;
begin
  -- Los triggers internos (SECURITY DEFINER) corren como dueño de la BD y pasan.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  select exists (select 1 from businesses b where b.id = new.business_id and b.owner_id = auth.uid())
      or exists (select 1 from profiles p
                  where p.business_id = new.business_id
                    and p.user_id = auth.uid()
                    and p.active = true
                    and p.role in ('owner', 'manager'))
    into v_priv;

  if v_priv then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.loyalty_points := 0;
    new.credit_balance := 0;
    new.total_spent := 0;
  elsif new.loyalty_points is distinct from old.loyalty_points
     or new.credit_balance is distinct from old.credit_balance
     or new.total_spent is distinct from old.total_spent then
    raise exception 'Solo el dueño o un gerente pueden cambiar los puntos, el saldo o el total comprado de un cliente.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_protect_client_balances on public.clients;
create trigger trg_protect_client_balances
  before insert or update on public.clients
  for each row execute function public.protect_client_balances();

-- ---------------------------------------------------------------------
-- 2) Los puntos de una venta los calcula la base de datos, no el navegador.
-- ---------------------------------------------------------------------
create or replace function public.loyalty_compute_on_sale()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_enabled boolean;
  v_rate numeric;
  v_client_business uuid;
begin
  new.points_earned := 0;

  if new.client_id is null then
    return new;
  end if;

  select business_id into v_client_business from clients where id = new.client_id;
  if v_client_business is distinct from new.business_id then
    raise exception 'El cliente no pertenece a este negocio';
  end if;

  if new.status <> 'completada' then
    return new;
  end if;

  select coalesce(enable_loyalty_program, false), coalesce(loyalty_points_rate, 10)
    into v_enabled, v_rate
    from businesses where id = new.business_id;

  if v_enabled and v_rate > 0 and coalesce(new.total, 0) > 0 then
    new.points_earned := round(new.total * v_rate);
  end if;

  return new;
end;
$$;

create or replace function public.loyalty_apply_sale()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.client_id is not null and new.status = 'completada' then
    update clients
       set loyalty_points = coalesce(loyalty_points, 0) + coalesce(new.points_earned, 0),
           total_spent    = coalesce(total_spent, 0) + coalesce(new.total, 0)
     where id = new.client_id;
  end if;
  return null;
end;
$$;

-- Anular o borrar una venta resta lo que quede de sus puntos y su monto.
create or replace function public.loyalty_revert_sale()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.client_id is null or old.status <> 'completada' then
    return null;
  end if;

  if tg_op = 'DELETE' or (tg_op = 'UPDATE' and new.status = 'anulada') then
    update clients
       set loyalty_points = greatest(0, coalesce(loyalty_points, 0) - coalesce(old.points_earned, 0)),
           total_spent    = greatest(0, coalesce(total_spent, 0) - greatest(0, coalesce(old.total, 0) - coalesce(old.refunded_total, 0)))
     where id = old.client_id;
  end if;

  return null;
end;
$$;

-- Una devolución parcial resta la parte proporcional de puntos y monto.
create or replace function public.loyalty_on_return()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_sale record;
  v_points integer;
begin
  select id, client_id, total, points_earned, status into v_sale from sales where id = new.sale_id;
  if v_sale.client_id is null or v_sale.status <> 'completada' then
    return null;
  end if;

  v_points := 0;
  if coalesce(v_sale.total, 0) > 0 and coalesce(v_sale.points_earned, 0) > 0 then
    v_points := least(v_sale.points_earned,
                      round(v_sale.points_earned * coalesce(new.total_amount, 0) / v_sale.total)::integer);
  end if;

  update clients
     set loyalty_points = greatest(0, coalesce(loyalty_points, 0) - v_points),
         total_spent    = greatest(0, coalesce(total_spent, 0) - coalesce(new.total_amount, 0))
   where id = v_sale.client_id;

  update sales set points_earned = greatest(0, coalesce(points_earned, 0) - v_points) where id = v_sale.id;

  return null;
end;
$$;

revoke execute on function public.loyalty_compute_on_sale() from public, anon, authenticated;
revoke execute on function public.loyalty_apply_sale() from public, anon, authenticated;
revoke execute on function public.loyalty_revert_sale() from public, anon, authenticated;
revoke execute on function public.loyalty_on_return() from public, anon, authenticated;
revoke execute on function public.protect_client_balances() from public, anon, authenticated;

drop trigger if exists trg_loyalty_compute on public.sales;
create trigger trg_loyalty_compute
  before insert on public.sales
  for each row execute function public.loyalty_compute_on_sale();

drop trigger if exists trg_loyalty_apply on public.sales;
create trigger trg_loyalty_apply
  after insert on public.sales
  for each row execute function public.loyalty_apply_sale();

drop trigger if exists trg_loyalty_revert on public.sales;
create trigger trg_loyalty_revert
  after update of status or delete on public.sales
  for each row execute function public.loyalty_revert_sale();

drop trigger if exists trg_loyalty_on_return on public.sale_returns;
create trigger trg_loyalty_on_return
  after insert on public.sale_returns
  for each row execute function public.loyalty_on_return();

-- ---------------------------------------------------------------------
-- 3) Ventas: solo en una sucursal a la que el usuario tiene acceso.
-- ---------------------------------------------------------------------
drop policy if exists sales_insert on public.sales;
create policy sales_insert on public.sales
  for insert
  with check (
    business_id in (select get_user_business_ids(auth.uid()))
    and has_perm(business_id, 'pos')
    and (branch_id is null or branch_id in (select get_user_branch_ids(auth.uid())))
  );

-- ---------------------------------------------------------------------
-- 4) Comprobantes de pago: el archivo tiene que estar en la carpeta del
--    propio negocio y el plan tiene que ser uno de los que existen.
-- ---------------------------------------------------------------------
drop policy if exists paysub_insert_owner on public.payment_submissions;
create policy paysub_insert_owner on public.payment_submissions
  for insert
  with check (
    status = 'pending'
    and plan in ('monthly', 'annual')
    and business_id in (select b.id from businesses b where b.owner_id = auth.uid())
    and proof_url like (business_id::text || '/%')
    and position('..' in proof_url) = 0
  );

-- ---------------------------------------------------------------------
-- 5) Fotos de productos: nadie de afuera puede listar el bucket (los
--    enlaces públicos de cada foto siguen funcionando igual) y los
--    empleados desactivados ya no pueden subir ni borrar fotos.
-- ---------------------------------------------------------------------
drop policy if exists product_images_public_read on storage.objects;
drop policy if exists product_images_read_own on storage.objects;
create policy product_images_read_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (select bid::text from public.get_user_business_ids(auth.uid()))
  );

drop policy if exists product_images_insert on storage.objects;
create policy product_images_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (select bid::text from public.get_user_business_ids(auth.uid()))
  );

drop policy if exists product_images_update on storage.objects;
create policy product_images_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (select bid::text from public.get_user_business_ids(auth.uid()))
  )
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (select bid::text from public.get_user_business_ids(auth.uid()))
  );

drop policy if exists product_images_delete on storage.objects;
create policy product_images_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (select bid::text from public.get_user_business_ids(auth.uid()))
  );
