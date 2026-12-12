-- =====================================================================
-- FlowStock · Suscripción revisada también en la base de datos (OPCIONAL)
-- NO APLICADA. Hoy el bloqueo por suscripción vencida es solo de pantalla:
-- un negocio vencido puede seguir escribiendo datos llamando a la API
-- directamente. Con esto, si la prueba o el plan vencieron (y el negocio
-- no está exento), has_perm devuelve falso y se bloquean ventas,
-- productos, gastos, etc. Leer sus datos y mandar un comprobante de pago
-- siguen funcionando.
-- Al 12 dic 2026 el único negocio con ventas (exento) no se ve afectado.
-- =====================================================================

create or replace function public.business_is_active(p_business uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from businesses b
                  where b.id = p_business and coalesce(b.is_subscription_exempt, false))
      or exists (select 1 from subscriptions s
                  where s.business_id = p_business
                    and ((s.plan <> 'trial' and s.current_period_end > now())
                         or s.trial_ends_at > now()));
$$;

revoke execute on function public.business_is_active(uuid) from public, anon;
grant execute on function public.business_is_active(uuid) to authenticated;

create or replace function public.has_perm(p_business uuid, p_perm text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.business_is_active(p_business)
     and (
       exists (select 1 from businesses b where b.id = p_business and b.owner_id = auth.uid())
       or exists (
         select 1 from profiles p
          where p.business_id = p_business
            and p.user_id = auth.uid()
            and p.active = true
            and case
                  when p.role = 'owner' then true
                  when p.permissions is not null then coalesce((p.permissions -> p_perm) = 'true'::jsonb, false)
                  when p.role = 'manager' then true
                  else p_perm = 'pos'
                end
       )
     );
$$;
