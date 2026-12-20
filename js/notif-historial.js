// ══════════════════════════════════════════════════════════════════════
// HISTORIAL DE NOTIFICACIONES
//
// La campana muestra lo NUEVO y, al cerrarla, lo da por visto: después ya
// no había dónde volver a mirarlo. Este historial lee las mismas fuentes
// directo de la base (no de lo «visto» en este teléfono), así que cualquier
// aviso se puede revisar con calma y verificar después:
//   · Recaudaciones ingresadas (REC · recaudaciones + divisores)
//   · Anticipos registrados por socios (solicitudes_egreso) y qué pasó
//   · Días Part-Time marcados (dias_pt_solicitados) y quién los revisó
//   · Mensajes de socios (mensajes_admin, remitente SOCIO)
//   · Actividad: conexiones y entradas a Recaudación (conexiones_log)
// ══════════════════════════════════════════════════════════════════════

let _nhItems = [];
let _nhTipo = 'todos';
let _nhRango = '7';           // 'hoy' | '7' | '30' | 'periodo' | 'custom'
let _nhCargando = false;

const _NH_TIPOS = {
    rec:      { et: 'Recaudación', icono: '📊', color: '#059669' },
    egreso:   { et: 'Anticipo',    icono: '💸', color: '#0284c7' },
    pt:       { et: 'Día PT',      icono: '🕒', color: '#d97706' },
    msg:      { et: 'Mensaje',     icono: '💬', color: '#7c3aed' },
    conexion: { et: 'Actividad',   icono: '🟢', color: '#10b981' },
};

