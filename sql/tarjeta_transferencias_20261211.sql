begin;
create table public.aq_tarjeta_transferencias (
  id integer primary key check (id = 1),
  banco text not null check (char_length(banco) between 1 and 36),
  titular text not null check (char_length(titular) between 1 and 48),
  numero text not null check (numero ~ '^[0-9]{6,18}$'),
  tipo text not null check (char_length(tipo) between 1 and 30),
  moneda text not null check (char_length(moneda) between 1 and 24)
);
alter table public.aq_tarjeta_transferencias enable row level security;
revoke all on public.aq_tarjeta_transferencias from public, anon, authenticated;
-- The internal UI uses Aquabri's existing server-validated session, not a Supabase JWT.
grant select on public.aq_tarjeta_transferencias to anon;
create policy aq_tarjeta_solo_sesion_interna on public.aq_tarjeta_transferencias
  for select to anon using ((select public.aq_sesion_perfil_seguro_v1()->>'id') is not null);
notify pgrst, 'reload schema';
commit;
