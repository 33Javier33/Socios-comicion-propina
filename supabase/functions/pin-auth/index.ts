import { createClient } from 'jsr:@supabase/supabase-js@2'

// PIN de diario.propi, verificados del lado SERVIDOR.
// - El PIN nunca llega al navegador: se guarda cifrado (bcrypt) en diario_pins,
//   tabla cerrada al rol anon.
// - Toda la lógica vive en funciones SQL (seg_diario_*) con límite de intentos:
//   5 errores seguidos bloquean ese socio 15 minutos.
// - La administración (socios-comicion) ya no usa una clave escrita en el
//   código: exige la clave de recuperación de la comisión, que se guarda
//   cifrada en config_seguridad.
// No hay ningún secreto en este archivo.

const supa = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...CORS } })

async function rpc(fn: string, args: Record<string, unknown>) {
  const { data, error } = await supa.rpc(fn, args)
  if (error) return { ok: false, reason: error.message }
  return data
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    const b = await req.json().catch(() => ({} as any))
    const action = String(b.action || '')
    const socioId = String(b.socioId || '')

    if (action === 'diarioStatus') return json(await rpc('seg_diario_estado', { p_socio: socioId }))
    if (action === 'diarioVerify') {
      return json(await rpc('seg_diario_verificar', { p_socio: socioId, p_pin: String(b.pin || '') }))
    }
    if (action === 'diarioSet') {
      return json(await rpc('seg_diario_guardar', {
        p_socio: socioId, p_nombre: b.nombre || '', p_area: b.area || '',
        p_pin: String(b.pin || ''), p_actual: String(b.currentPin || ''),
      }))
    }

    // ── Administración (socios-comicion): clave de recuperación ──
    const accion = ({ diarioAdminList: 'list', diarioAdminSet: 'set', diarioAdminDelete: 'delete' } as Record<string, string>)[action]
    if (accion) {
      const r = await rpc('seg_diario_admin', {
        p_clave_recup: String(b.claveRecup || ''), p_accion: accion, p_socio: socioId,
        p_nombre: b.nombre || '', p_area: b.area || '', p_pin: String(b.pin || ''),
      })
      return json(r, r && r.reason === 'unauthorized' ? 401 : 200)
    }

    return json({ ok: false, reason: 'unknown-action' }, 400)
  } catch (e) {
    return json({ ok: false, reason: String(e) }, 500)
  }
})
