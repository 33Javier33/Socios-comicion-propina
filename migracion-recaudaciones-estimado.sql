-- ════════════════════════════════════════════════════════════════════
-- Recaudaciones: marca de «monto estimado» (no exacto)
-- Proyecto: REC  (lpulmjzboogixbdxxayo) — el de recaudaciones/divisores.
--
-- ANTES DE CORRERLO: hacer un respaldo (Database → Backups, o exportar la
-- tabla recaudaciones).
--
-- Qué hace: agrega UNA columna nueva. No borra ni cambia ningún dato:
-- todas las recaudaciones existentes quedan como «exactas» (false).
-- Se puede correr más de una vez sin problema (if not exists).
-- ════════════════════════════════════════════════════════════════════
alter table public.recaudaciones
  add column if not exists estimado boolean not null default false;

-- Que la API vea la columna nueva de inmediato.
notify pgrst, 'reload schema';
