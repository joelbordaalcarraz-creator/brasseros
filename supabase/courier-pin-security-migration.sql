begin;

alter table public.courier_delivery_links
  add column if not exists pin_failed_attempts integer not null default 0,
  add column if not exists pin_locked_until timestamptz;

create or replace function public.reset_courier_delivery_pin_lockout()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.token_hash is distinct from old.token_hash then
    new.pin_failed_attempts := 0;
    new.pin_locked_until := null;
  end if;
  return new;
end;
$$;

revoke all on function public.reset_courier_delivery_pin_lockout() from public, anon, authenticated;

drop trigger if exists reset_courier_delivery_pin_lockout on public.courier_delivery_links;
create trigger reset_courier_delivery_pin_lockout
before update of token_hash on public.courier_delivery_links
for each row execute function public.reset_courier_delivery_pin_lockout();

drop function if exists public.courier_get_delivery_by_token(text);

create or replace function public.verify_courier_delivery_pin(
  p_token_hash text,
  p_pin_hash text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id bigint;
  v_locked_order_id bigint;
  v_pin_hash text;
  v_failed_attempts integer;
  v_locked_until timestamptz;
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  select links.order_id
  into v_order_id
  from public.courier_delivery_links as links
  where links.token_hash = p_token_hash;

  if not found then
    return false;
  end if;

  select orders.id
  into v_locked_order_id
  from public.orders as orders
  where orders.id = v_order_id
  for update;

  if not found then
    return false;
  end if;

  select links.pin_hash, links.pin_failed_attempts, links.pin_locked_until
  into v_pin_hash, v_failed_attempts, v_locked_until
  from public.courier_delivery_links as links
  where links.order_id = v_locked_order_id
    and links.token_hash = p_token_hash
  for update;

  if not found or (v_locked_until is not null and v_locked_until > now()) then
    return false;
  end if;

  if p_pin_hash is null
    or p_pin_hash !~ '^[0-9a-f]{64}$'
    or v_pin_hash is distinct from p_pin_hash
  then
    update public.courier_delivery_links
    set pin_failed_attempts = case when v_failed_attempts >= 4 then 0 else v_failed_attempts + 1 end,
        pin_locked_until = case
          when v_failed_attempts >= 4 then now() + interval '15 minutes'
          else null
        end
    where order_id = v_order_id;
    return false;
  end if;

  update public.courier_delivery_links
  set pin_failed_attempts = 0,
      pin_locked_until = null
  where order_id = v_order_id;

  return true;
end;
$$;

revoke all on function public.verify_courier_delivery_pin(text, text)
  from public, anon, authenticated;

drop function if exists public.courier_get_delivery_manifest_by_token(text);
create or replace function public.courier_get_delivery_manifest_by_token(
  p_token_hash text,
  p_pin_hash text
)
returns table (
  order_code text,
  status public.order_status,
  delivery_address text,
  delivery_reference text,
  customer_name text,
  items jsonb,
  total numeric,
  payment public.payment_method,
  delivery_latitude double precision,
  delivery_longitude double precision
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.verify_courier_delivery_pin(p_token_hash, p_pin_hash) then
    return;
  end if;

  return query
  select
    links.order_code,
    orders.status,
    details.delivery_address,
    details.delivery_reference,
    orders.customer_name,
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'product_name', order_items.product_name,
            'quantity', order_items.quantity
          )
          order by order_items.id
        )
        from public.order_items
        where order_items.order_id = orders.id
      ),
      '[]'::jsonb
    ),
    orders.total,
    orders.payment,
    details.delivery_latitude,
    details.delivery_longitude
  from public.courier_delivery_links as links
  join public.orders as orders on orders.id = links.order_id
  join public.order_delivery_details as details on details.order_id = orders.id
  where links.token_hash = p_token_hash
    and orders.status in ('riderRequested', 'onTheWay');
  return;
end;
$$;

revoke all on function public.courier_get_delivery_manifest_by_token(text, text) from public;
grant execute on function public.courier_get_delivery_manifest_by_token(text, text)
  to anon, authenticated;

create or replace function public.courier_update_delivery_status(
  p_token_hash text,
  p_pin_hash text,
  p_status public.order_status
)
returns public.order_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id bigint;
  v_current_status public.order_status;
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'El enlace privado no es válido o ya fue cerrado.';
  end if;

  if not public.verify_courier_delivery_pin(p_token_hash, p_pin_hash) then
    return null;
  end if;

  select orders.id, orders.status
  into v_order_id, v_current_status
  from public.courier_delivery_links as links
  join public.orders as orders on orders.id = links.order_id
  where links.token_hash = p_token_hash
  for update of orders;

  if not found then
    raise exception 'El enlace privado no es válido o el pedido ya finalizó.';
  end if;

  if not (
    (v_current_status = 'riderRequested' and p_status = 'onTheWay')
    or (v_current_status = 'onTheWay' and p_status = 'delivered')
  ) then
    raise exception 'Este paso ya fue realizado o no corresponde al estado actual.';
  end if;

  update public.orders
  set status = p_status
  where id = v_order_id;

  if p_status = 'delivered' then
    delete from public.delivery_locations
    where order_id = v_order_id;
    delete from public.courier_delivery_links
    where order_id = v_order_id;
  end if;

  return p_status;
end;
$$;

revoke all on function public.courier_update_delivery_status(text, text, public.order_status) from public;
grant execute on function public.courier_update_delivery_status(text, text, public.order_status)
  to anon, authenticated;

commit;
