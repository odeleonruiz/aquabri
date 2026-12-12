begin;
create or replace function public.aq_historial_abonos_proveedor(p_token text, p_uid bigint, p_proveedor text, p_offset integer default 0)
returns table(fecha date, monto numeric, origen text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_token is null or length(p_token)<12 or p_uid is null or not exists (
    select 1 from public.sesiones s join public.usuarios u on u.id=s.usuario_id
    where s.token=p_token and s.usuario_id=p_uid and s.expira_en>now() and u.rol='jefe'
  ) then raise exception 'Solo el jefe puede consultar los abonos de proveedores' using errcode='42501'; end if;
  if p_proveedor is null or length(btrim(p_proveedor)) not between 2 and 200 or p_offset is null or p_offset<0 or p_offset>100000 then
    raise exception 'Proveedor o página inválida' using errcode='22023';
  end if;
  return query select p.fecha,p.monto,p.origen from public.aq_pagos_proveedores p
  where lower(btrim(p.proveedor))=lower(btrim(p_proveedor))
  order by p.fecha desc,p.creado_en desc,p.nonce desc offset p_offset limit 51;
end; $$;
revoke all on function public.aq_historial_abonos_proveedor(text,bigint,text,integer) from public, anon, authenticated;
grant execute on function public.aq_historial_abonos_proveedor(text,bigint,text,integer) to anon, authenticated;
do $$begin
  perform public.aq_historial_abonos_proveedor(null,null,'Aqua Pura',0);
  raise exception 'Control de acceso no aplicado';
exception when insufficient_privilege then null;
end;$$;
commit;
