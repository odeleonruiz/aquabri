alter table public.deudas_proveedores add column if not exists oculto_en_resumen boolean not null default false;
comment on column public.deudas_proveedores.oculto_en_resumen is 'Oculta una deuda saldada del resumen por proveedor, sin alterar el historial contable. El frontend sigue mostrando cualquier deuda pendiente.';