function _nhEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function _nhPlata(v) { return '$' + Math.round(Number(v) || 0).toLocaleString('es-CL'); }
function _nhISO(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function _nhFechaCorta(f) { const p = String(f || '').substring(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(f || ''); }
function _nhHora(ts) {
    const d = new Date(ts); if (isNaN(d.getTime())) return '';
    try { return d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Santiago' }); }
    catch (e) { return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
}
function _nhDiaClave(ts) {
    const d = new Date(ts);
    try { return d.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' }); } catch (e) { return _nhISO(d); }
}

// Rango elegido → { desde, hasta } (ISO con hora, en hora de Chile aprox.)
function _nhRangoFechas() {
    const hoy = new Date();
    let d0, d1 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
    if (_nhRango === 'hoy') d0 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    else if (_nhRango === '30') d0 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 29);
    else if (_nhRango === 'periodo') d0 = hoy.getDate() >= 15 ? new Date(hoy.getFullYear(), hoy.getMonth(), 15) : new Date(hoy.getFullYear(), hoy.getMonth() - 1, 15);
    else if (_nhRango === 'custom') {
        const a = (document.getElementById('nh-desde') || {}).value, b = (document.getElementById('nh-hasta') || {}).value;
        d0 = a ? new Date(a + 'T00:00:00') : new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 6);
        if (b) { const x = new Date(b + 'T00:00:00'); d1 = new Date(x.getFullYear(), x.getMonth(), x.getDate() + 1); }
    }
    else d0 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 6);
    return { desde: d0.toISOString(), hasta: d1.toISOString() };
}

// Trae todas las filas (Supabase entrega hasta 1000 por consulta).
async function _nhTodo(q) {
    const out = [];
    for (let i = 0; ; i += 1000) {
        const { data, error } = await q().range(i, i + 999);
        if (error) throw error;
        out.push(...(data || []));
        if (!data || data.length < 1000) break;
    }
    return out;
}

async function notifHist_init() {
    _nhPintarControles();
    await notifHist_cargar();
}

async function notifHist_cargar() {
    const lista = document.getElementById('nh-lista');
    if (!lista || _nhCargando) return;
    _nhCargando = true;
    lista.innerHTML = '<div style="color:#94a3b8;text-align:center;padding:24px;font-size:0.9em;">Cargando…</div>';
    const { desde, hasta } = _nhRangoFechas();
    const items = [], fallas = [];
    const socios = (typeof cacheSocios !== 'undefined' ? cacheSocios : []);
    const nombreSocio = id => { const s = socios.find(x => String(x.id) === String(id)); return s ? (s.nombre + ' ' + s.apellido) : ''; };

    const tareas = [
        // Recaudaciones (con el divisor de su noche)
        (async () => {
            const recs = await _nhTodo(() => dbRec.from('recaudaciones').select('*').gte('created_at', desde).lt('created_at', hasta).order('created_at', { ascending: false }));
            const fechas = [...new Set(recs.map(r => String(r.fecha).substring(0, 10)))];
            const div = {};
            if (fechas.length) {
                const { data } = await dbRec.from('divisores').select('fecha, valor').in('fecha', fechas);
                (data || []).forEach(d => { div[String(d.fecha).substring(0, 10)] = Number(d.valor); });
            }
            recs.forEach(r => {
                const f = String(r.fecha).substring(0, 10);
                items.push({ tipo: 'rec', ts: r.created_at, titulo: 'Recaudación · noche ' + _nhFechaCorta(f),
                    quien: r.registrado_por_nombre || '',
                    filas: [['Tipo', r.tipo], ['Monto', (r.estimado ? '≈ ' : '') + _nhPlata(r.monto) + (r.estimado ? ' (estimado, no exacto)' : '')],
                            ['Divisor de la noche', div[f] != null ? String(div[f]) : 'sin divisor'],
                            ['Registró', r.registrado_por_nombre || '—'], ['En caja', r.arqueado ? 'sí' + (r.arqueado_por ? ' · ' + r.arqueado_por : '') : 'no']] });
            });
        })(),
        // Anticipos registrados por socios
        (async () => {
            const rows = await _nhTodo(() => dbSoc.from('solicitudes_egreso').select('*').gte('created_at', desde).lt('created_at', hasta).order('created_at', { ascending: false }));
            rows.forEach(e => {
                const est = e.estado === 'PROCESADO' ? '✅ Confirmado' : e.estado === 'RECHAZADO' ? '✖️ Rechazado' : e.estado === 'PENDIENTE' ? '⏳ Por confirmar' : (e.estado || '—');
                items.push({ tipo: 'egreso', ts: e.created_at, titulo: (e.socio_nombre || nombreSocio(e.socio_id) || 'Socio') + ' registró un anticipo',
                    quien: e.socio_nombre || '',
                    filas: [['Monto', _nhPlata(e.monto)], ['Detalle', e.nota || '—'], ['Estado', est],
                            ...(e.procesado_por ? [['Revisó', e.procesado_por + (e.procesado_at ? ' · ' + _nhFechaCorta(_nhDiaClave(e.procesado_at)) + ' ' + _nhHora(e.procesado_at) : '')]] : []),
                            ...(e.motivo_rechazo ? [['Motivo', e.motivo_rechazo]] : [])] });
            });
        })(),
        // Días Part-Time marcados
        (async () => {
            const rows = await _nhTodo(() => dbSoc.from('dias_pt_solicitados').select('*').gte('created_at', desde).lt('created_at', hasta).order('created_at', { ascending: false }));
            rows.forEach(d => {
                const est = d.estado === 'CONFIRMADO' ? '✅ Revisado' : d.estado === 'RECHAZADO' ? '✖️ Quitado' : d.estado === 'PENDIENTE' ? '⏳ Por revisar' : (d.estado || '—');
                items.push({ tipo: 'pt', ts: d.created_at, titulo: (d.socio_nombre || nombreSocio(d.socio_id) || 'Socio Part-Time') + ' marcó un día trabajado',
                    quien: d.socio_nombre || '',
                    filas: [['Día', _nhFechaCorta(d.fecha)], ['Estado', est],
                            ...(d.confirmado_por ? [['Revisó', d.confirmado_por]] : []), ...(d.motivo_rechazo ? [['Motivo', d.motivo_rechazo]] : [])] });
            });
        })(),
        // Mensajes de socios
        (async () => {
            const rows = await _nhTodo(() => dbSoc.from('mensajes_admin').select('socio_id, remitente, autor, mensaje, estado, created_at, foto_url')
                .eq('remitente', 'SOCIO').gte('created_at', desde).lt('created_at', hasta).order('created_at', { ascending: false }));
            rows.filter(m => m.estado !== 'DELETED').forEach(m => {
                items.push({ tipo: 'msg', ts: m.created_at, titulo: 'Mensaje de ' + (nombreSocio(m.socio_id) || m.autor || 'un socio'),
                    quien: nombreSocio(m.socio_id) || m.autor || '', socioId: m.socio_id,
                    filas: [['Mensaje', m.mensaje || (m.foto_url ? '(foto)' : '—')]] });
            });
        })(),
        // Actividad (conexiones)
        (async () => {
            const rows = await _nhTodo(() => dbSoc.from('conexiones_log').select('id, socio_id, nombre, evento, app, detalle, created_at')
                .gte('created_at', desde).lt('created_at', hasta).order('created_at', { ascending: false }));
            rows.forEach(c => {
                const que = c.evento === 'recaudacion' ? 'Entró a Recaudación del Día' : c.evento === 'desconectado' ? 'Cerró sesión' : 'Se conectó';
                items.push({ tipo: 'conexion', ts: c.created_at, titulo: (c.nombre || nombreSocio(c.socio_id) || 'Socio') + ' · ' + que,
                    quien: c.nombre || '', filas: [['App', c.app || '—'], ...(c.detalle ? [['Detalle', c.detalle]] : [])] });
            });
        })(),
    ];
    const res = await Promise.allSettled(tareas);
    const nombres = ['recaudaciones', 'anticipos', 'días PT', 'mensajes', 'actividad'];
    res.forEach((r, i) => { if (r.status === 'rejected') fallas.push(nombres[i]); });
    items.sort((a, b) => new Date(b.ts) - new Date(a.ts));
    _nhItems = items;
    _nhCargando = false;
    const av = document.getElementById('nh-fallas');
    if (av) av.innerHTML = fallas.length ? `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:8px 12px;font-size:0.8em;margin-bottom:10px;">⚠️ No se pudo leer: ${fallas.join(', ')}. Toca «Actualizar».</div>` : '';
    _nhPintarTipos();
    notifHist_pintar();
}

function _nhPintarControles() {
    const c = document.getElementById('nh-rangos');
    if (!c) return;
    const b = (k, txt) => `<button onclick="notifHist_rango('${k}')" style="background:${_nhRango === k ? '#1e3a5f' : '#fff'};color:${_nhRango === k ? '#fff' : '#334155'};border:1px solid ${_nhRango === k ? '#1e3a5f' : '#cbd5e1'};border-radius:18px;padding:6px 12px;font-size:0.8em;font-weight:700;cursor:pointer;">${txt}</button>`;
    c.innerHTML = b('hoy', 'Hoy') + b('7', '7 días') + b('30', '30 días') + b('periodo', 'Período actual') + b('custom', 'Elegir fechas');
    const cu = document.getElementById('nh-custom');
    if (cu) cu.style.display = _nhRango === 'custom' ? 'flex' : 'none';
}
function notifHist_rango(k) { _nhRango = k; _nhPintarControles(); if (k !== 'custom') notifHist_cargar(); }
function notifHist_tipo(k) { _nhTipo = k; _nhPintarTipos(); notifHist_pintar(); }

function _nhPintarTipos() {
    const c = document.getElementById('nh-tipos');
    if (!c) return;
    const cuenta = {}; _nhItems.forEach(i => { cuenta[i.tipo] = (cuenta[i.tipo] || 0) + 1; });
    const b = (k, txt, n, color) => `<button onclick="notifHist_tipo('${k}')" style="background:${_nhTipo === k ? color : '#fff'};color:${_nhTipo === k ? '#fff' : color};border:1.5px solid ${color};border-radius:18px;padding:5px 11px;font-size:0.78em;font-weight:800;cursor:pointer;">${txt} <span style="opacity:0.8">${n}</span></button>`;
    c.innerHTML = b('todos', 'Todos', _nhItems.length, '#1e3a5f')
        + Object.entries(_NH_TIPOS).map(([k, t]) => b(k, t.icono + ' ' + t.et, cuenta[k] || 0, t.color)).join('');
}

function notifHist_pintar() {
    const lista = document.getElementById('nh-lista');
    if (!lista) return;
    const q = String((document.getElementById('nh-buscar') || {}).value || '').toLowerCase().trim();
    let rows = _nhItems.filter(i => _nhTipo === 'todos' || i.tipo === _nhTipo);
    if (q) rows = rows.filter(i => (i.titulo + ' ' + i.quien + ' ' + i.filas.map(f => f.join(' ')).join(' ')).toLowerCase().includes(q));
    if (!rows.length) { lista.innerHTML = '<div style="color:#94a3b8;text-align:center;padding:30px;font-size:0.9em;">Sin notificaciones en este rango.</div>'; return; }
    const porDia = {};
    rows.forEach(i => { const k = _nhDiaClave(i.ts); (porDia[k] = porDia[k] || []).push(i); });
    const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    lista.innerHTML = Object.keys(porDia).sort().reverse().map(dia => {
        const d = new Date(dia + 'T12:00:00');
        const cab = `${DIAS[d.getDay()]} ${_nhFechaCorta(dia)} · ${porDia[dia].length}`;
        return `<div style="margin-bottom:12px;">
            <div style="position:sticky;top:0;z-index:1;background:#eef2f7;border-radius:8px;padding:5px 10px;font-size:0.76em;font-weight:800;color:#1e3a5f;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px;">${_nhEsc(cab)}</div>
            ${porDia[dia].map(i => {
                const t = _NH_TIPOS[i.tipo] || { et: '', icono: '•', color: '#64748b' };
                return `<div style="background:#fff;border:1px solid #e2e8f0;border-left:4px solid ${t.color};border-radius:10px;padding:9px 12px;margin-bottom:6px;">
                    <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
                        <div style="font-weight:800;font-size:0.88em;color:#0f172a;">${t.icono} ${_nhEsc(i.titulo)}</div>
                        <div style="flex-shrink:0;text-align:right;">
                            <span style="background:${t.color};color:#fff;border-radius:8px;padding:1px 7px;font-size:0.62em;font-weight:800;">${_nhEsc(t.et.toUpperCase())}</span>
                            <div style="font-size:0.72em;color:#64748b;font-weight:700;margin-top:2px;">${_nhHora(i.ts)}</div>
                        </div>
                    </div>
                    <div style="margin-top:5px;font-size:0.8em;line-height:1.5;">
                        ${i.filas.map(([k, v]) => `<div><span style="color:#64748b;">${_nhEsc(k)}:</span> <span style="color:#0f172a;font-weight:600;white-space:pre-wrap;word-break:break-word;">${_nhEsc(v)}</span></div>`).join('')}
                    </div>
                </div>`;
            }).join('')}
        </div>`;
    }).join('');
}

// Desde la campana: abre el historial.
function notifHist_abrirDesdeCampana() {
    if (typeof msgAdminBell_cerrar === 'function') msgAdminBell_cerrar();
    if (typeof switchTab === 'function') switchTab('notifhist');
    try { document.getElementById('tab-notifhist').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
}
