// ============================================================
// SUPABASE CONFIG — socios-comicion-propina
// Intercepta URL_RECAUDACIONES → recaudaciones Supabase
// Intercepta URL_SOCIOS       → socios/anticipos/extras Supabase
// ============================================================

const _SB_URL_REC = 'https://lpulmjzboogixbdxxayo.supabase.co';
const _SB_KEY_REC = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxwdWxtanpib29naXhiZHh4YXlvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2NjY0NzMsImV4cCI6MjA5MTI0MjQ3M30.vjebyQb4Bb62ZQlNaJZveuxdBYDOmtC4bM7uwAilDzY';

const _SB_URL_SOC = 'https://teemahksasdougehrcly.supabase.co';
const _SB_KEY_SOC = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlZW1haGtzYXNkb3VnZWhyY2x5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyOTkwNjIsImV4cCI6MjA5Njg3NTA2Mn0.EIQ7gRcwf3zYgvGESKw3s5lnZMABN_EuNWsrJK3L1zk';

const dbRec = supabase.createClient(_SB_URL_REC, _SB_KEY_REC);
const dbSoc = supabase.createClient(_SB_URL_SOC, _SB_KEY_SOC);

// ── Una noche se carga POR ÁREA o con un TOTAL GENERAL, nunca las dos ──────────
// «TotalGeneral» es para cuando no se conoce el monto de cada área, solo el total
// de la noche. Si una misma fecha tuviera las dos cosas, la misma plata se
// sumaría dos veces en el valor del punto, el arqueo y los informes. Devuelve el
// motivo del bloqueo, o null si se puede guardar. Si no se puede leer la base,
// no bloquea: es preferible guardar a perder el registro.
// Las mismas reglas están en diario.propi y propi.solicitada.
async function _recConflictoGeneral(fecha, tipo, excluirId) {
    try {
        const { data, error } = await dbRec.from('recaudaciones').select('id, tipo').eq('fecha', fecha);
        if (error || !data) return null;
        const tipos = data.filter(r => String(r.id) !== String(excluirId || '')).map(r => r.tipo);
        const esGen = tipo === 'TotalGeneral';
        if (esGen && tipos.includes('TotalGeneral'))
            return 'Esa noche ya tiene un Total General. Si el monto está mal, edítalo en vez de agregar otro.';
        if (esGen && tipos.length)
            return 'Esa noche ya tiene montos por área. No se puede agregar un Total General: la recaudación se contaría dos veces.';
        if (!esGen && tipos.includes('TotalGeneral'))
            return 'Esa noche está cargada con un Total General. No se pueden agregar montos por área: la recaudación se contaría dos veces. Si quieres cargarla por área, primero borra el Total General.';
        return null;
    } catch (e) { return null; }
}

// ============================================================
// PRESENCIA EN RECAUDACIÓN (tiempo real ENTRE apps)
// Canal compartido 'rec-presencia' en el proyecto REC. Muestra quién está
// en el módulo de recaudación (y qué tipo ingresa) y avisa cuando alguien
// agrega un dato. Lo usan propi.solicitada, diario.propi y socios-comicion.
// ============================================================
(function () {
    const DB = dbRec;                // cliente del proyecto de recaudaciones
    const APP = 'Comisión';          // etiqueta de esta app
    const TIPO_LABEL = { TarjetaMDA: 'Tarjeta MDA', EfectivoMDA: 'Efectivo MDA', SalaDeJuegos: 'Sala de Juegos', Boveda: 'Bóveda', TotalGeneral: 'Total General (todas las áreas)' };
    const KEY = 'rp_' + Math.random().toString(36).slice(2) + Date.now();
    let ch = null, mio = null, toastT = null, listo = false, hbT = null, otrosDb = [];
    let miSocioId = '';   // para no verse a sí mismo si el mismo usuario tiene otra app abierta
    const _esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

    // Tarjeta SUTIL arriba (izquierda, para no tapar la campana): muestra quién
    // está conectado y DÓNDE. No es un toast: permanece mientras haya gente y
    // desaparece sola cuando no queda nadie.
    // Tarjeta de presencia EN EL FLUJO del contenido (#recPresenciaCard, ubicada
    // antes de las pestañas): se ve en TODAS las secciones y NO tapa el
    // encabezado ni las tarjetas. Si el contenedor no existe, no se muestra nada.
    function _banner(otros) {
        const el = document.getElementById('recPresenciaCard');
        if (!el) return;
        if (!otros.length) { el.style.display = 'none'; el.innerHTML = ''; return; }
        const filas = otros.map(o => {
            const donde = o.app ? _esc(o.app) : '';
            const t = o.tipo ? (' · ' + _esc(TIPO_LABEL[o.tipo] || o.tipo)) : '';
            return '<div style="display:flex;align-items:center;gap:8px;min-width:0;">'
                + '<span style="width:8px;height:8px;border-radius:50%;background:#10b981;flex-shrink:0;"></span>'
                + '<span style="min-width:0;font-size:0.82em;color:var(--text-color,#1e293b);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'
                +   '<b>' + _esc(o.nombre || 'Alguien') + '</b>'
                +   '<span style="color:#64748b;"> en ' + donde + t + '</span>'
                + '</span></div>';
        }).join('');
        el.style.cssText = 'background:var(--card-bg,#fff);border:1px solid var(--border,#e2e8f0);'
            + 'border-left:4px solid #10b981;border-radius:12px;padding:10px 14px;margin-bottom:16px;'
            + 'box-shadow:0 2px 8px rgba(0,0,0,0.05);display:block;';
        el.innerHTML = '<div style="font-size:0.68em;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#10b981;margin-bottom:6px;">'
            + '🟢 En recaudaciones (' + otros.length + ')</div>'
            + '<div style="display:flex;flex-direction:column;gap:5px;">' + filas + '</div>';
    }
    function _toast(msg) {
        let el = document.getElementById('recPresenciaToast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'recPresenciaToast';
            el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(12px + env(safe-area-inset-top));z-index:9001;max-width:92%;background:#1e3a5f;color:#fff;border-radius:14px;padding:11px 16px;font-size:13px;font-weight:700;box-shadow:0 6px 22px rgba(0,0,0,0.32);display:none;text-align:center;';
            document.body.appendChild(el);
        }
        el.innerHTML = '📊 ' + _esc(msg);
        el.style.display = 'block';
        clearTimeout(toastT);
        toastT = setTimeout(() => { el.style.display = 'none'; }, 5000);
    }
    // Combina lo que llega por el canal en vivo + lo leído de la tabla (respaldo)
    // Descarta mi sesión Y cualquier presencia del MISMO usuario en otra app
    // Oculta SOLO mi propia línea de ESTA app (mi sesión). Si el mismo socio
    // está en OTRA app (p. ej. Diario), SÍ se muestra: es justo lo que interesa ver.
    const _esMio = m => !m || m.key === KEY
        || (m.app === APP && miSocioId && String(m.socioId || '') === String(miSocioId))
        || (mio && m.app === APP && String(m.nombre || '') === String(mio.nombre || ''));
    // Identidad ESTABLE de una presencia: la misma persona puede llegar por el
    // canal en vivo (clave aleatoria de sesión) y por la tabla (clave app:socio),
    // así que se deduplica por app + socio (o nombre si no hay id). Sin esto el
    // mismo socio aparecía DOS VECES en la tarjeta.
    const _idOf = m => String(m.app || '') + '|' + String(m.socioId || m.nombre || '');
    function _otrosActuales() {
        const out = [], vistos = {};
        const agregar = m => {
            if (!m || _esMio(m)) return;
            const id = _idOf(m);
            if (vistos[id]) return;
            vistos[id] = 1;
            out.push(m);
        };
        if (ch) {
            const st = ch.presenceState();
            Object.keys(st).forEach(k => (st[k] || []).forEach(m => { if (m && m.enModal) agregar(m); }));
        }
        otrosDb.forEach(agregar);
        return out;
    }
    function _render() {
        // Limpieza: eliminar la tarjeta flotante de versiones anteriores
        const viejo = document.getElementById('recPresenciaBanner');
        if (viejo) viejo.remove();
        _banner(_otrosActuales());
    }

    // ── Respaldo por BASE DE DATOS: aunque el canal realtime falle en algún
    // dispositivo, la presencia se escribe en la tabla rec_presencia (latido
    // cada 20s) y TODAS las apps la leen cada 5s. Garantiza que el nombre
    // SIEMPRE aparezca, sin depender del websocket. ──
    // ID de fila FIJO por socio+app: al recargar la app se sobreescribe la MISMA
    // fila en vez de crear una nueva. Así un socio nunca se ve a sí mismo por
    // culpa de una sesión anterior que quedó viva.
    const _rowId = () => miSocioId ? (APP + ':' + miSocioId) : KEY;
    function _dbUp() {
        if (!mio) return;
        try { DB.from('rec_presencia').upsert({ id: _rowId(), nombre: mio.nombre, app: APP, tipo: mio.tipo || '', socio_id: miSocioId || '', updated_at: new Date().toISOString() }).then(() => {}, () => {}); } catch (e) {}
    }
    function _dbDel() {
        try { DB.from('rec_presencia').delete().eq('id', _rowId()).then(() => {}, () => {}); } catch (e) {}
    }
    async function _dbPoll() {
        try {
            const desde = new Date(Date.now() - 180000).toISOString(); // 3 min: cubre pantalla apagada / cambio de app
            const { data } = await DB.from('rec_presencia').select('id, nombre, app, tipo, socio_id').gt('updated_at', desde).neq('id', _rowId());
            otrosDb = (data || []).map(r => ({ key: r.id, nombre: r.nombre, app: r.app, tipo: r.tipo, socioId: r.socio_id || '', enModal: true }));
            // Limpieza oportunista de filas muertas (muy antigua = cliente que no alcanzó a borrar)
            if (Math.random() < 0.02) { try { DB.from('rec_presencia').delete().lt('updated_at', new Date(Date.now() - 3600000).toISOString()).then(() => {}, () => {}); } catch (e2) {} }
        } catch (e) {}
        _render();
    }
    // Al volver la app al frente: re-marcar la presencia propia y re-leer la tabla
    // al instante. OJO: ya NO se borra la fila al pasar a segundo plano — eso
    // borraba la presencia justo cuando el usuario cambiaba de app o se le apagaba
    // la pantalla, que es la dinámica normal de la operación.
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') { _dbUp(); _dbPoll(); }
    });
    function iniciar() {
        if (ch || typeof DB === 'undefined' || !DB) return;
        ch = DB.channel('rec-presencia', { config: { presence: { key: KEY } } });
        ch.on('presence', { event: 'sync' }, _render)
          .on('presence', { event: 'join' }, _render)
          .on('presence', { event: 'leave' }, _render)
          .on('broadcast', { event: 'rec-agregado' }, ({ payload }) => {
              if (payload && payload.key !== KEY) {
                  const t = payload.tipo ? (' (' + (TIPO_LABEL[payload.tipo] || payload.tipo) + ')') : '';
                  _toast((payload.nombre || 'Alguien') + ' agregó a recaudaciones' + t);
              }
          })
          .subscribe((status) => {
              // El track SOLO funciona con el canal YA suscrito. Antes se enviaba
              // de inmediato y, si la suscripción no había terminado, la presencia
              // se PERDÍA en silencio (por eso no aparecía nada en las otras apps).
              // Ahora: al confirmarse la suscripción (y en cada reconexión) se
              // (re)marca la presencia pendiente.
              listo = (status === 'SUBSCRIBED');
              if (listo && mio) { try { ch.track(mio); } catch (e) {} }
              if (listo) _render();
          });
        // Sondeo de respaldo vía tabla: lee presencias cada 5s y repinta
        _dbPoll();
        setInterval(_dbPoll, 5000);
    }
    window.recPresIniciar = iniciar;
    window.recPresRender = _render;
    window.recPresEntrar = function (nombre, tipo, socioId) {
        iniciar();
        if (socioId) miSocioId = String(socioId);
        mio = { key: KEY, nombre: nombre || 'Alguien', app: APP, tipo: tipo || '', socioId: miSocioId, enModal: true };
        if (ch && listo) { try { ch.track(mio); } catch (e) {} } // si no está listo, se envía al suscribir
        _dbUp();                                    // respaldo por tabla (siempre)
        clearInterval(hbT); hbT = setInterval(_dbUp, 20000); // latido: mantiene viva la fila
    };
    window.recPresTipo = function (tipo) {
        if (!mio) return;
        mio.tipo = tipo || '';
        if (ch && listo) { try { ch.track(mio); } catch (e) {} }
        _dbUp();
    };
    window.recPresSalir = function () {
        mio = null;
        clearInterval(hbT); hbT = null;
        if (ch && listo) { try { ch.untrack(); } catch (e) {} }
        _dbDel();
    };
    window.recPresAgrego = function (nombre, tipo) {
        iniciar();
        if (ch) { try { ch.send({ type: 'broadcast', event: 'rec-agregado', payload: { key: KEY, nombre: nombre || 'Alguien', tipo: tipo || '', app: APP } }); } catch (e) {} }
    };
})();

// Canal compartido para notificar/recibir cambios en tiempo real
const _recBroadcast = dbRec.channel('rec-data-sync');
const _notificarCambio = () => _recBroadcast.send({ type: 'broadcast', event: 'changed', payload: {} }).catch(() => {});

(function () {
    const _origFetch = window.fetch.bind(window);

    // ── Helper ──────────────────────────────────────────────────
    function _mockOk(data) { return { ok: true, status: 200, json: async () => data, text: async () => JSON.stringify(data) }; }

    // ── Cola de operaciones offline ──────────────────────────────
    const _PENDING_OPS_KEY = 'sc_ops_pendientes';

    function _opGuardar(tipo, datos) {
        try {
            const ops = JSON.parse(localStorage.getItem(_PENDING_OPS_KEY) || '[]');
            ops.push({ _oid: crypto.randomUUID(), tipo, datos, ts: Date.now() });
            localStorage.setItem(_PENDING_OPS_KEY, JSON.stringify(ops));
        } catch(e) {}
    }

    function _opEliminar(oid) {
        try {
            const ops = JSON.parse(localStorage.getItem(_PENDING_OPS_KEY) || '[]');
            localStorage.setItem(_PENDING_OPS_KEY, JSON.stringify(ops.filter(o => o._oid !== oid)));
        } catch(e) {}
    }

    async function _sincronizarOps() {
        let ops;
        try { ops = JSON.parse(localStorage.getItem(_PENDING_OPS_KEY) || '[]'); } catch(e) { return; }
        if (ops.length === 0) return;

        let ok = 0, omit = 0, fail = 0;
        for (const op of [...ops]) {
            try {
                if (op.tipo === 'anticipo' || op.tipo === 'extra') {
                    const tbl = op.tipo === 'anticipo' ? 'anticipos' : 'extras';
                    // Verificar si ya existe por ID único — si existe, saltar
                    const chk = await _origFetch(
                        `${_SB_URL_SOC}/rest/v1/${tbl}?id=eq.${encodeURIComponent(op.datos.id)}`,
                        { headers: { apikey: _SB_KEY_SOC, Authorization: 'Bearer ' + _SB_KEY_SOC } }
                    );
                    const existe = await chk.json();
                    if (Array.isArray(existe) && existe.length > 0) {
                        _opEliminar(op._oid); omit++; continue;
                    }
                    const res = await _origFetch(`${_SB_URL_SOC}/rest/v1/${tbl}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', apikey: _SB_KEY_SOC, Authorization: 'Bearer ' + _SB_KEY_SOC, Prefer: 'return=minimal' },
                        body: JSON.stringify(op.datos)
                    });
                    if (res.ok) { _opEliminar(op._oid); ok++; } else { fail++; }

                } else if (op.tipo === 'puntos') {
                    // PATCH es idempotente — siempre aplicar
                    const res = await _origFetch(
                        `${_SB_URL_SOC}/rest/v1/socios?id=eq.${encodeURIComponent(op.datos.socioId)}`,
                        { method: 'PATCH', headers: { 'Content-Type': 'application/json', apikey: _SB_KEY_SOC, Authorization: 'Bearer ' + _SB_KEY_SOC, Prefer: 'return=minimal' }, body: JSON.stringify({ puntos: op.datos.puntos }) }
                    );
                    if (res.ok) { _opEliminar(op._oid); ok++; } else { fail++; }
                }
            } catch(e) { fail++; /* sin red aún — dejar en cola */ }
        }

        if (ok > 0 || omit > 0) {
            const msg = `Sincronizado: ${ok} enviado${ok !== 1 ? 's' : ''}${omit > 0 ? `, ${omit} ya existía${omit !== 1 ? 'n' : ''}` : ''}`;
            if (typeof showToast === 'function') showToast(msg, 'success');
        }
        if (fail > 0 && ok === 0) {
            const pend = JSON.parse(localStorage.getItem(_PENDING_OPS_KEY) || '[]').length;
            if (typeof showToast === 'function') showToast(`${pend} operación${pend !== 1 ? 'es' : ''} pendiente${pend !== 1 ? 's' : ''} de sincronizar`, 'warning');
        }
    }

    // Exponer para el listener online (fuera del IIFE)
    window._scSincronizar = _sincronizarOps;

    // ── Helper: upsert datos de socios a Supabase ──
    //
    // Este volcado trae la copia de la PLANILLA y la escribe sobre Supabase.
    // Hay dos campos que NO puede tocar, porque se editan en la app y
    // Supabase es su fuente de verdad:
    //
    //   · `puntos` — nunca se manda (ya era así).
    //   · `fecha_inicio_puntos` — solo se manda para el socio que todavía
    //     NO EXISTE en Supabase. Para los que ya están, manda lo que diga
    //     Supabase, incluso si es vacío.
    //
    // Lo segundo es un arreglo: editar la fecha de inicio de puntos en
    // Gestión de Socios la guardaba bien en Supabase, pero al siguiente
    // `getSocios` este volcado la pisaba con el valor viejo de la planilla
    // y el cambio se perdía solo. Y no hay forma de ganarle esperando: el
    // volcado lee la planilla en segundo plano y la escritura a Sheets es
    // lenta, así que la copia que trae puede ser anterior a la edición.
    //
    // Se mira si el socio EXISTE en Supabase, no si tiene fecha. Si se
    // mirara la fecha, borrarla tampoco duraría: quedaría en vacío, el
    // socio pasaría por «no la tiene» y el volcado se la devolvería desde
    // la planilla. Vaciarla es una decisión del admin —volver a la regla
    // automática— y tiene que quedarse vacía.
    //
    // Para el socio que solo está en la planilla sí se siembra, que es
    // para lo que el volcado sirve.
    //
    // `yaEnSupabase` es el conjunto de ids que ya están en la tabla.
    function _seedSociosToSupabase(socios, yaEnSupabase) {
        if (!Array.isArray(socios) || socios.length === 0) return;
        const conservar = (yaEnSupabase instanceof Set) ? yaEnSupabase : new Set();

        const conFIP = [], sinFIP = [];
        socios.forEach(s => {
            const row = {
                id: String(s.ID),
                nombre: s.Nombre || '',
                apellido: s.Apellido || '',
                area: s.Area || '',
                contrato: s.TipoContrato || '',
                fecha_ingreso: s.FechaIngreso || null
                // SIN puntos — preservar valor existente en Supabase
            };
            if (conservar.has(String(s.ID))) {
                sinFIP.push(row);                                  // no se le toca la fecha
            } else {
                row.fecha_inicio_puntos = s.FechaInicioPuntos || null;
                conFIP.push(row);
            }
        });

        // Van en dos envíos porque PostgREST exige que todas las filas de un
        // mismo lote tengan exactamente las mismas columnas.
        [conFIP, sinFIP].forEach(rows => {
            if (!rows.length) return;
            _origFetch(`${_SB_URL_SOC}/rest/v1/socios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': _SB_KEY_SOC,
                    'Authorization': 'Bearer ' + _SB_KEY_SOC,
                    'Prefer': 'resolution=merge-duplicates,return=minimal'
                },
                body: JSON.stringify(rows)
            }).then(r => {
                if (!r.ok) r.text().then(t => console.error('[SB-SEED]', t));
                else console.log('[SB-SEED]', rows.length, 'socios sincronizados con Supabase'
                    + (rows === sinFIP ? ' (sin tocar su fecha de inicio de puntos)' : ''));
            }).catch(e => console.error('[SB-SEED]', e));
        });
    }

    // ── HANDLER: getSocios GET → Supabase primero (rápido), GAS refresca en segundo plano ──
    async function _socGetSociosHandler(url, options) {
        try {
            // 1. Intentar Supabase primero
            const sbRes = await _origFetch(
                // `activo=is.true` deja fuera a los socios dados de baja que
                // conservan historial: desaparecen de las listas sin borrar sus
                // movimientos. (`is.true` y no `not.is.false` a propósito: si
                // alguna fila quedara con activo nulo, se ve y se corrige.)
                `${_SB_URL_SOC}/rest/v1/socios?select=id,nombre,apellido,area,contrato,fecha_ingreso,fecha_inicio_puntos,puntos,rut,foto_url,correo&activo=is.true&order=nombre.asc`,
                { headers: { 'apikey': _SB_KEY_SOC, 'Authorization': 'Bearer ' + _SB_KEY_SOC } }
            );
            const sbData = sbRes.ok ? await sbRes.json() : [];
            const tieneNombres = Array.isArray(sbData) && sbData.some(r => r.nombre);

            if (tieneNombres) {
                // Convertir formato Supabase → formato GAS para compatibilidad con procesarSocioDesdeGoogle
                const data = sbData
                    .filter(s => s.fecha_ingreso)
                    .map(s => ({
                        ID: s.id,
                        Nombre: s.nombre || '',
                        Apellido: s.apellido || '',
                        Area: s.area || '',
                        TipoContrato: s.contrato || '',
                        FechaIngreso: s.fecha_ingreso || '',
                        FechaInicioPuntos: s.fecha_inicio_puntos || '',
                        Puntos: Number(s.puntos) || 0,
                        Rut: s.rut || '',
                        FotoUrl: s.foto_url || '',
                        Correo: s.correo || ''
                    }));

                // Los que ya están en Supabase: su fecha de inicio de puntos
                // la manda Supabase (la pone el admin en Gestión de Socios),
                // y el volcado de la planilla no debe tocarla — ni siquiera
                // cuando está vacía, porque vaciarla también es una decisión.
                const _yaEnSupabase = new Set(sbData.map(s => String(s.id)));

                // Refrescar GAS en segundo plano → mantiene Supabase sincronizado con Sheets
                _origFetch(url, options)
                    .then(r => r.json())
                    .then(gasRaw => { if (gasRaw && gasRaw.status === 'success') _seedSociosToSupabase(gasRaw.data, _yaEnSupabase); })
                    .catch(() => {});

                console.log('[SB-SOCIOS] Sirviendo', data.length, 'socios desde Supabase (instantáneo)');
                return _mockOk({ status: 'success', data });
            }

            // 2. Supabase sin datos completos → esperar GAS y sembrar
            console.log('[SB-SOCIOS] Sin datos en Supabase, cargando desde GAS...');
            const gasRaw = await _origFetch(url, options).then(r => r.json()).catch(() => ({ status: 'error', data: [] }));
            if (gasRaw.status === 'success') _seedSociosToSupabase(gasRaw.data);
            return _mockOk(gasRaw);
        } catch(e) {
            console.error('[SB-SOCIOS] Error en handler:', e);
            return _origFetch(url, options);
        }
    }

    // ── Caché rápida de todos los anticipos+extras (se llena desde getAllDataDesdeSheets) ──
    // Permite servir getDatosSocio sin red adicional cuando ya tenemos los datos globales.
    let _allDataCache = null; // { anticipos: {id:[...]}, extras: {id:[...]}, ts: number }
    const _ALL_CACHE_TTL = 5 * 60 * 1000; // 5 minutos

    // Pre-cargar desde localStorage al inicializar — así getDatosSocio es instantáneo
    // incluso en el primer click, antes de que getAllDataDesdeSheets termine su llamada a red.
    try {
        const _lsRaw = localStorage.getItem('fondo_cache_all_data');
        if (_lsRaw) {
            const _lsParsed = JSON.parse(_lsRaw);
            if (_lsParsed && _lsParsed.ts && (Date.now() - _lsParsed.ts) < _ALL_CACHE_TTL) {
                _allDataCache = { anticipos: _lsParsed.data.anticipos || {}, extras: _lsParsed.data.extras || {}, ts: _lsParsed.ts };
                console.log('[SB] _allDataCache pre-cargado desde localStorage');
            }
        }
    } catch(e) {}

    // ── Caché de sesión para días PT desde GAS ──
    // Evita llamar GAS en cada getDiasPartTime; se llena la primera vez y persiste en memoria.
    let _diasPtGasCache = null;
    // La hoja de auditoría de Google, cacheada por sesión. Guarda el JSON
    // completo de cada recibo impreso en `detalle`, que es de donde salen
    // las cifras del comprobante de salida de los socios ya dados de baja.
    let _audGasCache = null;
    let _materialesGasCache = null;

    // Período actual para la columna NOT NULL `periodo` de dias_pt.
    // La lectura no filtra por período; sirve solo para satisfacer la restricción y trazabilidad.
    function _periodoActualDiasPt() {
        try {
            if (typeof aq_calcularPeriodoActual === 'function') {
                const { inicio, fin } = aq_calcularPeriodoActual();
                if (inicio && fin) return `${inicio}_${fin}`;
            }
        } catch(e) {}
        return '';
    }

    // ── Caché rápida de saldos anteriores (tabla pequeña, 67 filas) ──
    // Pre-carga en background; getDatosSocio lo usa para evitar un roundtrip por socio.
    let _saldosCache = null; // { socioId: monto }
    dbSoc.from('saldos_socio').select('id, monto')
        .then(({ data }) => {
            if (data && data.length > 0) {
                _saldosCache = {};
                data.forEach(s => { _saldosCache[String(s.id)] = Number(s.monto); });
            }
        }).catch(() => {});

    function _invalidarDatosSocio(_id) { _allDataCache = null; }
    function _invalidarTodosLosDatos() { _allDataCache = null; _saldosCache = null; }

    // Expuesto para que un cambio hecho en OTRO dispositivo pueda tirar esta
    // caché. Sin esto, al llegar el aviso en vivo la app volvía a pedir los
    // datos pero el interceptor respondía con lo que tenía guardado (TTL de 5
    // minutos), así que el anticipo nuevo seguía sin verse.
    window.sbInvalidarCacheDatos = function () {
        _invalidarTodosLosDatos();
        try { localStorage.removeItem('fondo_cache_all_data'); } catch(e) {}
    };

    // ── Helper: registrar evento de auditoría en Supabase (fire-and-forget) ────
    async function _sbAudit(accion, extra = {}) {
        try {
            const respRaw = sessionStorage.getItem('fs_sesion_responsable') || '';
            const parts = respRaw.split('|');
            const usuario = extra.usuario || (parts[0]
                ? parts[0] + (parts[1] ? ' (' + parts[1] + ')' : '')
                : 'Sistema');
            await dbSoc.from('auditoria').insert({
                usuario,
                accion,
                area: extra.area || parts[1] || null,
                folio: extra.folio || null,
                snapshot_antes: extra.antes || null,
                snapshot_despues: extra.despues || null,
                datos_extra: {
                    detalle: extra.detalle || '',
                    id_afectado: extra.idAfectado || extra.folio || '',
                    ...(extra.datos || {})
                }
            });
        } catch(e) {
            console.warn('[SB-AUDIT]', e.message);
        }
    }
    window.sbAuditLog = _sbAudit;

    // ── Flag: indica que Supabase ya tiene anticipos (post-migración) ──
    // Cuando es true, 0 anticipos por socio es respuesta real (no fallback a GAS)
    let _sbHasAnticipos = localStorage.getItem('_sb_ants_ok') === '1';

    // Verificar siempre al cargar: sincroniza el flag con el estado real de la tabla.
    // Si la tabla está vacía (período reiniciado o migración fallida), resetea el flag
    // para que getDatosSocio vuelva a usar GAS y la migración se re-dispare.
    dbSoc.from('anticipos').select('id', { count: 'exact', head: true })
        .then(({ count }) => {
            if (count > 0) {
                _sbHasAnticipos = true;
                localStorage.setItem('_sb_ants_ok', '1');
            } else {
                _sbHasAnticipos = false;
                localStorage.removeItem('_sb_ants_ok');
                console.log('[SB] anticipos vacíos → flag reseteado, getDatosSocio usará GAS');
            }
        }).catch(() => {});

    // ── Marcador GLOBAL (Supabase): una vez que los anticipos se gestionan en
    //    Supabase, un Supabase vacío significa "archivado", NO "re-migrar desde
    //    Sheets". Evita que los anticipos archivados (al marcar cobrado) reaparezcan
    //    desde GAS. Es global (config_sistema) para que valga en todos los dispositivos.
    let _antModoSupabase = localStorage.getItem('_ant_modo_sb') === '1';
    dbSoc.from('config_sistema').select('valor').eq('clave', 'anticipos_modo_supabase').maybeSingle()
        .then(({ data }) => { if (data && data.valor === '1') { _antModoSupabase = true; try { localStorage.setItem('_ant_modo_sb', '1'); } catch(e) {} } })
        .catch(() => {});
    function _marcarModoSupabase() {
        if (_antModoSupabase) return;
        _antModoSupabase = true;
        try { localStorage.setItem('_ant_modo_sb', '1'); } catch(e) {}
        dbSoc.from('config_sistema').upsert({ clave: 'anticipos_modo_supabase', valor: '1', updated_at: new Date().toISOString() }, { onConflict: 'clave' }).then(() => {}, () => {});
    }

    // ── Migración automática Sheets → Supabase (se ejecuta una vez cuando Supabase está vacío) ──
    let _migrEnProceso = false;
    async function _migrarGasASupabase(gasJson) {
        if (_migrEnProceso) return;
        _migrEnProceso = true;
        try {
            const rawAnts = gasJson.anticipos || {};
            const rawExt  = gasJson.extras   || {};
            const antRows = [];
            Object.entries(rawAnts).forEach(([socioId, lista]) => {
                (Array.isArray(lista) ? lista : []).forEach(a => {
                    const monto = Number(a.cantidad || a.monto || 0);
                    const fecha = String(a.fecha || '').substring(0, 10);
                    if (!fecha || monto <= 0) return;
                    antRows.push({ socio_id: String(socioId), fecha, monto, responsable: a.responsable || '', autor: a.responsable || 'MIGRACIÓN' });
                });
            });
            // Inicio del período en curso: lo que sea anterior ya está cerrado.
            let _iniPeriodo = '';
            try {
                const _h = new Date();
                const _d = (_h.getDate() >= 15)
                    ? new Date(_h.getFullYear(), _h.getMonth(), 15)
                    : new Date(_h.getFullYear(), _h.getMonth() - 1, 15);
                _iniPeriodo = _d.getFullYear() + '-' + String(_d.getMonth() + 1).padStart(2, '0') + '-15';
            } catch (e) { _iniPeriodo = ''; }

            const extRows = [];
            let _donOmitidas = 0;
            Object.entries(rawExt).forEach(([socioId, lista]) => {
                (Array.isArray(lista) ? lista : []).forEach(e => {
                    const fecha = String(e.fecha || '').substring(0, 10);
                    if (!fecha || !e.tipo) return;
                    // Las donaciones de períodos ya cerrados NO se traen de vuelta.
                    // La colecta se archiva a propósito (queda su copia en
                    // Documentación); si la migración la reinserta, reaparece en el
                    // historial del socio como si el descuento siguiera vivo.
                    const _esDon = /donacion/i.test(String(e.tipo).normalize('NFD').replace(/[̀-ͯ]/g, ''));
                    if (_esDon && _iniPeriodo && fecha < _iniPeriodo) { _donOmitidas++; return; }
                    extRows.push({ socio_id: String(socioId), fecha, tipo: e.tipo, monto: Number(e.monto || 0), detalle: e.detalle || '', autor: e.responsable || 'MIGRACIÓN' });
                });
            });
            if (_donOmitidas) console.log('[SB-MIGR]', _donOmitidas, 'donación(es) de períodos cerrados NO se re-migran');
            if (antRows.length === 0 && extRows.length === 0) {
                // GAS sin anticipos en el período actual (inicio de período limpio)
                // NO marcar el flag: el startup check lo confirmará en el siguiente reload
                return;
            }
            console.log('[SB-MIGR] Migrando', antRows.length, 'anticipos y', extRows.length, 'extras desde Sheets...');
            let _migrOk = false;
            for (let i = 0; i < antRows.length; i += 500) {
                const batch = antRows.slice(i, i + 500).map(r => ({ ...r, id: crypto.randomUUID() }));
                const { error } = await dbSoc.from('anticipos').insert(batch);
                if (error) console.warn('[SB-MIGR] Error anticipos lote', i, ':', error.message);
                else _migrOk = true;
            }
            for (let i = 0; i < extRows.length; i += 500) {
                const batch = extRows.slice(i, i + 500).map(r => ({ ...r, id: crypto.randomUUID() }));
                const { error } = await dbSoc.from('extras').insert(batch);
                if (error) console.warn('[SB-MIGR] Error extras lote', i, ':', error.message);
                else _migrOk = true;
            }
            // Solo marcar flag si al menos un lote se insertó correctamente
            if (_migrOk) {
                _sbHasAnticipos = true;
                localStorage.setItem('_sb_ants_ok', '1');
                console.log('[SB-MIGR] ✅ Migración completa:', antRows.length, 'anticipos,', extRows.length, 'extras');
                if (typeof showToast === 'function') showToast('✅ Anticipos migrados a Supabase (' + antRows.length + ')', 'success');
            } else {
                console.warn('[SB-MIGR] ⚠️ Todos los lotes fallaron — flag NO activado, se reintentará');
            }
        } catch(e) {
            console.warn('[SB-MIGR]', e.message);
        } finally {
            _migrEnProceso = false;
        }
    }

    async function _socGetDatosSocioHandler(url, options) {
        let socioId = '';
        try { socioId = new URLSearchParams(url.split('?')[1] || '').get('socioId') || ''; } catch(e) {}

        // ── Ruta rápida: usar caché de getAllDataDesdeSheets (ya disponible desde precargarTodo) ──
        if (_allDataCache && (Date.now() - _allDataCache.ts < _ALL_CACHE_TTL)) {
            try {
                const antCache = _allDataCache.anticipos[socioId] || [];
                const extCache = _allDataCache.extras[socioId] || [];
                const anticipos = antCache.map(a => ({
                    fecha: a.fecha || '',
                    cantidad: Number(a.cantidad || a.monto || 0),
                    monto: Number(a.cantidad || a.monto || 0),
                    uuid: a.uuid || '',
                    responsable: a.responsable || '',
                    areaResponsable: ''
                })).sort((a, b) => b.fecha.localeCompare(a.fecha));
                const extras = extCache.map(e => ({
                    fecha: e.fecha || '',
                    tipo: e.tipo || '',
                    monto: Number(e.monto || 0),
                    detalle: e.detalle || '',
                    uuid: e.uuid || ''
                })).sort((a, b) => b.fecha.localeCompare(a.fecha));
                // saldoAnterior desde caché en memoria (sin red) o Supabase si no está listo
                const saldoAnterior = _saldosCache
                    ? (_saldosCache[socioId] !== undefined ? _saldosCache[socioId] : 0)
                    : await dbSoc.from('saldos_socio').select('monto').eq('id', socioId).maybeSingle()
                        .then(({ data }) => data ? Number(data.monto) : 0).catch(() => 0);
                console.log('[SB-DATOS] Socio', socioId, '→', anticipos.length, 'ant (caché rápida), saldo:', saldoAnterior);
                return _mockOk({ status: 'success', data: { anticipos, extras, saldoAnterior, diasTrabajados: [] } });
            } catch(e) {
                console.warn('[SB-DATOS] caché rápida error, usando Supabase:', e.message);
            }
        }

        // ── Ruta normal: consultar Supabase directamente ──
        try {
            const [antRes, extRes, saldoRes] = await Promise.all([
                dbSoc.from('anticipos').select('id, fecha, monto, responsable')
                    .eq('socio_id', socioId).order('fecha', { ascending: false }),
                dbSoc.from('extras').select('id, fecha, tipo, monto, detalle')
                    .eq('socio_id', socioId).order('fecha', { ascending: false }),
                dbSoc.from('saldos_socio').select('monto').eq('id', socioId).maybeSingle()
            ]);

            if (!antRes.error && !extRes.error) {
                const anticipos = (antRes.data || []).map(a => ({
                    fecha: a.fecha,
                    cantidad: Number(a.monto),
                    monto: Number(a.monto),
                    uuid: a.id,
                    responsable: a.responsable || '',
                    areaResponsable: ''
                }));
                const extras = (extRes.data || []).map(e => ({
                    fecha: e.fecha,
                    tipo: e.tipo || '',
                    monto: Number(e.monto),
                    detalle: e.detalle || '',
                    uuid: e.id
                }));
                const saldoAnterior = saldoRes.data ? Number(saldoRes.data.monto) : 0;

                console.log('[SB-DATOS] Socio', socioId, '→', anticipos.length, 'anticipos,', extras.length, 'extras, saldo:', saldoAnterior);

                // Sin datos en Supabase y sin caché → fallback a GAS SOLO si aún no
                // se gestiona en Supabase (pre-migración). Si ya está en modo Supabase,
                // vacío = archivado (no resucitar los anticipos cobrados desde Sheets).
                if (anticipos.length === 0 && extras.length === 0 && !_sbHasAnticipos && !_antModoSupabase) {
                    console.log('[SB-DATOS] Sin anticipos en Supabase para', socioId, '→ GAS fallback');
                    try {
                        const gasResp = await _origFetch(url, options);
                        const gasJson = await gasResp.json();
                        if (gasJson.status === 'success' && gasJson.data) {
                            return _mockOk({
                                status: 'success',
                                data: {
                                    anticipos: gasJson.data.anticipos || [],
                                    extras: gasJson.data.extras || [],
                                    saldoAnterior: saldoAnterior > 0 ? saldoAnterior : Number(gasJson.data.saldoAnterior || 0),
                                    diasTrabajados: gasJson.data.diasTrabajados || []
                                }
                            });
                        }
                    } catch(e) { console.warn('[SB-DATOS] GAS fallback error:', e.message); }
                    return _mockOk({ status: 'success', data: { anticipos: [], extras: [], saldoAnterior, diasTrabajados: [] } });
                }

                return _mockOk({ status: 'success', data: { anticipos, extras, saldoAnterior, diasTrabajados: [] } });
            }

            console.warn('[SB-DATOS] Error Supabase, fallback a GAS:', antRes.error?.message || extRes.error?.message);
        } catch(e) {
            console.warn('[SB-DATOS] Excepción, fallback a GAS:', e.message);
        }

        // Fallback a GAS si Supabase falla
        return _origFetch(url, options);
    }

    // ── HANDLER: URL_SOCIOS POST (escrituras) ────────────────────────────────
    async function _socWriteHandler(url, options) {
        let body = {};
        if (options && options.body) {
            try { body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body; } catch(e) {}
        }
        const action = body.action || '';

        // ── registrarBatchAnticipos → Supabase primario, GAS respaldo en segundo plano ──
        if (action === 'registrarBatchAnticipos') {
            const items = body.detalleAnticipos || [];
            const rows = items.map(a => ({
                id: crypto.randomUUID(),
                socio_id: String(a.id),
                monto: Number(a.monto || 0),
                fecha: a.fecha,
                responsable: ((a.responsable || '') + (a.areaResponsable ? ' ' + a.areaResponsable : '')).trim(),
                autor: ((a.responsable || '') + (a.areaResponsable ? ' ' + a.areaResponsable : '')).trim() || 'SISTEMA'
            }));

            if (!navigator.onLine) {
                rows.forEach(r => _opGuardar('anticipo', r));
                items.forEach(a => _invalidarDatosSocio(String(a.id)));
                setTimeout(() => { if (typeof showToast === 'function') showToast('Sin conexión — anticipo guardado, se enviará al reconectar 📶', 'warning'); }, 300);
                return _mockOk({ status: 'success', message: 'offline' });
            }

            const { error: sbErr } = await dbSoc.from('anticipos').insert(rows);
            items.forEach(a => _invalidarDatosSocio(String(a.id)));
            const _totalAnt = items.reduce((s, a) => s + Number(a.monto || 0), 0);
            _sbAudit('Registrar Anticipo', {
                detalle: `${items.length} anticipo(s) — Total: $${_totalAnt.toLocaleString('es-CL')}`,
                datos: {
                    cantidad: items.length,
                    total_monto: _totalAnt,
                    socios: items.map(a => ({
                        id: a.id,
                        nombre: ((a.nombre || '') + ' ' + (a.apellido || '')).trim(),
                        monto: Number(a.monto || 0),
                        fecha: a.fecha
                    }))
                }
            });
            if (sbErr) {
                console.error('[sb] registrarBatchAnticipos error:', sbErr.message);
                return _origFetch(url, options); // fallback a GAS si Supabase falla
            }
            _origFetch(url, options).catch(() => {}); // sync GAS en segundo plano
            return _mockOk({ status: 'success', message: 'Anticipos guardados en Supabase' });
        }

        // ── registrarBatchExtras → Supabase primario, GAS respaldo en segundo plano ──
        if (action === 'registrarBatchExtras') {
            const items = body.detalleExtras || [];
            const rows = items.map(e => ({
                id: crypto.randomUUID(),
                socio_id: String(e.id),
                fecha: e.fecha,
                tipo: e.tipo || 'extra',
                monto: Number(e.monto || 0),
                detalle: e.detalle || '',
                autor: ((e.responsable || '') + (e.areaResponsable ? ' ' + e.areaResponsable : '')).trim() || 'SISTEMA'
            }));

            if (!navigator.onLine) {
                rows.forEach(r => _opGuardar('extra', r));
                items.forEach(e => _invalidarDatosSocio(String(e.id)));
                setTimeout(() => { if (typeof showToast === 'function') showToast('Sin conexión — extra guardado, se enviará al reconectar 📶', 'warning'); }, 300);
                return _mockOk({ status: 'success', message: 'offline' });
            }

            const { error: sbErr } = await dbSoc.from('extras').insert(rows);
            items.forEach(e => _invalidarDatosSocio(String(e.id)));
            const _tiposExt = [...new Set(items.map(e => e.tipo || 'extra'))].join(', ');
            _sbAudit('Registrar Extra', {
                detalle: `${items.length} extra(s)/ausencia(s) — Tipos: ${_tiposExt}`,
                datos: {
                    cantidad: items.length,
                    socios: items.map(e => ({
                        id: e.id,
                        nombre: ((e.nombre || '') + ' ' + (e.apellido || '')).trim(),
                        tipo: e.tipo,
                        monto: Number(e.monto || 0),
                        fecha: e.fecha,
                        detalle: e.detalle || ''
                    }))
                }
            });
            if (sbErr) {
                console.error('[sb] registrarBatchExtras error:', sbErr.message);
                return _origFetch(url, options); // fallback a GAS si Supabase falla
            }
            _origFetch(url, options).catch(() => {}); // sync GAS en segundo plano
            return _mockOk({ status: 'success', message: 'Extras guardados en Supabase' });
        }

        // ── borrarMovimiento → Supabase primario, GAS respaldo en segundo plano ──
        if (action === 'borrarMovimiento') {
            const uuid = body.uuid;
            const tipo = (body.tipo || '').toLowerCase();
            const tbl = (tipo === 'anticipo' || tipo === 'anticipos') ? 'anticipos' : 'extras';
            const socioId = String(body.socioId || body.socio_id || '');
            const fecha = body.fecha || '';
            _invalidarDatosSocio(socioId);
            _sbAudit('Eliminar ' + (tipo.includes('anticipo') ? 'Anticipo' : 'Extra'), {
                detalle: `Fecha: ${fecha} | Socio ID: ${socioId}`,
                idAfectado: uuid || (socioId + '_' + fecha),
                datos: { tipo, socio_id: socioId, fecha, uuid }
            });
            // Borrar en Supabase. Se prioriza el id: borrar por socio_id+fecha
            // eliminaba TODOS los movimientos del socio en ese día (por ejemplo
            // una ausencia y un anticipo de la misma fecha). Solo se cae a
            // socio_id+fecha cuando el registro no trae id (filas heredadas de GAS).
            const query = uuid
                ? dbSoc.from(tbl).delete().eq('id', uuid).select('id')
                : dbSoc.from(tbl).delete().eq('socio_id', socioId).eq('fecha', fecha).select('id');
            const { data: borrados, error: sbErr } = await query;
            if (sbErr) {
                console.error('[sb] borrarMovimiento error:', sbErr.message);
                return _mockOk({ status: 'error', message: sbErr.message });
            }
            // Si no se borró ninguna fila hay que avisar: antes se respondía
            // "success" igual y la app mostraba "Eliminado correctamente" sin serlo.
            if (Array.isArray(borrados) && borrados.length === 0) {
                console.warn('[sb] borrarMovimiento: no se encontró el registro en', tbl, { uuid, socioId, fecha });
                return _mockOk({ status: 'error', message: 'No se encontró el registro en ' + tbl });
            }
            _origFetch(url, options).catch(() => {}); // sync GAS en segundo plano
            return _mockOk({ status: 'success', message: 'Eliminado en Supabase' });
        }

        // ── reiniciarAnticipos → archivar a historial en Supabase, luego limpiar ───
        if (action === 'reiniciarAnticipos') {
            const periodo = (body.tabNombre || '').replace('Anticipos_', '') || 'ARCHIVADO';
            // 1. Leer anticipos activos de Supabase
            const { data: activos } = await dbSoc.from('anticipos').select('*');
            // 2. Archivar a anticipos_historial antes de borrar
            if (activos && activos.length > 0) {
                const hoy = new Date().toISOString().substring(0, 10);
                const histRows = activos.map(a => ({
                    id: crypto.randomUUID(),
                    socio_id: a.socio_id,
                    fecha: a.fecha,
                    monto: Number(a.monto),
                    estado: 'ARCHIVADO',
                    uuid_ref: a.id,
                    responsable: a.responsable || null,
                    periodo: periodo,
                    fecha_archivo: hoy
                }));
                const { error: _histErr } = await dbSoc.from('anticipos_historial').insert(histRows);
                if (_histErr) console.error('[sb] error archivando anticipos_historial:', _histErr.message);
            }
            // 3. Guardar snapshot de saldos_socio en saldos_cierre_mes antes de limpiar.
            //
            // Es la cifra que sale en el banner como "Período ant.". Dos arreglos
            // sobre cómo se hacía antes:
            //
            //  · NO se pisa un snapshot que ya exista para el mismo período. Antes
            //    el upsert con onConflict:'periodo' lo sobrescribía: al reiniciar
            //    los anticipos por segunda vez, la foto buena (+$32.193) quedó
            //    reemplazada por la del cierre fallido (−$229.807).
            //  · Se EXCLUYE Gastos Comisión, que retira completo y no lleva
            //    remanente. El total en vivo que va al lado ya lo excluye
            //    (`getTotalRemanentes`), así que incluirlo acá comparaba una cifra
            //    contra otra que no medía lo mismo.
            try {
                const { data: yaHay } = await dbSoc.from('saldos_cierre_mes')
                    .select('periodo').eq('periodo', periodo).limit(1);
                if (yaHay && yaHay.length) {
                    console.warn('[sb] saldos_cierre_mes: ya existe la foto de', periodo, '— no se pisa');
                    _sbAudit('Snapshot de período conservado', {
                        detalle: `Ya existía la foto de ${periodo}; se conserva la original`,
                        datos: { periodo }
                    });
                } else {
                    const [{ data: snap }, { data: socsSnap }] = await Promise.all([
                        dbSoc.from('saldos_socio').select('id, monto'),
                        dbSoc.from('socios').select('id, area')
                    ]);
                    const idsComision = new Set((socsSnap || []).filter(s => {
                        const a = String(s.area || '').toLowerCase();
                        return a.includes('gasto') || a.includes('comision') || a.includes('comisión');
                    }).map(s => String(s.id)));
                    const cuentan = (snap || []).filter(r => !idsComision.has(String(r.id)));
                    const totalSnap = cuentan.reduce((s, r) => s + Number(r.monto || 0), 0);
                    const { error: snapErr } = await dbSoc.from('saldos_cierre_mes').insert(
                        { id: crypto.randomUUID(), periodo, datos: { total: totalSnap, count: cuentan.length } }
                    );
                    if (snapErr) console.error('[sb] error guardando saldos_cierre_mes:', snapErr.message);
                }
            } catch (eSnap) { console.error('[sb] snapshot saldos_cierre_mes:', eSnap.message); }
            _sbAudit('Reiniciar Anticipos', {
                detalle: `Período archivado: ${periodo} | ${activos?.length || 0} anticipos`,
                datos: { periodo, cantidad_archivada: activos?.length || 0 }
            });
            // 4. Archivar desglose de anticipos antes de limpiar
            const hoyR = new Date();
            const yR = hoyR.getFullYear(), mR = hoyR.getMonth(), dR = hoyR.getDate();
            const periodoActualInicioR = (dR >= 15
                ? new Date(yR, mR, 15)
                : new Date(yR, mR - 1, 15)).toISOString().split('T')[0];
            const { data: dsgToArc } = await dbSoc.from('retiros_anticipos')
                .select('id,fecha').is('periodo', null).lt('fecha', periodoActualInicioR);
            if (dsgToArc && dsgToArc.length > 0) {
                const byP = {};
                dsgToArc.forEach(r => {
                    const fd = new Date((r.fecha || '') + 'T12:00:00');
                    const fy = fd.getFullYear(), fm = fd.getMonth(), fdia = fd.getDate();
                    const key = (fdia >= 15
                        ? new Date(fy, fm, 15)
                        : new Date(fy, fm - 1, 15)).toISOString().split('T')[0];
                    if (!byP[key]) byP[key] = [];
                    byP[key].push(r.id);
                });
                for (const [key, ids] of Object.entries(byP)) {
                    const { error: _dsgErr } = await dbSoc.from('retiros_anticipos').update({ periodo: key }).in('id', ids);
                    if (_dsgErr) console.warn('[sb] desglose archive error:', _dsgErr.message);
                }
            }
            // 4b. Cerrar las donaciones del período que se está reiniciando.
            //
            // Las donaciones descuentan del saldo igual que un anticipo, pero no
            // viven en `anticipos` sino en `extras`, que este reinicio no toca
            // (solo lo limpia "Reiniciar Ausencias"). Quedaban vivas y volvían a
            // descontar en el período siguiente: así 40 socios terminaron con
            // saldo negativo tras un segundo cierre.
            //
            // No se borran —el detalle de la colecta se conserva—: se marcan con
            // su período, igual que el desglose. El cálculo ya ignora las que no
            // son del período en curso, así que marcarlas es lo que cierra el
            // círculo y además deja claro a cuál pertenecen.
            const { data: donToArc } = await dbSoc.from('extras')
                .select('id,fecha,tipo').is('periodo', null).ilike('tipo', '%donacion%')
                .lt('fecha', periodoActualInicioR);
            if (donToArc && donToArc.length > 0) {
                const byPD = {};
                donToArc.forEach(r => {
                    const fd = new Date((r.fecha || '') + 'T12:00:00');
                    if (isNaN(fd.getTime())) return;
                    const fy = fd.getFullYear(), fm = fd.getMonth(), fdia = fd.getDate();
                    const k = (fdia >= 15 ? new Date(fy, fm, 15) : new Date(fy, fm - 1, 15))
                        .toISOString().split('T')[0];
                    (byPD[k] = byPD[k] || []).push(r.id);
                });
                for (const [k, ids] of Object.entries(byPD)) {
                    const { error: _donErr } = await dbSoc.from('extras').update({ periodo: k }).in('id', ids);
                    if (_donErr) console.warn('[sb] cerrar donaciones:', _donErr.message);
                }
                _sbAudit('Cerrar donaciones del período', {
                    detalle: `${donToArc.length} aporte(s) de colecta marcados con su período al reiniciar anticipos`,
                    datos: { cantidad: donToArc.length }
                });
            }
            // 5. Llamar al GAS (archiva a Sheets y limpia la hoja)
            _invalidarTodosLosDatos(); // reinicio de anticipos afecta a todos los socios
            const gasRes = await _origFetch(url, options);
            // 6. Limpiar Supabase anticipos después de confirmar con GAS
            dbSoc.from('anticipos').delete().neq('id', '__never__')
                .then(() => { _sbHasAnticipos = false; localStorage.removeItem('_sb_ants_ok'); })
                .catch(e => console.error('[sb] error limpiando anticipos:', e));
            return gasRes;
        }

        // ── archivarAnticiposSocio → al marcar COBRADO: archivar los anticipos del socio
        //    a anticipos_historial y borrarlos de los activos (aparecen en "Anticipos Anteriores"). ──
        if (action === 'archivarAnticiposSocio') {
            const sid = String(body.socioId || body.id || '');
            if (!sid) return _mockOk({ status: 'error', message: 'socioId requerido' });
            try {
                const { data: activos } = await dbSoc.from('anticipos').select('*').eq('socio_id', sid);
                let n = 0;
                if (activos && activos.length > 0) {
                    const hoy = new Date().toISOString().substring(0, 10);
                    const mesLabel = new Date().toLocaleString('es-CL', { month: 'long', year: 'numeric' }).toUpperCase().replace(' ', '_');
                    const periodo = body.periodo || ('CIERRE_' + mesLabel);
                    const histRows = activos.map(a => ({
                        id: crypto.randomUUID(),
                        socio_id: a.socio_id,
                        socio_nombre: body.nombre || null,
                        fecha: a.fecha,
                        monto: Number(a.monto),
                        estado: 'ARCHIVADO',
                        uuid_ref: a.id,
                        responsable: a.responsable || null,
                        periodo: periodo,
                        fecha_archivo: hoy
                    }));
                    const { error: hErr } = await dbSoc.from('anticipos_historial').insert(histRows);
                    if (hErr) throw hErr;                       // si falla el archivado, NO borrar
                    n = histRows.length;
                    await dbSoc.from('anticipos').delete().eq('socio_id', sid);
                    // Archivar el desglose del socio: marcar cada retiro activo con la
                    // clave de su período (YYYY-MM-DD del inicio 15→14), consistente con
                    // reiniciarAnticipos y con lo que espera el selector del desglose.
                    // (El query de Supabase no tiene .catch, por eso await + revisión de error.)
                    const { data: dsgSoc } = await dbSoc.from('retiros_anticipos')
                        .select('id,fecha').is('periodo', null).eq('socio_id', sid);
                    if (dsgSoc && dsgSoc.length > 0) {
                        const byP = {};
                        dsgSoc.forEach(r => {
                            const fd = new Date((r.fecha || '') + 'T12:00:00');
                            if (isNaN(fd.getTime())) return;
                            const fy = fd.getFullYear(), fm = fd.getMonth(), fdia = fd.getDate();
                            const k = (fdia >= 15 ? new Date(fy, fm, 15) : new Date(fy, fm - 1, 15)).toISOString().split('T')[0];
                            (byP[k] = byP[k] || []).push(r.id);
                        });
                        for (const [k, ids] of Object.entries(byP)) {
                            const { error: rErr } = await dbSoc.from('retiros_anticipos').update({ periodo: k }).in('id', ids);
                            if (rErr) console.warn('[sb] archivar desglose socio:', rErr.message);
                        }
                    }
                }
                _sbAudit('Cobrado — Archivar anticipos del socio', {
                    idAfectado: sid,
                    detalle: `${n} anticipo(s) archivado(s) y borrado(s) al marcar cobrado${body.nombre ? ' — ' + body.nombre : ''}`,
                    datos: { socio_id: sid, cantidad: n }
                });
                return _mockOk({ status: 'success', archivados: n });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }

        // ── Estado de Cobros (cierres del mes) — sincronizado entre dispositivos ──
        // Se guarda una fila por socio en la tabla 'cierres_mes'. Al archivar el
        // mes (finalizar período) se limpia toda la tabla.
        if (action === 'getCierresMes') {
            try {
                const { data, error } = await dbSoc.from('cierres_mes').select('*');
                if (error) throw error;
                return _mockOk({ status: 'success', data: data || [] });
            } catch (e) { return _mockOk({ status: 'error', message: e.message, data: [] }); }
        }
        if (action === 'guardarCierreMes') {
            const sid = String(body.socioId || body.id || '');
            if (!sid) return _mockOk({ status: 'error', message: 'socioId requerido' });
            try {
                const row = {
                    socio_id: sid,
                    nombre: body.nombre || null,
                    a_pagar: Number(body.aPagar || 0),
                    remanente: Number(body.remanente || 0),
                    estado_cobro: body.estadoCobro || 'en_sobre',
                    fecha_cierre: body.fechaCierre || new Date().toISOString(),
                    actualizado_en: new Date().toISOString()
                };
                // Campos de la "foto" del mes (para Meses Anteriores). Opcionales.
                if (body.alcance !== undefined) row.alcance = Number(body.alcance || 0);
                if (body.saldoAnterior !== undefined) row.saldo_anterior = Number(body.saldoAnterior || 0);
                if (body.anticiposTotal !== undefined) row.anticipos_total = Number(body.anticiposTotal || 0);
                if (body.anticipos !== undefined) row.anticipos = Array.isArray(body.anticipos) ? body.anticipos : [];
                const { error } = await dbSoc.from('cierres_mes').upsert(row, { onConflict: 'socio_id' });
                if (error) throw error;
                return _mockOk({ status: 'success' });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }
        if (action === 'eliminarCierreMes') {
            const sid = String(body.socioId || body.id || '');
            if (!sid) return _mockOk({ status: 'error', message: 'socioId requerido' });
            try {
                const { error } = await dbSoc.from('cierres_mes').delete().eq('socio_id', sid);
                if (error) throw error;
                return _mockOk({ status: 'success' });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }
        if (action === 'limpiarCierresMes') {
            try {
                const { error } = await dbSoc.from('cierres_mes').delete().neq('socio_id', '__never__');
                if (error) throw error;
                return _mockOk({ status: 'success' });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }

        // ── Push del ADMIN: guardar/borrar suscripción (socio_id = 'ADMIN') ──
        if (action === 'savePushSub') {
            try {
                const sub = body.sub || {};
                if (!sub.endpoint) return _mockOk({ status: 'error', message: 'sin endpoint' });
                const { error } = await dbSoc.from('push_subscriptions').upsert({
                    id: crypto.randomUUID(),
                    socio_id: String(body.socioId || 'ADMIN'),
                    endpoint: sub.endpoint,
                    p256dh: (sub.keys && sub.keys.p256dh) || '',
                    auth: (sub.keys && sub.keys.auth) || '',
                    user_agent: body.ua || ''
                }, { onConflict: 'endpoint' });
                return _mockOk({ status: error ? 'error' : 'success', message: error && error.message });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }
        if (action === 'deletePushSub') {
            try { if (body.endpoint) await dbSoc.from('push_subscriptions').delete().eq('endpoint', body.endpoint); } catch (e) {}
            return _mockOk({ status: 'success' });
        }

        // ── Meses Anteriores: foto completa del mes cerrado por socio ──
        // Al finalizar el período se copia cierres_mes → cierres_mes_historial.
        if (action === 'archivarCierresMes') {
            const periodo = String(body.periodo || '').trim();
            if (!periodo) return _mockOk({ status: 'error', message: 'periodo requerido' });
            try {
                const { data: cm, error: e1 } = await dbSoc.from('cierres_mes').select('*');
                if (e1) throw e1;
                // Anticipos activos por socio (aún no archivados): completan la foto
                // del socio si el cierre no capturó su detalle (cierres viejos).
                const { data: ants } = await dbSoc.from('anticipos').select('socio_id, fecha, monto, responsable');
                const antBySocio = {};
                (ants || []).forEach(a => {
                    const k = String(a.socio_id);
                    if (!antBySocio[k]) antBySocio[k] = { total: 0, list: [] };
                    antBySocio[k].total += Number(a.monto || 0);
                    antBySocio[k].list.push({ fecha: a.fecha, monto: Number(a.monto || 0), responsable: a.responsable || '' });
                });
                const rows = (cm || []).map(c => {
                    const k = String(c.socio_id);
                    const ant = antBySocio[k];
                    const anticipos = (Array.isArray(c.anticipos) && c.anticipos.length) ? c.anticipos : (ant ? ant.list : []);
                    const anticiposTotal = c.anticipos_total != null ? Number(c.anticipos_total) : (ant ? ant.total : 0);
                    return {
                        socio_id: k,
                        periodo,
                        socio_nombre: c.nombre || null,
                        anticipos_total: anticiposTotal,
                        alcance: c.alcance != null ? Number(c.alcance) : null,
                        saldo_anterior: c.saldo_anterior != null ? Number(c.saldo_anterior) : null,
                        remanente: Number(c.remanente || 0),
                        a_pagar: Number(c.a_pagar || 0),
                        estado_cobro: c.estado_cobro || null,
                        anticipos: anticipos,
                        fecha_cierre: c.fecha_cierre || new Date().toISOString()
                    };
                });
                if (rows.length > 0) {
                    const { error: e2 } = await dbSoc.from('cierres_mes_historial').upsert(rows, { onConflict: 'socio_id,periodo' });
                    if (e2) throw e2;
                }
                _sbAudit('Archivar Meses Anteriores', { detalle: `Período ${periodo} · ${rows.length} socios`, datos: { periodo, socios: rows.length } });
                return _mockOk({ status: 'success', socios: rows.length });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }
        // Lista de períodos disponibles (con totales)
        if (action === 'getMesesAnteriores') {
            try {
                const { data, error } = await dbSoc.from('cierres_mes_historial')
                    .select('periodo, socio_id, anticipos_total, a_pagar, remanente, alcance, saldo_anterior, fecha_cierre');
                if (error) throw error;
                const byP = {};
                (data || []).forEach(r => {
                    const p = r.periodo || 'Sin período';
                    if (!byP[p]) byP[p] = { periodo: p, socios: 0, totalAnticipos: 0, totalAPagar: 0, ultimoCierre: null };
                    byP[p].socios++;
                    byP[p].totalAnticipos += Number(r.anticipos_total || 0);
                    byP[p].totalAPagar += Number(r.a_pagar || 0);
                    if (r.fecha_cierre && (!byP[p].ultimoCierre || r.fecha_cierre > byP[p].ultimoCierre)) byP[p].ultimoCierre = r.fecha_cierre;
                });
                return _mockOk({ status: 'success', data: Object.values(byP) });
            } catch (e) { return _mockOk({ status: 'error', message: e.message, data: [] }); }
        }
        // ── AUDITORÍA: lista real de acciones y filtrado EN LA BASE ──
        //
        // El filtro de acción era de mentira: `getAuditoria` trae las últimas
        // 1000 filas y el select filtraba sobre esas. Con 4.571 filas en la
        // tabla, elegir "Registrar Anticipo" mostraba 29 de 182 — y si además
        // se acotaba por fecha a un mes anterior, no mostraba NADA, aunque los
        // registros existieran. Ahora el filtro se aplica en la consulta.
        //
        // Normaliza una fila de `auditoria` al formato que espera la pantalla.
        const _audNorm = r => ({
            fecha: r.created_at,
            usuario: r.usuario || '',
            accion: r.accion || '',
            detalle: (r.datos_extra && r.datos_extra.detalle) || '',
            idAfectado: (r.datos_extra && r.datos_extra.id_afectado) || r.folio || '',
            _fuente: 'supabase',
            _extra: r.datos_extra || {},
            _antes: r.snapshot_antes,
            _despues: r.snapshot_despues,
            area: r.area || ''
        });

        if (action === 'getAuditoriaAcciones') {
            try {
                // Supabase corta en 1000 por consulta: se pagina hasta el final.
                const cuenta = {};
                for (let desde = 0; ; desde += 1000) {
                    const { data, error } = await dbSoc.from('auditoria')
                        .select('accion').range(desde, desde + 999);
                    if (error) throw error;
                    (data || []).forEach(r => { const a = r.accion || ''; if (a) cuenta[a] = (cuenta[a] || 0) + 1; });
                    if (!data || data.length < 1000) break;
                }
                const lista = Object.entries(cuenta)
                    .map(([accion, n]) => ({ accion, n }))
                    .sort((a, b) => a.accion.localeCompare(b.accion, 'es'));
                return _mockOk({ status: 'success', data: lista });
            } catch (e) { return _mockOk({ status: 'error', message: e.message, data: [] }); }
        }

        if (action === 'getAuditoriaFiltrada') {
            try {
                let q = dbSoc.from('auditoria')
                    .select('id, usuario, accion, area, folio, snapshot_antes, snapshot_despues, datos_extra, created_at')
                    .order('created_at', { ascending: false })
                    .limit(Math.min(parseInt(body?.limit || 0) || 3000, 5000));
                if (body?.accion)  q = q.eq('accion', body.accion);
                if (body?.usuario) q = q.ilike('usuario', '%' + body.usuario + '%');
                if (body?.desde)   q = q.gte('created_at', body.desde + 'T00:00:00');
                if (body?.hasta)   q = q.lte('created_at', body.hasta + 'T23:59:59.999');
                const { data, error } = await q;
                if (error) throw error;
                return _mockOk({ status: 'success', data: (data || []).map(_audNorm) });
            } catch (e) { return _mockOk({ status: 'error', message: e.message, data: [] }); }
        }

        // ── getSobresPendientes → quién no ha retirado su sobre ──
        //
        // Se lee del HISTORIAL, no de `cierres_mes`: esa tabla se vacía al
        // reiniciar el período, así que apenas se cierra el mes se perdía de
        // vista quién tenía plata sin retirar. El historial no se vacía.
        if (action === 'getSobresPendientes') {
            try {
                const { data, error } = await dbSoc.from('cierres_mes_historial')
                    .select('periodo, socio_id, socio_nombre, a_pagar, remanente, fecha_cierre, estado_cobro')
                    .eq('estado_cobro', 'en_sobre')
                    .order('fecha_cierre', { ascending: false });
                if (error) throw error;
                // Un sobre de $0 no es un sobre: no hay nada que retirar.
                const filas = (data || []).filter(r => Number(r.a_pagar || 0) > 0);
                return _mockOk({ status: 'success', data: filas });
            } catch (e) { return _mockOk({ status: 'error', message: e.message, data: [] }); }
        }

        // ── marcarSobreRetirado → el socio vino a buscar su sobre ──
        if (action === 'marcarSobreRetirado') {
            const sid = String(body.socioId || '');
            const per = String(body.periodo || '');
            if (!sid || !per) return _mockOk({ status: 'error', message: 'faltan datos' });
            try {
                const { error } = await dbSoc.from('cierres_mes_historial')
                    .update({ estado_cobro: body.deshacer ? 'en_sobre' : 'cobrado' })
                    .eq('socio_id', sid).eq('periodo', per);
                if (error) throw error;
                _sbAudit(body.deshacer ? 'Sobre vuelve a pendiente' : 'Sobre retirado', {
                    idAfectado: sid,
                    detalle: `${body.nombre || sid} — ${per}`,
                    datos: { socio_id: sid, periodo: per, deshacer: !!body.deshacer }
                });
                return _mockOk({ status: 'success' });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }

        // ── marcarSobresRetiradosPeriodo → «todos retiraron su sobre» ──
        // Cambia de una vez los sobres pendientes (los socios enviados) de un
        // período a «cobrado». Con `deshacer`, los devuelve a «en_sobre». Solo
        // toca filas que estén en el estado de partida, y deja en la auditoría
        // la lista de socios y montos.
        if (action === 'marcarSobresRetiradosPeriodo') {
            const per = String(body.periodo || '');
            const ids = (body.socios || []).map(s => String(s.id)).filter(Boolean);
            if (!per || !ids.length) return _mockOk({ status: 'error', message: 'faltan datos' });
            const desde = body.deshacer ? 'cobrado' : 'en_sobre', hacia = body.deshacer ? 'en_sobre' : 'cobrado';
            try {
                let cantidad = 0;
                for (let i = 0; i < ids.length; i += 100) {
                    const { data, error } = await dbSoc.from('cierres_mes_historial')
                        .update({ estado_cobro: hacia })
                        .eq('periodo', per).eq('estado_cobro', desde).in('socio_id', ids.slice(i, i + 100))
                        .select('socio_id');
                    if (error) throw error;
                    cantidad += (data || []).length;
                }
                const total = (body.socios || []).reduce((s, x) => s + (Number(x.monto) || 0), 0);
                _sbAudit(body.deshacer ? 'Sobres vuelven a pendiente (todos)' : 'Sobres retirados (todos)', {
                    detalle: `${per} · ${cantidad} sobre(s)` + (total ? ` · $${total.toLocaleString('es-CL')}` : ''),
                    datos: { periodo: per, cantidad, socios: (body.socios || []).map(s => ({ id: s.id, nombre: s.nombre, monto: s.monto })) }
                });
                return _mockOk({ status: 'success', cantidad });
            } catch (e) { return _mockOk({ status: 'error', message: e.message }); }
        }

        // Detalle de todos los socios de un período
        if (action === 'getMesAnteriorDetalle') {
            const periodo = String(body.periodo || '').trim();
            if (!periodo) return _mockOk({ status: 'error', message: 'periodo requerido', data: [] });
            try {
                // Foto del período + nómina COMPLETA de socios: se muestran todos,
                // tengan o no anticipos ese mes.
                const [histRes, sociosRes] = await Promise.all([
                    dbSoc.from('cierres_mes_historial').select('*').eq('periodo', periodo),
                    dbSoc.from('socios').select('id, nombre, apellido, area')
                ]);
                if (histRes.error) throw histRes.error;
                const histMap = {};
                (histRes.data || []).forEach(h => { histMap[String(h.socio_id)] = h; });

                const mapRow = (sid, h, nombre, area) => ({
                    socioId: sid,
                    nombre: nombre || (h && h.socio_nombre) || sid,
                    area: area || (h && h.area) || '',
                    anticiposTotal: h ? Number(h.anticipos_total || 0) : 0,
                    alcance: h && h.alcance != null ? Number(h.alcance) : null,
                    saldoAnterior: h && h.saldo_anterior != null ? Number(h.saldo_anterior) : null,
                    remanente: h && h.remanente != null ? Number(h.remanente) : null,
                    aPagar: h && h.a_pagar != null ? Number(h.a_pagar) : null,
                    estadoCobro: (h && h.estado_cobro) || '',
                    anticipos: (h && Array.isArray(h.anticipos)) ? h.anticipos : [],
                    fechaCierre: (h && h.fecha_cierre) || null,
                    reconstruido: !!(h && h.reconstruido),
                    conDatos: !!h
                });

                const rows = [];
                const usados = new Set();
                (sociosRes.data || []).forEach(s => {
                    const sid = String(s.id);
                    usados.add(sid);
                    rows.push(mapRow(sid, histMap[sid], (s.nombre + ' ' + (s.apellido || '')).trim(), s.area));
                });
                // Socios que estaban en el histórico pero ya no en la nómina actual
                (histRes.data || []).forEach(h => {
                    const sid = String(h.socio_id);
                    if (!usados.has(sid)) rows.push(mapRow(sid, h, h.socio_nombre || sid, h.area || ''));
                });
                rows.sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));

                // Total recaudado del período (de Carpetas / periodos_archivados).
                let totalRecaudado = null, totalPuntos = null, rangoPeriodo = null;
                try {
                    // Mes canónico (YYYY-MM) del período pedido, según el nombre.
                    const _mesesL = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
                    const sName = String(periodo || '').toLowerCase();
                    const y = (sName.match(/\b(20\d{2})\b/) || [])[1];
                    let mo = null;
                    const num = sName.match(/20\d{2}[-\/](\d{1,2})/);
                    if (num) mo = parseInt(num[1], 10);
                    else for (let i = 0; i < 12; i++) if (sName.includes(_mesesL[i])) { mo = i + 1; break; }
                    const canon = (y && mo) ? (y + '-' + String(mo).padStart(2, '0')) : null;
                    if (canon) {
                        const { data: parc } = await dbSoc.from('periodos_archivados').select('fecha_inicio, fecha_fin, datos');
                        const match = (parc || []).find(p => String(p.fecha_fin || '').slice(0, 7) === canon);
                        if (match && match.datos) {
                            const parseNum = v => { const n = Number(String(v == null ? '' : v).replace(/[^0-9]/g, '')); return isFinite(n) && n > 0 ? n : null; };
                            totalRecaudado = parseNum(match.datos.totalRec);
                            totalPuntos = parseNum(match.datos.totalPtos);
                            rangoPeriodo = { inicio: match.fecha_inicio, fin: match.fecha_fin };
                        }
                    }
                } catch (e) {}

                return _mockOk({ status: 'success', data: rows, totalRecaudado, totalPuntos, rangoPeriodo });
            } catch (e) { return _mockOk({ status: 'error', message: e.message, data: [] }); }
        }

        // ── reiniciarExtras → archivar en GAS y limpiar Supabase ──────
        if (action === 'reiniciarExtras') {
            _invalidarTodosLosDatos();
            _sbAudit('Reiniciar Extras', {
                detalle: 'Extras del período limpiados'
            });
            dbSoc.from('extras').delete().neq('id', '__never__')
                .then(() => console.log('[supabase-config] extras limpiados de Supabase'))
                .catch(e => console.error('[supabase-config] error limpiando extras:', e));
            return _origFetch(url, options);
        }

        // ── actualizarAnticipo → Supabase primario, GAS respaldo en segundo plano ──
        if (action === 'actualizarAnticipo') {
            _invalidarTodosLosDatos();
            const updData = {
                fecha: body.fecha,
                monto: Number(body.monto || 0),
                responsable: ((body.responsable || '') + (body.areaResponsable ? ' ' + body.areaResponsable : '')).trim()
            };
            // De quién es el anticipo. No venía en el cuerpo, así que se lee de
            // la propia fila ANTES de actualizarla: sin esto la auditoría decía
            // "Actualizar Anticipo · Fecha · Monto" sin nombrar al socio, que es
            // justo el dato que hace falta para revisar un movimiento.
            let _aaSocioId = body.socioId || body.socio_id || '';
            let _aaNombre  = body.socioNombre || body.nombre || '';
            try {
                if (!_aaSocioId || !_aaNombre) {
                    const { data: prev } = await dbSoc.from('anticipos')
                        .select('socio_id').eq('id', body.uuid).limit(1);
                    if (prev && prev[0]) _aaSocioId = _aaSocioId || prev[0].socio_id;
                }
                if (_aaSocioId && !_aaNombre) {
                    const { data: soc } = await dbSoc.from('socios')
                        .select('nombre, apellido').eq('id', _aaSocioId).limit(1);
                    if (soc && soc[0]) _aaNombre = `${soc[0].nombre || ''} ${soc[0].apellido || ''}`.trim();
                }
            } catch (e) { /* si no se puede resolver, igual se audita lo demás */ }
            _sbAudit('Actualizar Anticipo', {
                detalle: `${_aaNombre ? 'Socio: ' + _aaNombre + ' | ' : ''}Fecha: ${body.fecha} | Monto: $${Number(body.monto || 0).toLocaleString('es-CL')}`,
                idAfectado: body.uuid,
                datos: { uuid: body.uuid, socio_id: _aaSocioId || undefined, nombre: _aaNombre || undefined, ...updData }
            });
            const { error: sbErr } = await dbSoc.from('anticipos').update(updData).eq('id', body.uuid);
            if (sbErr) {
                console.error('[sb] actualizarAnticipo error:', sbErr.message);
                return _origFetch(url, options); // fallback a GAS si Supabase falla
            }
            _origFetch(url, options).catch(() => {}); // sync GAS en segundo plano
            return _mockOk({ status: 'success', message: 'Anticipo actualizado en Supabase' });
        }

        // ── getSaldosAnterioresTodos → todo el historial (para agrupar por período) ──
        if (action === 'getSaldosAnterioresTodos') {
            const { data, error } = await dbSoc.from('saldos_anteriores_hist')
                .select('*').order('guardado_en', { ascending: false }).limit(3000);
            if (error) return _mockOk({ status: 'success', data: [] });
            return _mockOk({ status: 'success', data: data || [] });
        }

        // ── getSaldosAnterioresHist → historial de saldos anteriores de un socio ──
        if (action === 'getSaldosAnterioresHist') {
            const sid = String(body.socioId || body.id || '');
            if (!sid) return _mockOk({ status: 'success', data: [] });
            const { data, error } = await dbSoc.from('saldos_anteriores_hist')
                .select('*').eq('socio_id', sid)
                .order('guardado_en', { ascending: false }).limit(300);
            if (error) return _mockOk({ status: 'success', data: [] });
            return _mockOk({ status: 'success', data: data || [] });
        }

        // ── registrarSaldoAnterior → actualizar saldos_socio en Supabase (primario) ──
        if (action === 'registrarSaldoAnterior') {
            const id = String(body.id || '');
            const monto = Number(body.monto || 0);
            const nombre = body.nombre || '';
            // Valor anterior (para el historial): de la caché si está disponible
            const _prevSaldo = (_saldosCache && _saldosCache[id] != null) ? Number(_saldosCache[id]) : null;
            _invalidarDatosSocio(id);
            if (_saldosCache) _saldosCache[id] = monto; // actualizar caché en memoria
            if (id) {
                const { error: sbErr } = await dbSoc.from('saldos_socio').upsert(
                    { id, nombre, monto, updated_at: new Date().toISOString() },
                    { onConflict: 'id' }
                );
                if (!sbErr) {
                    // Historial append-only: nunca se borra, queda con fecha de guardado
                    dbSoc.from('saldos_anteriores_hist').insert({
                        id: (crypto && crypto.randomUUID) ? crypto.randomUUID() : ('SAH-' + Date.now()),
                        socio_id: id, socio_nombre: nombre, monto,
                        monto_anterior: _prevSaldo,
                        // 'restaurado' cuando se reutiliza un saldo del propio
                        // historial: así en la lista se distingue de un monto
                        // escrito a mano.
                        origen: body.origen || 'manual',
                        responsable: body.responsable || null
                    }).then(() => {}, () => {});
                    _sbAudit('Registrar Saldo Anterior', {
                        detalle: `Socio: ${nombre} | Monto: $${monto.toLocaleString('es-CL')}`,
                        idAfectado: id,
                        datos: { socio_id: id, nombre, monto }
                    });
                    _origFetch(url, options).catch(() => {}); // sync GAS en segundo plano
                    return _mockOk({ status: 'success', message: 'Saldo actualizado en Supabase' });
                }
                console.error('[sb] error upsert saldos_socio:', sbErr.message);
            }
            return _origFetch(url, options); // fallback a GAS
        }

        // ── procesarCierreMensual → GAS hace el cierre; sincronizar saldos + anticipos a Supabase ──
        if (action === 'procesarCierreMensual') {
            // Archivar anticipos activos a historial antes del cierre
            const { data: activosCierre } = await dbSoc.from('anticipos').select('*');
            if (activosCierre && activosCierre.length > 0) {
                const hoy = new Date().toISOString().substring(0, 10);
                const mesLabel = new Date().toLocaleString('es-CL', { month: 'long', year: 'numeric' }).toUpperCase().replace(' ', '_');
                const histRows = activosCierre.map(a => ({
                    id: crypto.randomUUID(),
                    socio_id: a.socio_id,
                    fecha: a.fecha,
                    monto: Number(a.monto),
                    estado: 'ARCHIVADO',
                    uuid_ref: a.id,
                    responsable: a.responsable || null,
                    periodo: `CIERRE_${mesLabel}`,
                    fecha_archivo: hoy
                }));
                const { error: _hErr } = await dbSoc.from('anticipos_historial').insert(histRows);
                if (_hErr) console.error('[sb] error archivando anticipos en cierre:', _hErr.message);
            }

            const saldos = body.nuevosSaldosAnteriores || [];
            _sbAudit('Cierre Mensual', {
                detalle: `${activosCierre?.length || 0} anticipos archivados | ${saldos.length} saldos actualizados`,
                datos: { anticipos_archivados: activosCierre?.length || 0, saldos_actualizados: saldos.length }
            });

            const gasRes = await _origFetch(url, options);

            // Limpiar anticipos activos de Supabase
            dbSoc.from('anticipos').delete().neq('id', '__never__')
                .then(({ error }) => { if (error) console.error('[sb] error limpiando anticipos tras cierre:', error.message); });

            // Sincronizar nuevos saldos anteriores a Supabase
            if (saldos.length > 0) {
                // Leer los saldos previos ANTES de sobreescribir, para el historial
                const { data: _prevSaldos } = await dbSoc.from('saldos_socio').select('id, monto');
                const _prevMap = {}; (_prevSaldos || []).forEach(s => { _prevMap[String(s.id)] = Number(s.monto); });
                const rows = saldos.map(s => ({
                    id: String(s.id),
                    nombre: s.nombre || '',
                    monto: Number(s.monto || 0),
                    updated_at: new Date().toISOString()
                }));
                dbSoc.from('saldos_socio').upsert(rows, { onConflict: 'id' })
                    .then(() => console.log('[sb] saldos sincronizados al cierre mensual'))
                    .catch(e => console.error('[sb] error sinc. saldos cierre:', e));
                // Historial append-only del saldo anterior de cada socio (con fecha)
                const histRows = saldos.map(s => ({
                    id: (crypto && crypto.randomUUID) ? crypto.randomUUID() : ('SAH-' + Date.now() + '-' + String(s.id)),
                    socio_id: String(s.id), socio_nombre: s.nombre || '',
                    monto: Number(s.monto || 0), monto_anterior: (_prevMap[String(s.id)] != null ? _prevMap[String(s.id)] : null),
                    periodo: `CIERRE_${mesLabel}`, origen: 'cierre_masivo'
                }));
                if (histRows.length) dbSoc.from('saldos_anteriores_hist').insert(histRows).then(() => {}, () => {});
            }

            return gasRes;
        }

        // ── updateSocio con Puntos → actualizar socios.puntos (misma tabla que lee propi.solicitada) ─
        // ── ALTA / EDICIÓN / BAJA DE SOCIOS ──
        //
        // Estas tres acciones NO tenían handler: se iban derecho al GAS (la
        // planilla). Pero la lista de socios se LEE de Supabase, y el sync de
        // vuelta (`_seedSociosToSupabase`) es un upsert que solo agrega y
        // actualiza — nunca borra. Resultado: borrar un socio no se veía nunca,
        // y editarlo solo se reflejaba cuando el sync lo traía de vuelta.
        // Tampoco quedaba nada en Auditoría, por eso no había ni un solo
        // registro de "Eliminar Socio" en todo el historial.

        // ── deleteSocio ──
        // Si el socio no tiene NINGÚN movimiento, se borra de verdad. Si tiene
        // historial (anticipos, cierres, desglose…), borrarlo dejaría esos
        // registros sin dueño: en ese caso se DESACTIVA, desaparece de las
        // listas y el historial queda intacto. El aviso dice cuál de las dos
        // cosas pasó, para no dar por borrado algo que sigue ahí.
        if (action === 'deleteSocio') {
            const sid = String(body.socioId || body.id || '');
            if (!sid) return _mockOk({ status: 'error', message: 'Falta el socio' });
            try {
                const socRes = await dbSoc.from('socios').select('nombre, apellido').eq('id', sid).limit(1);
                const soc = (socRes.data || [])[0] || {};
                const nombre = `${soc.nombre || ''} ${soc.apellido || ''}`.trim() || sid;

                const tablas = ['anticipos', 'extras', 'retiros_anticipos', 'anticipos_historial',
                                'cierres_mes', 'cierres_mes_historial', 'saldos_socio', 'dias_pt'];
                let movimientos = 0;
                const detalleTablas = {};
                for (const t of tablas) {
                    const col = (t === 'saldos_socio') ? 'id' : 'socio_id';
                    const { count } = await dbSoc.from(t).select('*', { count: 'exact', head: true }).eq(col, sid);
                    if (count) { movimientos += count; detalleTablas[t] = count; }
                }

                let modo = (movimientos === 0) ? 'eliminado' : 'desactivado';

                // EL RESPALDO VA ANTES DE TOCAR NADA. Si se tomara después,
                // en el caso de borrado de verdad ya no habría qué fotografiar.
                let respaldado = false;
                if (typeof elim_guardar === 'function') {
                    try { respaldado = await elim_guardar(sid, modo); } catch (e) { respaldado = false; }
                }
                // Sin respaldo no se borra lo que no se puede recuperar. Un
                // socio con movimientos solo se desactiva, así que ahí se puede
                // seguir; uno sin movimientos desaparecería para siempre.
                if (!respaldado && modo === 'eliminado') {
                    return _mockOk({ status: 'error',
                        message: 'No se pudo guardar el respaldo del socio, así que no se eliminó. '
                               + 'Si falta la tabla, aplica migracion-socios-eliminados.sql en Supabase.' });
                }

                if (movimientos === 0) {
                    const { error } = await dbSoc.from('socios').delete().eq('id', sid);
                    if (error) throw error;
                    modo = 'eliminado';
                } else {
                    const { error } = await dbSoc.from('socios').update({ activo: false }).eq('id', sid);
                    if (error) throw error;
                    modo = 'desactivado';
                }
                _sbAudit('Eliminar Socio', {
                    idAfectado: sid,
                    detalle: `Socio: ${nombre} | ${modo === 'eliminado'
                        ? 'eliminado (sin movimientos)'
                        : 'desactivado — conserva ' + movimientos + ' registro(s) de historial'}`,
                    datos: { socio_id: sid, nombre, modo, movimientos, tablas: detalleTablas, respaldado }
                });
                _origFetch(url, options).catch(() => {});   // la planilla, en segundo plano
                return _mockOk({ status: 'success', modo, movimientos, nombre, respaldado });
            } catch (e) {
                console.error('[sb] deleteSocio:', e.message);
                return _origFetch(url, options);           // si Supabase falla, que lo intente el GAS
            }
        }

        // ── updateSocio general (no solo Puntos) ──
        if (action === 'updateSocio' && body.updates && body.updates.Puntos === undefined) {
            const sid = String(body.socioId || '');
            const u = body.updates || {};
            const upd = {};
            if (u.Nombre            !== undefined) upd.nombre              = u.Nombre || '';
            if (u.Apellido          !== undefined) upd.apellido            = u.Apellido || '';
            if (u.Area              !== undefined) upd.area                = u.Area || '';
            if (u.TipoContrato      !== undefined) upd.contrato            = u.TipoContrato || '';
            if (u.FechaIngreso      !== undefined) upd.fecha_ingreso       = u.FechaIngreso || null;
            if (u.FechaInicioPuntos !== undefined) upd.fecha_inicio_puntos = u.FechaInicioPuntos || null;
            if (sid && Object.keys(upd).length) {
                try {
                    const { error } = await dbSoc.from('socios').update(upd).eq('id', sid);
                    if (error) throw error;
                    _invalidarDatosSocio(sid);
                    _sbAudit('Editar Socio', {
                        idAfectado: sid,
                        detalle: `Socio: ${(u.Nombre || '') + ' ' + (u.Apellido || '')}`.trim()
                               + ` | ${Object.keys(upd).join(', ')}`,
                        datos: { socio_id: sid, nombre: `${u.Nombre || ''} ${u.Apellido || ''}`.trim(), cambios: upd }
                    });
                } catch (e) { console.error('[sb] updateSocio:', e.message); }
            }
            return _origFetch(url, options);   // la planilla manda su copia igual
        }

        if (action === 'updateSocio' && body.updates && body.updates.Puntos !== undefined) {
            const socioId = String(body.socioId || '');
            if (socioId) {
                if (!navigator.onLine) {
                    _opGuardar('puntos', { socioId, puntos: Number(body.updates.Puntos) });
                    return _mockOk({ status: 'success', message: 'offline' });
                }
                _origFetch(`${_SB_URL_SOC}/rest/v1/socios?id=eq.${encodeURIComponent(socioId)}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', 'apikey': _SB_KEY_SOC, 'Authorization': 'Bearer ' + _SB_KEY_SOC, 'Prefer': 'return=minimal' },
                    body: JSON.stringify({ puntos: Number(body.updates.Puntos) })
                }).catch(() => { _opGuardar('puntos', { socioId, puntos: Number(body.updates.Puntos) }); });
            }
            return _origFetch(url, options);
        }

        // ── guardarBatchDiasPartTime / guardarDiasPartTime → GAS primero + Supabase ──
        if (action === 'guardarBatchDiasPartTime' || action === 'guardarDiasPartTime') {
            const gasRes = await _origFetch(url, options);
            const periodo = _periodoActualDiasPt();
            if (action === 'guardarDiasPartTime') {
                // upsert por socio_id (UNIQUE): reemplaza días por el nuevo estado.
                // Reset (dias: []) mantiene la fila con array vacío → la lectura lo cuenta
                // como "sin días" y evita que GAS lo vuelva a agregar en background.
                try {
                    await dbSoc.from('dias_pt').upsert(
                        { socio_id: String(body.id), dias: body.dias || [], periodo },
                        { onConflict: 'socio_id' }
                    );
                } catch(e) { console.warn('[SB-DIAS-PT] upsert error:', e.message); }
            } else {
                // guardarBatchDiasPartTime: fire-and-forget, merge con días existentes
                Promise.resolve().then(async () => {
                    try {
                        const socioItems = body.socios || [];
                        const diasNuevos = body.dias || [];
                        for (const s of socioItems) {
                            const { data: ex } = await dbSoc.from('dias_pt').select('dias').eq('socio_id', String(s.id)).maybeSingle();
                            const diasExistentes = (ex && Array.isArray(ex.dias)) ? ex.dias : [];
                            const merged = [...new Set([...diasExistentes, ...diasNuevos])].sort();
                            await dbSoc.from('dias_pt').upsert(
                                { socio_id: String(s.id), dias: merged, periodo },
                                { onConflict: 'socio_id' }
                            );
                        }
                    } catch(e) { console.warn('[SB-DIAS-PT] batch error:', e.message); }
                });
            }
            return gasRes;
        }

        // ── getAllDataDesdeSheets → leer anticipos y extras desde Supabase ──
        if (action === 'getAllDataDesdeSheets') {
            try {
                const [antRes, extRes] = await Promise.all([
                    dbSoc.from('anticipos').select('id, socio_id, fecha, monto, responsable'),
                    dbSoc.from('extras').select('id, socio_id, fecha, tipo, monto, detalle')
                ]);
                if (antRes.error) throw antRes.error;
                const anticipos = {};
                (antRes.data || []).forEach(a => {
                    const id = String(a.socio_id);
                    if (!anticipos[id]) anticipos[id] = [];
                    anticipos[id].push({
                        fecha: a.fecha,
                        cantidad: Number(a.monto),
                        monto: Number(a.monto),
                        uuid: a.id,          // UUID Supabase para edición/borrado
                        responsable: a.responsable || ''
                    });
                });
                const extras = {};
                (extRes.data || []).forEach(e => {
                    const id = String(e.socio_id);
                    if (!extras[id]) extras[id] = [];
                    extras[id].push({
                        fecha: e.fecha,
                        tipo: e.tipo || '',
                        monto: Number(e.monto),
                        detalle: e.detalle || '',
                        uuid: e.id
                    });
                });
                console.log('[SB] getAllDataDesdeSheets → anticipos:', Object.keys(anticipos).length, 'socios | extras:', Object.keys(extras).length, 'socios');
                // Si Supabase está vacío → puede ser (a) archivado [modo Supabase ya
                // activo → NO re-migrar, así los cobrados no reaparecen] o (b) primera
                // vez / pre-migración → traer de GAS y migrar una sola vez.
                if (Object.keys(anticipos).length === 0 && Object.keys(extras).length === 0) {
                    let modoSb = _antModoSupabase;
                    if (!modoSb) {
                        try {
                            const { data: mk, error: mkErr } = await dbSoc.from('config_sistema').select('valor').eq('clave', 'anticipos_modo_supabase').maybeSingle();
                            if (mkErr) throw mkErr;
                            if (mk && mk.valor === '1') { modoSb = true; _antModoSupabase = true; try { localStorage.setItem('_ant_modo_sb', '1'); } catch(e) {} }
                        } catch(e) {
                            // Si NO se pudo leer la marca, se asume que sí estamos en
                            // modo Supabase. Antes se asumía lo contrario y se
                            // re-migraba todo desde Sheets: el 16/09 eso resucitó las
                            // 43 donaciones ya archivadas y 23 ausencias, al iniciar
                            // sesión. Equivocarse hacia "no migrar" no rompe nada —los
                            // datos se leen igual del GAS esa sesión—; equivocarse
                            // hacia "migrar" revive lo que se archivó a propósito.
                            console.warn('[SB] no se pudo leer el modo Supabase → NO se re-migra:', e.message);
                            modoSb = true;
                        }
                    }
                    if (modoSb) {
                        // Vacío real (archivado): no resucitar desde Sheets.
                        _allDataCache = { anticipos: {}, extras: {}, ts: Date.now() };
                        return _mockOk({ status: 'success', anticipos: {}, extras: {} });
                    }
                    console.log('[SB] Supabase vacío (sin inicializar) → GAS + auto-migración');
                    let gasJson = null;
                    try {
                        const gasResp = await _origFetch(url, options);
                        gasJson = await gasResp.json();
                    } catch(e) { console.warn('[SB] GAS error:', e.message); }
                    if (gasJson && gasJson.status === 'success') {
                        // Guardar GAS data en caché para que getDatosSocio sea instantáneo
                        _allDataCache = { anticipos: gasJson.anticipos || {}, extras: gasJson.extras || {}, ts: Date.now() };
                        _migrarGasASupabase(gasJson); // no-await: segundo plano
                        _marcarModoSupabase();         // ya se gestiona en Supabase
                    }
                    return _mockOk(gasJson || { status: 'error', message: 'Sin datos' });
                }
                // Supabase tiene datos → poblar caché rápida y marcar flags
                _allDataCache = { anticipos, extras, ts: Date.now() };
                if (!_sbHasAnticipos) { _sbHasAnticipos = true; localStorage.setItem('_sb_ants_ok', '1'); }
                _marcarModoSupabase();
                // Formato idéntico al que devuelve GAS: { status, anticipos, extras }
                return _mockOk({ status: 'success', anticipos, extras });
            } catch(e) {
                console.warn('[SB] getAllDataDesdeSheets fallback a GAS:', e.message);
            }
        }

        // ── getConfig: leer configuración del sistema desde Supabase ──
        if (action === 'getConfig') {
            try {
                const { data, error } = await dbSoc.from('config_sistema').select('clave, valor');
                if (error) throw error;
                const cfg = {};
                (data || []).forEach(r => { cfg[r.clave] = r.valor; });
                return _mockOk({ status: 'success', data: cfg });
            } catch(e) {
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // ── setConfig: guardar clave/valor en config_sistema ──────────
        if (action === 'setConfig') {
            try {
                const { error } = await dbSoc.from('config_sistema').upsert(
                    { clave: body.clave, valor: String(body.valor || ''), updated_at: new Date().toISOString() },
                    { onConflict: 'clave' }
                );
                if (error) throw error;
                // Auditar cambio de config — NUNCA registrar el valor de PIN o clave
                if (body.clave === 'pin') {
                    _sbAudit('Cambiar PIN Global', { detalle: 'PIN global del sistema actualizado', datos: { clave: 'pin' } });
                } else if (body.clave === 'clave_recup') {
                    _sbAudit('Cambiar Clave Recuperación', { detalle: 'Clave de recuperación del sistema actualizada', datos: { clave: 'clave_recup' } });
                } else {
                    _sbAudit('Actualizar Configuración', { detalle: `Parámetro "${body.clave}" actualizado`, datos: { clave: body.clave } });
                }
                return _mockOk({ status: 'success' });
            } catch(e) {
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // ── setCredencial: guardar PIN personal de responsable en Supabase ──
        if (action === 'setCredencial') {
            try {
                const { error } = await dbSoc.from('responsable_creds').upsert(
                    { ini: body.ini, area: body.area, pin: String(body.pin || ''), updated_at: new Date().toISOString() },
                    { onConflict: 'ini,area' }
                );
                if (error) throw error;
                // Auditar — NUNCA registrar el valor del PIN
                _sbAudit('Cambiar PIN Personal', {
                    detalle: `PIN personal actualizado para ${body.ini} (${body.area})`,
                    datos: { ini: body.ini, area: body.area }
                });
                return _mockOk({ status: 'success' });
            } catch(e) {
                console.warn('[SB-CREDS] setCredencial error:', e.message);
                return _origFetch(url, options); // fallback a GAS
            }
        }

        // ── deleteCredencial: eliminar PIN personal de responsable ────
        if (action === 'deleteCredencial') {
            try {
                const { error } = await dbSoc.from('responsable_creds')
                    .delete().eq('ini', body.ini).eq('area', body.area);
                if (error) throw error;
                _sbAudit('Eliminar Credencial', {
                    detalle: `Credencial eliminada para ${body.ini} (${body.area})`,
                    datos: { ini: body.ini, area: body.area }
                });
                return _mockOk({ status: 'success' });
            } catch(e) {
                console.warn('[SB-CREDS] deleteCredencial error:', e.message);
                return _origFetch(url, options); // fallback a GAS
            }
        }

        // ── getHistorialAnticiposSocio → leer anticipos archivados desde Supabase ──
        if (action === 'getHistorialAnticiposSocio') {
            const idSocio = String(body.idSocio || '');
            const nombreSocio = String(body.nombreSocio || '');
            try {
                const { data, error } = await dbSoc.from('anticipos_historial')
                    .select('socio_id, fecha, monto, estado, responsable, periodo')
                    .eq('socio_id', idSocio)
                    .order('fecha', { ascending: false });
                if (error) throw error;

                if (!data || data.length === 0) {
                    // Sin datos en Supabase → intentar GAS (historial antiguo en Sheets)
                    return _origFetch(url, options);
                }

                // Agrupar por periodo → formato tab = Anticipos_MES_AÑO
                const grupos = {};
                data.forEach(r => {
                    // periodo viene como CIERRE_JUNIO_2026 → tab = Anticipos_JUNIO_2026
                    const tab = (r.periodo || 'SIN_PERIODO').replace(/^CIERRE_/, 'Anticipos_');
                    if (!grupos[tab]) grupos[tab] = [];
                    grupos[tab].push({
                        tab,
                        idSocio: r.socio_id,
                        nombre: nombreSocio,
                        fecha: r.fecha || '',
                        monto: Number(r.monto || 0),
                        estado: r.estado || '',
                        responsable: r.responsable || '',
                        areaResponsable: ''
                    });
                });

                const resultado = Object.entries(grupos)
                    .map(([tab, registros]) => ({ tab, registros }))
                    .sort((a, b) => b.tab.localeCompare(a.tab));

                console.log('[SB] getHistorialAnticiposSocio →', resultado.length, 'períodos para', idSocio);
                return _mockOk({ status: 'success', data: resultado });
            } catch(e) {
                console.warn('[SB] getHistorialAnticiposSocio fallback GAS:', e.message);
                return _origFetch(url, options);
            }
        }

        // ── guardarRutSocio → actualizar el RUT del socio ──
        if (action === 'guardarRutSocio') {
            const _sid = body.socioId || body.id || '';
            const _rut = (body.rut || '').trim();
            if (!_sid) return _mockOk({ status: 'error', message: 'socioId requerido' });
            try {
                const { error } = await dbSoc.from('socios').update({ rut: _rut || null }).eq('id', _sid);
                if (error) throw error;
                _sbAudit('Registrar RUT', {
                    idAfectado: _sid,
                    detalle: _rut ? `RUT guardado desde Gestión: ${_rut}` : 'RUT eliminado desde Gestión',
                    datos: { socio_id: _sid, rut: _rut }
                });
                return _mockOk({ status: 'success' });
            } catch(e) { return _mockOk({ status: 'error', message: e.message }); }
        }

        // ── guardarCorreoSocio → actualizar el correo del socio ──
        if (action === 'guardarCorreoSocio') {
            const _sid = body.socioId || body.id || '';
            const _correo = (body.correo || '').trim().toLowerCase();
            if (!_sid) return _mockOk({ status: 'error', message: 'socioId requerido' });
            try {
                const { error } = await dbSoc.from('socios').update({ correo: _correo || null }).eq('id', _sid);
                if (error) throw error;
                _sbAudit('Registrar Correo', {
                    idAfectado: _sid,
                    detalle: _correo ? `Correo guardado desde Gestión: ${_correo}` : 'Correo eliminado desde Gestión',
                    datos: { socio_id: _sid, correo: _correo }
                });
                return _mockOk({ status: 'success' });
            } catch(e) { return _mockOk({ status: 'error', message: e.message }); }
        }

        // ── guardarFotoSocio → actualizar la foto del socio (bucket avatares) ──
        if (action === 'guardarFotoSocio') {
            const _sid = body.socioId || body.id || '';
            const _url = (body.url || '').trim();
            if (!_sid) return _mockOk({ status: 'error', message: 'socioId requerido' });
            try {
                const { error } = await dbSoc.from('socios').update({ foto_url: _url || null }).eq('id', _sid);
                if (error) throw error;
                _sbAudit('Registrar Foto', {
                    idAfectado: _sid,
                    detalle: _url ? 'Foto de socio agregada/cambiada desde Gestión' : 'Foto de socio eliminada desde Gestión',
                    datos: { socio_id: _sid }
                });
                return _mockOk({ status: 'success' });
            } catch(e) { return _mockOk({ status: 'error', message: e.message }); }
        }

        // ── registrarMaterial → Supabase primario, GAS en background ──
        if (action === 'registrarMaterial') {
            const uuid = 'mat-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
            const row = {
                uuid,
                fecha:       body.fecha       || null,
                tipo:        body.tipo         || '',
                monto:       Number(body.monto || 0),
                nota:        body.nota         || null,
                responsable: body.responsable  || null,
                periodo:     body.periodo      || null,
                estado:      'activo',
                comprador:   body.comprador    || null,
                foto_url:    body.foto_url     || null
            };
            try {
                const { error } = await dbSoc.from('materiales').insert(row);
                if (error) throw error;
                _origFetch(url, options).catch(() => {});
                return _mockOk({ status: 'success', uuid });
            } catch(e) {
                console.warn('[SB-MAT] registrarMaterial error:', e.message);
                return _origFetch(url, options);
            }
        }

        // ── editarMaterial → corregir un movimiento ya registrado ──
        //
        // Hace falta porque una fecha o un monto mal tecleado solo se podía
        // arreglar borrando y volviendo a crear, lo que perdía la foto de
        // la compra y dejaba dos movimientos en el historial.
        //
        // Al ser plata, el cambio queda en auditoría con el antes y el
        // después: `registrarMaterial` y `borrarMaterial` no auditan, pero
        // corregir un monto a mano sí tiene que poder rastrearse.
        if (action === 'editarMaterial') {
            const matUuid = body.uuid || '';
            if (!matUuid) return _mockOk({ status: 'error', message: 'uuid requerido' });
            try {
                // El estado anterior, para poder decir qué cambió.
                const { data: antes } = await dbSoc.from('materiales')
                    .select('fecha, tipo, monto, nota, comprador, periodo').eq('uuid', matUuid).limit(1);
                const prev = (antes || [])[0] || {};

                const upd = {};
                if (body.fecha     !== undefined) upd.fecha     = body.fecha || null;
                if (body.tipo      !== undefined) upd.tipo      = body.tipo || '';
                if (body.monto     !== undefined) upd.monto     = Number(body.monto || 0);
                if (body.nota      !== undefined) upd.nota      = body.nota || null;
                if (body.comprador !== undefined) upd.comprador = body.comprador || null;
                if (body.periodo   !== undefined) upd.periodo   = body.periodo || null;
                // La foto solo se toca si viene una nueva: editar la fecha
                // no puede borrar la boleta que ya estaba.
                if (body.foto_url) upd.foto_url = body.foto_url;

                if (!Object.keys(upd).length) return _mockOk({ status: 'success', sinCambios: true });

                const { error } = await dbSoc.from('materiales').update(upd).eq('uuid', matUuid);
                if (error) throw error;

                const cambios = Object.keys(upd)
                    .filter(k => String(prev[k] == null ? '' : prev[k]) !== String(upd[k] == null ? '' : upd[k]))
                    .map(k => `${k}: ${prev[k] == null ? '—' : prev[k]} → ${upd[k] == null ? '—' : upd[k]}`);
                _sbAudit('Editar Material', {
                    idAfectado: matUuid,
                    detalle: (body.tipo || prev.tipo || 'Movimiento') + ' · '
                           + (cambios.length ? cambios.join(' | ') : 'sin cambios efectivos'),
                    datos: { uuid: matUuid, antes: prev, despues: upd, responsable: body.responsable || null }
                });

                _origFetch(url, options).catch(() => {});
                return _mockOk({ status: 'success', cambios });
            } catch(e) {
                console.warn('[SB-MAT] editarMaterial error:', e.message);
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // ── borrarMaterial → soft delete en Supabase, GAS en background ──
        if (action === 'borrarMaterial') {
            const matUuid = body.uuid || '';
            if (!matUuid) return _mockOk({ status: 'error', message: 'uuid requerido' });
            try {
                const { error } = await dbSoc.from('materiales')
                    .update({ estado: 'borrado' }).eq('uuid', matUuid);
                if (error) throw error;
                _origFetch(url, options).catch(() => {});
                return _mockOk({ status: 'success' });
            } catch(e) {
                console.warn('[SB-MAT] borrarMaterial error:', e.message);
                return _origFetch(url, options);
            }
        }

        // ── registrarDinero → Dineros Sobrantes (solo Supabase) ──
        if (action === 'registrarDinero') {
            const uuid = 'din-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
            const row = {
                uuid,
                fecha:       body.fecha       || null,
                tipo:        body.tipo         || '',
                monto:       Number(body.monto || 0),
                nota:        body.nota         || null,
                responsable: body.responsable  || null,
                periodo:     body.periodo      || null,
                estado:      'activo'
            };
            try {
                const { error } = await dbSoc.from('dineros_sobrantes').insert(row);
                if (error) throw error;
                return _mockOk({ status: 'success', uuid });
            } catch(e) {
                console.warn('[SB-DIN] registrarDinero error:', e.message);
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // ── borrarDinero → soft delete en Supabase ──
        if (action === 'borrarDinero') {
            const dinUuid = body.uuid || '';
            if (!dinUuid) return _mockOk({ status: 'error', message: 'uuid requerido' });
            try {
                const { error } = await dbSoc.from('dineros_sobrantes')
                    .update({ estado: 'borrado' }).eq('uuid', dinUuid);
                if (error) throw error;
                return _mockOk({ status: 'success' });
            } catch(e) {
                console.warn('[SB-DIN] borrarDinero error:', e.message);
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // ── getCertificados → listar certificados generados ───────
        if (action === 'getCertificados') {
            try {
                let q = dbSoc.from('certificados').select('*').order('created_at', { ascending: false });
                if (body.socio_id) q = q.eq('socio_id', body.socio_id);
                const { data, error } = await q.limit(200);
                if (error) throw error;
                return _mockOk({ status: 'success', data: data || [] });
            } catch(e) {
                console.warn('[SB-CERT] getCertificados error:', e.message);
                return _mockOk({ status: 'success', data: [] });
            }
        }

        // ── guardarCertificado → insertar nuevo certificado ────────
        if (action === 'guardarCertificado') {
            try {
                const nPeriodos = Array.isArray(body.periodos) ? body.periodos.length : 0;
                const { data: inserted, error } = await dbSoc.from('certificados').insert({
                    socio_id: body.socio_id || '',
                    socio_nombre: body.socio_nombre || '',
                    socio_apellido: body.socio_apellido || '',
                    socio_puntos: Number(body.socio_puntos || 0),
                    periodos: body.periodos || null,
                    total_recibir: Number(body.total_recibir || 0),
                    responsable: body.responsable || ''
                }).select().single();
                if (error) throw error;
                _sbAudit('Generar Certificado', {
                    idAfectado: body.socio_id || '',
                    detalle: `Socio: ${body.socio_nombre} ${body.socio_apellido} | Períodos: ${nPeriodos} | Total: $${Number(body.total_recibir || 0).toLocaleString('es-CL')}`,
                    datos: { socio_puntos: body.socio_puntos, periodos: nPeriodos }
                });
                return _mockOk({ status: 'success', data: inserted });
            } catch(e) {
                console.warn('[SB-CERT] guardarCertificado error:', e.message);
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // ── actualizarCertificadoResponsable → guardar nombre del firmante ──
        if (action === 'actualizarCertificadoResponsable') {
            try {
                const { error } = await dbSoc.from('certificados')
                    .update({ responsable: body.responsable || '' })
                    .eq('id', body.id);
                if (error) throw error;
                return _mockOk({ status: 'success' });
            } catch(e) {
                console.warn('[SB-CERT] actualizarCertificadoResponsable error:', e.message);
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // ── eliminarCertificado → borrar por id ────────────────────
        if (action === 'eliminarCertificado') {
            try {
                const { error } = await dbSoc.from('certificados').delete().eq('id', body.id);
                if (error) throw error;
                return _mockOk({ status: 'success' });
            } catch(e) {
                console.warn('[SB-CERT] eliminarCertificado error:', e.message);
                return _mockOk({ status: 'error', message: e.message });
            }
        }

        // Cualquier otra acción POST de socios: pasar a GAS sin interceptar
        return _origFetch(url, options);
    }

    window.fetch = async function (url, options = {}) {
        const s = String(url);

        // Interceptar URL_SOCIOS
        if (typeof URL_SOCIOS !== 'undefined' && s.startsWith(URL_SOCIOS)) {
            const method = (options.method || 'GET').toUpperCase();
            if (method !== 'POST') {
                // GET: interceptar según action
                let action = '';
                try { action = new URLSearchParams(s.split('?')[1] || '').get('action') || ''; } catch(e) {}
                if (action === 'getSocios') return _socGetSociosHandler(s, options);
                if (action === 'getDatosSocio') return _socGetDatosSocioHandler(s, options);
                if (action === 'getDiasPartTime') {
                    // Supabase responde inmediatamente (no bloquea carga post-login).
                    // GAS solo en background la primera vez de la sesión: si hay socios PT
                    // faltantes en Supabase, los agrega y dispara un refresh único.
                    const { data: sbData } = await dbSoc.from('dias_pt').select('socio_id, dias');
                    const r = {};
                    const sbIds = new Set();
                    for (const d of (sbData || [])) {
                        if (Array.isArray(d.dias)) { r[d.socio_id] = [...new Set(d.dias)].sort(); sbIds.add(d.socio_id); }
                    }
                    // Completar con cache de sesión GAS (socios no escritos aún en Supabase)
                    if (_diasPtGasCache) {
                        Object.entries(_diasPtGasCache).forEach(([sid, dias]) => {
                            if (!sbIds.has(sid) && Array.isArray(dias) && dias.length > 0) r[sid] = dias;
                        });
                    } else {
                        // Primera carga: GAS en background, sync a Supabase y refresh si hay faltantes
                        _origFetch(url, options).then(r2 => r2.json()).then(async gasData => {
                            if (!gasData || gasData.status !== 'success' || !gasData.data) return;
                            _diasPtGasCache = gasData.data;
                            // Insertar en Supabase los que faltan (con días reales, no vacíos)
                            const faltantes = Object.entries(gasData.data)
                                .filter(([sid, dias]) => !sbIds.has(String(sid)) && Array.isArray(dias) && dias.length > 0);
                            if (faltantes.length > 0) {
                                const periodo = _periodoActualDiasPt();
                                const rows = faltantes.map(([sid, dias]) => ({ socio_id: sid, dias: [...new Set(dias)].sort(), periodo }));
                                dbSoc.from('dias_pt').upsert(rows, { onConflict: 'socio_id' }).then(() => {}, () => {});
                                // Refrescar socios para que el admin vea los días PT correctos
                                if (typeof actualizarSociosSilencioso === 'function') actualizarSociosSilencioso();
                            }
                        }).catch(() => {});
                    }
                    return _mockOk({ status: 'success', data: r });
                }
                if (action === 'getCredenciales') {
                    try {
                        const { data, error } = await dbSoc.from('responsable_creds').select('ini, area, pin');
                        if (error) throw error;
                        return _mockOk({ status: 'success', data: data || [] });
                    } catch(e) {
                        console.warn('[SB-CREDS] getCredenciales error, fallback GAS:', e.message);
                        return _origFetch(url, options);
                    }
                }
                if (action === 'getConfig') {
                    try {
                        const { data, error } = await dbSoc.from('config_sistema').select('clave, valor');
                        if (error) throw error;
                        const cfg = {};
                        (data || []).forEach(r => { cfg[r.clave] = r.valor; });
                        return _mockOk({ status: 'success', data: cfg });
                    } catch(e) {
                        return _mockOk({ status: 'error', message: e.message });
                    }
                }
                if (action === 'getTotalRemanentes') {
                    try {
                        const [saldosRes, sociosRes, histRes] = await Promise.all([
                            dbSoc.from('saldos_socio').select('id, monto, updated_at'),
                            dbSoc.from('socios').select('id, area'),
                            dbSoc.from('saldos_cierre_mes').select('periodo, datos, created_at')
                                .order('created_at', { ascending: false }).limit(1)
                        ]);
                        // Solo contar saldos de socios que EXISTEN (evita que un socio
                        // borrado deje un saldo huérfano inflando el total; así cuadra
                        // con "Meses Anteriores").
                        const idsVivos = new Set((sociosRes.data || []).map(s => String(s.id)));
                        // Excluir Gastos Comisión (Carlos, Patricia, Nicol): su remanente
                        // NO se suma (se retira completo), igual que en el remanente en vivo.
                        const idsComision = new Set((sociosRes.data || [])
                            .filter(s => { const a = String(s.area || '').toLowerCase(); return a.includes('gasto') || a.includes('comision') || a.includes('comisión'); })
                            .map(s => String(s.id)));
                        const data = (saldosRes.data || []).filter(r => idsVivos.has(String(r.id)) && !idsComision.has(String(r.id)));
                        const total = data.reduce((sum, r) => sum + Number(r.monto || 0), 0);
                        const fechas = data.map(r => r.updated_at).filter(Boolean).sort();
                        const ultimaFecha = fechas.length ? fechas[fechas.length - 1] : null;
                        const periodoAnterior = (histRes.data || [])[0] || null;
                        return _mockOk({ status: 'success', total, ultimaFecha, periodoAnterior });
                    } catch(e) { return _mockOk({ status: 'success', total: 0, ultimaFecha: null, periodoAnterior: null }); }
                }
                // ── getRecibosSocio → los recibos impresos de un socio ──────
                //
                // Se piden a LOS DOS lados a propósito. El detalle completo de
                // un recibo (alcance, saldos, anticipos) vivía solo en la
                // auditoría de Google: a Supabase se mandaba nada más que el
                // resumen. Buscar solo en Supabase no encontraba nada de los
                // recibos ya impresos, que son justamente los que necesita el
                // comprobante de salida de un socio dado de baja hace meses.
                if (action === 'getRecibosSocio') {
                    let sid = '';
                    try { sid = new URLSearchParams(s.split('?')[1] || '').get('socioId') || ''; } catch (e) {}
                    sid = String(sid);
                    if (!sid) return _mockOk({ status: 'success', data: [] });
                    const recibos = [];
                    // 1. Supabase: los recibos nuevos traen la hoja entera.
                    try {
                        const { data } = await dbSoc.from('auditoria')
                            .select('folio, created_at, snapshot_despues, datos_extra')
                            .eq('accion', 'Imprimir Recibo')
                            .order('created_at', { ascending: false }).limit(500);
                        (data || []).forEach(r => {
                            // `snap`, no `s`: en este ámbito `s` es la URL.
                            const snap = r.snapshot_despues || null;
                            const dx = r.datos_extra || {};
                            if (String((snap && snap.socioId) || dx.socioId || '') !== sid) return;
                            recibos.push({ fecha: r.created_at, folio: r.folio || dx.id_afectado || '',
                                           snapshot: snap, extra: dx, fuente: 'supabase' });
                        });
                    } catch (e) { console.warn('[SB-RECIBO] supabase:', e.message); }
                    // 2. GAS: el histórico, con el JSON completo en `detalle`.
                    //    Se cachea por sesión: el informe general pregunta por
                    //    cada socio y la hoja de auditoría es grande.
                    try {
                        if (!_audGasCache) {
                            const res = await _origFetch(URL_SOCIOS + '?action=getAuditoria');
                            const json = await res.json();
                            _audGasCache = (json && json.data) || [];
                        }
                        _audGasCache.forEach(r => {
                            if (String(r.accion || '') !== 'Imprimir Recibo') return;
                            let snap = null;
                            try { snap = JSON.parse(r.detalle); } catch (e) { return; }
                            if (!snap || String(snap.socioId || '') !== sid) return;
                            recibos.push({ fecha: r.fecha, folio: snap.folio || r.idAfectado || '',
                                           snapshot: snap, fuente: 'sheets' });
                        });
                    } catch (e) { console.warn('[SB-RECIBO] gas:', e.message); }
                    recibos.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
                    return _mockOk({ status: 'success', data: recibos });
                }

                if (action === 'getAuditoria') {
                    // Supabase responde de inmediato con registros recientes.
                    // Registros anteriores al CUTOFF se cargan desde GAS en background
                    // y se entregan en un segundo render (typeof renderAuditoria).
                    const CUTOFF = '2026-06-18';
                    let sbNorm = [];
                    try {
                        const { data: sbRows, error } = await dbSoc.from('auditoria')
                            .select('id, usuario, accion, area, folio, snapshot_antes, snapshot_despues, datos_extra, created_at')
                            .order('created_at', { ascending: false })
                            .limit(1000);
                        if (!error) {
                            sbNorm = (sbRows || []).map(r => ({
                                fecha: r.created_at,
                                usuario: r.usuario || '',
                                accion: r.accion || '',
                                detalle: (r.datos_extra && r.datos_extra.detalle) || '',
                                idAfectado: (r.datos_extra && r.datos_extra.id_afectado) || r.folio || '',
                                _fuente: 'supabase',
                                _extra: r.datos_extra || {},
                                _antes: r.snapshot_antes,
                                _despues: r.snapshot_despues,
                                area: r.area || ''
                            }));
                        }
                    } catch(e) { console.warn('[SB-AUDIT] Supabase error:', e.message); }
                    // GAS en background: agrega registros históricos pre-cutoff si los hay
                    _origFetch(url, options).then(r => r.json()).then(gasRaw => {
                        if (!gasRaw || gasRaw.status !== 'success') return;
                        const sbFolios = new Set(sbNorm.map(r => r.idAfectado).filter(Boolean));
                        const gasNorm = (gasRaw.data || [])
                            .filter(r => (r.fecha || '').substring(0, 10) < CUTOFF)
                            .map(r => ({ fecha: r.fecha, usuario: r.usuario || '', accion: r.accion || '', detalle: r.detalle || '', idAfectado: r.idAfectado || '', _fuente: 'sheets' }))
                            .filter(r => !r.idAfectado || !sbFolios.has(r.idAfectado));
                        if (gasNorm.length > 0) {
                            const merged = [...sbNorm, ...gasNorm].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
                            // Actualizar el cache global de auditoría y re-renderizar si está abierto
                            if (typeof auditoriaCache !== 'undefined') auditoriaCache = merged;
                            if (typeof auditoria_filtrarDatos === 'function' && typeof auditoria_renderizar === 'function') {
                                auditoria_renderizar(auditoria_filtrarDatos());
                            }
                        }
                    }).catch(() => {});
                    return _mockOk({ status: 'success', data: sbNorm });
                }
                // ── getAllMaterialesDesdeSheets → Supabase fast path ──
                if (action === 'getAllMaterialesDesdeSheets') {
                    let sbMat = [];
                    try {
                        const { data: matRows, error: matErr } = await dbSoc.from('materiales')
                            .select('id, uuid, fecha, tipo, monto, nota, responsable, periodo, estado, foto_url, comprador')
                            .neq('estado', 'borrado')
                            .order('fecha', { ascending: false });
                        if (!matErr) {
                            sbMat = (matRows || []).map(r => ({
                                uuid: r.uuid || r.id, fecha: r.fecha || '', tipo: r.tipo || '',
                                monto: Number(r.monto || 0), nota: r.nota || '',
                                responsable: r.responsable || '', periodo: r.periodo || '', estado: r.estado || 'activo',
                                foto_url: r.foto_url || '', comprador: r.comprador || ''
                            }));
                        }
                    } catch(e) { console.warn('[SB-MAT] read error:', e.message); }

                    function _matMapGas(g) {
                        return { uuid: g.uuid, fecha: g.fecha || '', tipo: g.tipo || '',
                            monto: Number(g.monto || 0), nota: g.nota || '',
                            responsable: g.responsable || '', periodo: g.periodo || '', estado: 'activo' };
                    }

                    // Supabase tiene datos → devolver inmediatamente, verificar GAS en background una vez por sesión
                    if (sbMat.length > 0) {
                        if (_materialesGasCache === null) {
                            _materialesGasCache = 'loading';
                            _origFetch(url, options).then(r => r.json()).then(async gasRaw => {
                                _materialesGasCache = 'done';
                                if (!gasRaw || gasRaw.status !== 'success') return;
                                const gasItems = (gasRaw.data || []).filter(g => g.uuid && g.estado !== 'borrado');
                                const sbUuids = new Set(sbMat.map(r => r.uuid));
                                const faltantes = gasItems.filter(g => !sbUuids.has(g.uuid));
                                if (faltantes.length === 0) return;
                                const rows = faltantes.map(g => ({
                                    uuid: g.uuid, fecha: g.fecha || null, tipo: g.tipo || '',
                                    monto: Number(g.monto || 0), nota: g.nota || null,
                                    responsable: g.responsable || null, periodo: g.periodo || null, estado: 'activo'
                                }));
                                await dbSoc.from('materiales').upsert(rows, { onConflict: 'uuid' });
                                if (typeof matDatos !== 'undefined' && typeof mat_render === 'function') {
                                    matDatos = [...faltantes.map(_matMapGas), ...matDatos];
                                    mat_render();
                                }
                            }).catch(() => { _materialesGasCache = null; });
                        }
                        return _mockOk({ status: 'success', data: sbMat });
                    }

                    // Primera vez: Supabase vacío → esperar GAS, guardar en background
                    _materialesGasCache = 'loading';
                    try {
                        const gasRes = await _origFetch(url, options);
                        const gasRaw = await gasRes.json();
                        _materialesGasCache = 'done';
                        if (!gasRaw || gasRaw.status !== 'success') return _mockOk({ status: 'success', data: [] });
                        const gasItems = (gasRaw.data || []).filter(g => g.uuid && g.estado !== 'borrado');
                        if (gasItems.length > 0) {
                            const rows = gasItems.map(g => ({
                                uuid: g.uuid, fecha: g.fecha || null, tipo: g.tipo || '',
                                monto: Number(g.monto || 0), nota: g.nota || null,
                                responsable: g.responsable || null, periodo: g.periodo || null, estado: 'activo'
                            }));
                            dbSoc.from('materiales').upsert(rows, { onConflict: 'uuid' }).then(() => {}, () => {});
                        }
                        return _mockOk({ status: 'success', data: gasItems.map(_matMapGas) });
                    } catch(e) {
                        _materialesGasCache = null;
                        return _mockOk({ status: 'success', data: [] });
                    }
                }

                // ── getAllDineros → Dineros Sobrantes (solo Supabase) ──
                if (action === 'getAllDineros') {
                    try {
                        const { data: dinRows, error: dinErr } = await dbSoc.from('dineros_sobrantes')
                            .select('id, uuid, fecha, tipo, monto, nota, responsable, periodo, estado')
                            .neq('estado', 'borrado')
                            .order('fecha', { ascending: false });
                        if (dinErr) throw dinErr;
                        const data = (dinRows || []).map(r => ({
                            uuid: r.uuid || r.id, fecha: r.fecha || '', tipo: r.tipo || '',
                            monto: Number(r.monto || 0), nota: r.nota || '',
                            responsable: r.responsable || '', periodo: r.periodo || '', estado: r.estado || 'activo'
                        }));
                        return _mockOk({ status: 'success', data });
                    } catch(e) {
                        console.warn('[SB-DIN] getAllDineros error:', e.message);
                        return _mockOk({ status: 'success', data: [] });
                    }
                }

                return _origFetch(url, options);
            }
            return _socWriteHandler(s, options);
        }

        // Interceptar AQ_URL_POST (arqueo estado / cierres / retiros-anticipos)
        if (typeof AQ_URL_POST !== 'undefined' && s.startsWith(AQ_URL_POST)) {
            let aqAction = '';
            try { aqAction = new URLSearchParams(s.split('?')[1] || '').get('action') || ''; } catch(e) {}
            let aqBody = {};
            if (options && options.body) {
                try { aqBody = typeof options.body === 'string' ? JSON.parse(options.body) : options.body; } catch(e) {}
            }
            if (!aqAction) aqAction = aqBody.action || '';
            console.log('[AQ-SB] acción:', aqAction || '(guardar)');

            // GET getLast → devolver estado guardado
            // Tabla arqueo_estado: PK=periodo(TEXT), conteo(JSONB), movimiento_display(JSONB), total_retirado(NUMERIC)
            if (aqAction === 'getLast') {
                const { data: row, error } = await dbSoc.from('arqueo_estado')
                    .select('*').eq('periodo', 'actual').maybeSingle();
                console.log('[AQ-SB] getLast →', row ? 'encontrado' : 'vacío', error ? '| error: ' + error.message : '');
                if (error) return _mockOk({ status: 'error', message: error.message });
                if (row) {
                    const _d = {
                        conteoActual: row.conteo || {},
                        movimientoDisplay: row.movimiento_display || {},
                        totalRetirado: Number(row.total_retirado || 0)
                    };
                    // Firmas de los desgloses ya restados de ESTE conteo. Viajan
                    // con el conteo, en la misma fila, para que no puedan quedar
                    // en desacuerdo (ver migracion-arqueo-anticipos-aplicados.sql).
                    // Si la columna aún no existe no se manda nada: un [] haría
                    // que la app borrara su lista y restara dos veces.
                    if (Array.isArray(row.anticipos_aplicados)) _d.anticiposAplicados = row.anticipos_aplicados;
                    return _mockOk({ status: 'success', data: _d });
                }
                // Fallback: cargar el último cierre archivado si no hay estado activo
                const { data: cierre } = await dbSoc.from('arqueo_cierres')
                    .select('conteo_actual,movimiento_display,total_retirado')
                    .order('fecha', { ascending: false }).limit(1).maybeSingle();
                if (cierre) {
                    return _mockOk({ status: 'success', data: {
                        conteoActual: cierre.conteo_actual || {},
                        movimientoDisplay: cierre.movimiento_display || {},
                        totalRetirado: Number(cierre.total_retirado || 0),
                        esArchivado: true
                    }});
                }
                return _mockOk({ status: 'error', message: 'Sin datos guardados' });
            }

            // GET getRetirosAnticipos — lista para desglose de anticipos
            if (aqAction === 'getRetirosAnticipos') {
                const limit = parseInt(aqBody?.limit || 0) || 200;
                const offset = parseInt(aqBody?.offset || 0) || 0;
                let q = dbSoc.from('retiros_anticipos')
                    .select('id,firma,socio_nombre,socio_id,monto,billetes,responsable,fecha,created_at,periodo')
                    .order('created_at', { ascending: false })
                    .range(offset, offset + limit - 1);
                if (aqBody?.socio_id) q = q.eq('socio_id', aqBody.socio_id);
                // El período al que pertenece un anticipo lo define su FECHA, no la
                // columna `periodo`. Esa columna solo marca si ya se cerró, y se
                // escribe socio por socio al marcar "cobrado": por eso un mismo
                // período quedaba partido en dos (los socios ya cobrados con
                // `periodo` puesto y el resto en null) y ninguna vista lo mostraba
                // entero. Con `desde`/`hasta` se pide por rango de fechas y el
                // período sale completo, esté cerrado o no.
                if (aqBody?.desde || aqBody?.hasta) {
                    if (aqBody.desde) q = q.gte('fecha', aqBody.desde);
                    if (aqBody.hasta) q = q.lte('fecha', aqBody.hasta);
                } else if (aqBody?.periodo) {
                    q = q.eq('periodo', aqBody.periodo);
                } else {
                    q = q.is('periodo', null);
                }
                const { data, error } = await q;
                if (error) { console.error('[AQ-SB] getRetirosAnticipos error:', error.message); return _mockOk({ status: 'success', data: [] }); }
                return _mockOk({ status: 'success', data: data || [] });
            }

            // GET getDesglosesPeriodos — períodos archivados disponibles
            if (aqAction === 'getDesglosesPeriodos') {
                // Los períodos se deducen de la FECHA de cada registro, no de la
                // columna `periodo`. Si se listaran solo los ya archivados, un
                // período a medio cerrar no aparecería en el selector y sus
                // registros quedarían sin ninguna vista que los muestre enteros.
                const { data, error } = await dbSoc.from('retiros_anticipos')
                    .select('fecha').limit(10000);
                if (error) return _mockOk({ status: 'success', data: [] });
                const periodos = [...new Set((data || []).map(r => {
                    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(r.fecha || ''));
                    if (!m) return null;
                    const y = +m[1], mo = +m[2] - 1, d = +m[3];
                    const ini = (d >= 15) ? new Date(y, mo, 15) : new Date(y, mo - 1, 15);
                    return ini.getFullYear() + '-' + String(ini.getMonth() + 1).padStart(2, '0') + '-15';
                }).filter(Boolean))].sort().reverse();
                return _mockOk({ status: 'success', data: periodos });
            }

            // POST archivarDesglosesPeriodo — etiquetar registros viejos con su período
            if (aqAction === 'archivarDesglosesPeriodo') {
                const hoyA = new Date();
                const yA = hoyA.getFullYear(), mA = hoyA.getMonth(), dA = hoyA.getDate();
                const periodoActualInicioA = (dA >= 15
                    ? new Date(yA, mA, 15)
                    : new Date(yA, mA - 1, 15)).toISOString().split('T')[0];
                // Leer todos los registros sin periodo que sean anteriores al período actual
                const { data: toArc, error: findErr } = await dbSoc.from('retiros_anticipos')
                    .select('id,fecha').is('periodo', null).lt('fecha', periodoActualInicioA);
                if (findErr || !toArc || !toArc.length) {
                    return _mockOk({ status: 'success', count: 0, message: 'Sin registros para archivar' });
                }
                // Agrupar por período real de cada registro
                const byPeriodo = {};
                toArc.forEach(r => {
                    const fd = new Date((r.fecha || '') + 'T12:00:00');
                    const fy = fd.getFullYear(), fm = fd.getMonth(), fdia = fd.getDate();
                    const key = (fdia >= 15
                        ? new Date(fy, fm, 15)
                        : new Date(fy, fm - 1, 15)).toISOString().split('T')[0];
                    if (!byPeriodo[key]) byPeriodo[key] = [];
                    byPeriodo[key].push(r.id);
                });
                for (const [key, ids] of Object.entries(byPeriodo)) {
                    const { error: _aqDsgErr } = await dbSoc.from('retiros_anticipos').update({ periodo: key }).in('id', ids);
                    if (_aqDsgErr) console.warn('[AQ-SB] archive desglose error:', _aqDsgErr.message);
                }
                _sbAudit('Archivar Desglose Anticipos', {
                    detalle: `Períodos archivados: ${Object.keys(byPeriodo).join(', ')} | ${toArc.length} registros`,
                    datos: { periodos: Object.keys(byPeriodo), cantidad: toArc.length }
                });
                return _mockOk({ status: 'success', count: toArc.length, periodos: Object.keys(byPeriodo) });
            }

            // POST registrarRetiroAnticipo
            if (aqAction === 'registrarRetiroAnticipo') {
                const { error } = await dbSoc.from('retiros_anticipos').upsert({
                    firma: aqBody.firma,
                    socio_nombre: aqBody.nombre || '',
                    socio_id: aqBody.socio_id || null,
                    monto: Number(aqBody.monto || 0),
                    billetes: aqBody.billetes || {},
                    responsable: aqBody.responsable || '',
                    fecha: aqBody.fecha || null
                }, { onConflict: 'firma' });
                if (error) { console.error('[AQ-SB] registrarRetiro error:', error.message); return _mockOk({ status: 'error', message: error.message }); }
                _sbAudit('Retiro Anticipo', {
                    idAfectado: aqBody.firma,
                    detalle: `Socio: ${aqBody.nombre || ''} | Monto: $${Number(aqBody.monto || 0).toLocaleString('es-CL')}`,
                    datos: { firma: aqBody.firma, nombre: aqBody.nombre, monto: Number(aqBody.monto || 0), billetes: aqBody.billetes }
                });
                return _mockOk({ status: 'success' });
            }

            // POST actualizarRetiroAnticipo → editar un desglose existente (por firma)
            if (aqAction === 'actualizarRetiroAnticipo') {
                if (!aqBody.firma) return _mockOk({ status: 'error', message: 'firma requerida' });
                const upd = {};
                if (aqBody.monto !== undefined)        upd.monto = Number(aqBody.monto || 0);
                if (aqBody.billetes !== undefined)     upd.billetes = aqBody.billetes || {};
                if (aqBody.fecha !== undefined)        upd.fecha = aqBody.fecha || null;
                if (aqBody.socio_nombre !== undefined) upd.socio_nombre = aqBody.socio_nombre || '';
                // El socio, para que la auditoría diga a quién se le editó el
                // desglose. Si no vino en el cuerpo se lee de la propia fila.
                let _edNombre = aqBody.socio_nombre || '';
                let _edSocioId = '';
                try {
                    const { data: prevD } = await dbSoc.from('retiros_anticipos')
                        .select('socio_id, socio_nombre').eq('firma', aqBody.firma).limit(1);
                    if (prevD && prevD[0]) {
                        _edSocioId = prevD[0].socio_id || '';
                        if (!_edNombre) _edNombre = prevD[0].socio_nombre || '';
                    }
                } catch (e) { /* se audita igual sin el nombre */ }
                const { error } = await dbSoc.from('retiros_anticipos').update(upd).eq('firma', aqBody.firma);
                if (error) { console.error('[AQ-SB] actualizarRetiro error:', error.message); return _mockOk({ status: 'error', message: error.message }); }
                _sbAudit('Editar Desglose Anticipo', {
                    idAfectado: aqBody.firma,
                    detalle: `${_edNombre ? 'Socio: ' + _edNombre + ' | ' : ''}Editado por: ${aqBody.editadoPor || '—'} | Monto: $${Number(aqBody.monto || 0).toLocaleString('es-CL')}`,
                    datos: { firma: aqBody.firma, cambios: upd, editadoPor: aqBody.editadoPor || '',
                             nombre: _edNombre || undefined, socio_id: _edSocioId || undefined }
                });
                return _mockOk({ status: 'success' });
            }

            // POST eliminarRetiroAnticipo → borrar un desglose (por firma)
            if (aqAction === 'eliminarRetiroAnticipo') {
                if (!aqBody.firma) return _mockOk({ status: 'error', message: 'firma requerida' });
                const { error } = await dbSoc.from('retiros_anticipos').delete().eq('firma', aqBody.firma);
                if (error) { console.error('[AQ-SB] eliminarRetiro error:', error.message); return _mockOk({ status: 'error', message: error.message }); }
                _sbAudit('Eliminar Desglose Anticipo', {
                    idAfectado: aqBody.firma,
                    detalle: `Eliminado por: ${aqBody.eliminadoPor || '—'} | Socio: ${aqBody.nombre || ''} | Monto: $${Number(aqBody.monto || 0).toLocaleString('es-CL')}`,
                    datos: { firma: aqBody.firma, nombre: aqBody.nombre || '', eliminadoPor: aqBody.eliminadoPor || '' }
                });
                return _mockOk({ status: 'success' });
            }

            // POST archive → guardar en arqueo_cierres y borrar estado actual
            if (aqAction === 'archive') {
                const { error: insErr } = await dbSoc.from('arqueo_cierres').insert({
                    total_contado: Number(aqBody.totalContado || 0),
                    diferencia: Number(aqBody.diferencia || 0),
                    total_retirado: Number(aqBody.totalRetirado || 0),
                    conteo_actual: aqBody.conteoActual || {},
                    movimiento_display: aqBody.movimientoDisplay || {},
                    divisor_planta: Number(aqBody.divisorPlanta || 1),
                    divisor_pt: Number(aqBody.divisorPartTime || 1)
                });
                if (insErr) return _mockOk({ status: 'error', message: insErr.message });
                _sbAudit('Cierre Arqueo', {
                    detalle: `Total contado: $${Number(aqBody.totalContado || 0).toLocaleString('es-CL')} | Diferencia: $${Number(aqBody.diferencia || 0).toLocaleString('es-CL')}`,
                    datos: {
                        total_contado: Number(aqBody.totalContado || 0),
                        diferencia: Number(aqBody.diferencia || 0),
                        total_retirado: Number(aqBody.totalRetirado || 0)
                    }
                });
                await dbSoc.from('arqueo_estado').delete().eq('periodo', 'actual');
                return _mockOk({ status: 'success' });
            }

            // POST default → guardar/actualizar estado con upsert por periodo='actual'
            const _aqFila = {
                periodo: 'actual',
                conteo: aqBody.conteoActual || {},
                movimiento_display: aqBody.movimientoDisplay || {},
                total_retirado: Number(aqBody.totalRetirado || 0),
                // Se guarda junto al conteo a propósito: si este equipo pisa el
                // conteo con uno viejo, pisa también la lista, y la app detecta
                // las firmas que faltan y vuelve a restarlas.
                anticipos_aplicados: Array.isArray(aqBody.anticiposAplicados) ? aqBody.anticiposAplicados : []
            };
            let { error: upErr } = await dbSoc.from('arqueo_estado').upsert(_aqFila, { onConflict: 'periodo' });
            // Si la columna todavía no existe (la app se desplegó antes de
            // correr migracion-arqueo-anticipos-aplicados.sql), se guarda sin
            // ella. El conteo es el dato que no se puede perder: vale más
            // quedarse sin la lista un rato que no guardar nada.
            if (upErr && /anticipos_aplicados/.test(upErr.message || '')) {
                console.warn('[AQ-SB] falta la columna anticipos_aplicados — guardando sin ella. Corre migracion-arqueo-anticipos-aplicados.sql.');
                delete _aqFila.anticipos_aplicados;
                ({ error: upErr } = await dbSoc.from('arqueo_estado').upsert(_aqFila, { onConflict: 'periodo' }));
            }
            console.log('[AQ-SB] guardar →', upErr ? 'ERROR: ' + upErr.message : 'OK');
            if (upErr) return _mockOk({ status: 'error', message: upErr.message });
            return _mockOk({ status: 'success' });
        }

        // Interceptar URL_RECAUDACIONES
        if (typeof URL_RECAUDACIONES === 'undefined' || !s.startsWith(URL_RECAUDACIONES)) {
            return _origFetch(url, options);
        }

        // Extraer action
        let action = '';
        try { action = new URLSearchParams(s.split('?')[1] || '').get('action') || ''; } catch (e) {}
        let body = {};
        if (options && options.body) {
            try { body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body; } catch (e) {}
        }
        if (!action) action = body.action || '';

        const ok = (data)  => ({ ok: true, status: 200, json: async () => data, text: async () => JSON.stringify(data) });
        const err = (msg)  => ok({ status: 'error', message: msg });
        const succ = (data) => ok({ status: 'success', data: data !== undefined ? data : [] });

        // ── GET recaudaciones ────────────────────────────────────────
        if (action === 'get') {
            try {
                const [recRes, divRes] = await Promise.all([
                    dbRec.from('recaudaciones').select('*').order('fecha', { ascending: false }),
                    dbRec.from('divisores').select('fecha, valor')
                ]);
                const divMap = {};
                for (const d of (divRes.data || [])) divMap[d.fecha] = Number(d.valor);
                const data = (recRes.data || []).map(r => ({
                    originalIndex: r.id,  // UUID — usado en editar/borrar
                    fecha: r.fecha,
                    tipo: r.tipo,
                    monto: Number(r.monto),
                    divisor: divMap[r.fecha] || null,
                    created_at: r.created_at || null,
                    registrado_por_nombre: r.registrado_por_nombre || null,
                    estimado: r.estimado === true,   // monto no exacto: corregir con el punto actualizado
                    arqueado: r.arqueado === true,
                    arqueado_at: r.arqueado_at || null,
                    arqueado_por: r.arqueado_por || null,
                    billetes: r.billetes || {},
                    // Lo que contó la noche en diario.propi. Prellena la
                    // verificación; NO es el conteo verificado ni entra al arqueo.
                    billetes_declarados: r.billetes_declarados || null,
                    fichas_declaradas: r.fichas_declaradas || null,
                    declarado_por: r.declarado_por || null
                }));
                return succ(data);
            } catch (e) { return err(e.message); }
        }

        // ── ADD recaudacion ──────────────────────────────────────────
        if (action === 'add') {
            try {
                const _conf = await _recConflictoGeneral(body.fecha, body.tipo || 'Sin Tipo');
                if (_conf) return err(_conf);
                // Monto ESTIMADO (columna `estimado`). Si la columna todavía no
                // existe, se guarda igual sin la marca y se avisa.
                const fila = { id: crypto.randomUUID(), fecha: body.fecha, tipo: body.tipo || 'Sin Tipo', monto: Number(body.monto) || 0 };
                if (body.estimado === true) fila.estimado = true;
                let { error } = await dbRec.from('recaudaciones').insert(fila);
                let _avisoEst = null;
                if (error && fila.estimado && /estimado/i.test(String(error.message || ''))) {
                    delete fila.estimado; _avisoEst = 'SIN_COLUMNA_ESTIMADO';
                    ({ error } = await dbRec.from('recaudaciones').insert(fila));
                }
                if (error) throw error;
                body._avisoEst = _avisoEst;
                // Presencia: avisar a las otras apps que se agregó un dato
                if (typeof window.recPresAgrego === 'function') {
                    const _resp = (typeof getSesionResponsableObj === 'function') ? getSesionResponsableObj() : {};
                    const _nom = (_resp && _resp.ini) ? (_resp.ini + (_resp.area ? ' ' + _resp.area : '')) : 'Comisión';
                    window.recPresAgrego(_nom, body.tipo || '');
                }
                _sbAudit('Registrar Recaudación', {
                    detalle: `Fecha: ${body.fecha} | Tipo: ${body.tipo || 'Sin Tipo'} | Monto: $${Number(body.monto || 0).toLocaleString('es-CL')}${body.estimado === true ? ' (ESTIMADO)' : ''}`,
                    datos: { fecha: body.fecha, tipo: body.tipo, monto: Number(body.monto || 0), estimado: body.estimado === true }
                });
                _notificarCambio();
                return ok({ status: 'success', data: [], aviso: body._avisoEst || null });
            } catch (e) { return err(e.message); }
        }

        // ── ARQUEADO: marcar recaudación como verificada en caja ─────
        if (action === 'arqueado') {
            try {
                const _updArq = {
                    arqueado: true,
                    billetes: body.billetes || {},
                    arqueado_at: new Date().toISOString()
                };
                if (body.responsable) _updArq.arqueado_por = body.responsable;
                let { error } = await dbRec.from('recaudaciones').update(_updArq).eq('id', body.id);
                // Si la columna arqueado_por no existiera, reintentar sin ella
                if (error && error.message && error.message.includes('arqueado_por')) {
                    delete _updArq.arqueado_por;
                    ({ error } = await dbRec.from('recaudaciones').update(_updArq).eq('id', body.id));
                }
                if (error) throw error;
                _sbAudit('Verificar Recaudación', {
                    idAfectado: body.id,
                    detalle: `Recaudación verificada en caja | ID: ${String(body.id || '').substring(0, 8)}${body.responsable ? ' | Por: ' + body.responsable : ''}`,
                    datos: { id: body.id, billetes: body.billetes, arqueado_por: body.responsable || '' }
                });
                _notificarCambio();
                return succ();
            } catch (e) { return err(e.message); }
        }

        // ── UPDATE recaudacion (por UUID en sheetIndex) ──────────────
        if (action === 'update') {
            try {
                const id = body.sheetIndex;
                // Al editar también: cambiar el tipo o la fecha puede mezclar
                // área y total general en una misma noche.
                const _conf = await _recConflictoGeneral(body.fecha, body.tipo || 'Sin Tipo', id);
                if (_conf) return err(_conf);
                const cambios = { fecha: body.fecha, tipo: body.tipo || 'Sin Tipo', monto: Number(body.monto) || 0 };
                if (typeof body.estimado === 'boolean') cambios.estimado = body.estimado;
                let { error } = await dbRec.from('recaudaciones').update(cambios).eq('id', id);
                let _avisoEst = null;
                if (error && ('estimado' in cambios) && /estimado/i.test(String(error.message || ''))) {
                    delete cambios.estimado; if (body.estimado) _avisoEst = 'SIN_COLUMNA_ESTIMADO';
                    ({ error } = await dbRec.from('recaudaciones').update(cambios).eq('id', id));
                }
                if (error) throw error;
                body._avisoEst = _avisoEst;
                _sbAudit('Actualizar Recaudación', {
                    idAfectado: id,
                    detalle: `Fecha: ${body.fecha} | Tipo: ${body.tipo || 'Sin Tipo'} | Monto: $${Number(body.monto || 0).toLocaleString('es-CL')}${body.estimado === true ? ' (ESTIMADO)' : body.estimado === false ? ' (exacto)' : ''}`,
                    datos: { id, fecha: body.fecha, tipo: body.tipo, monto: Number(body.monto || 0), estimado: body.estimado }
                });
                _notificarCambio();
                return ok({ status: 'success', data: [], aviso: body._avisoEst || null });
            } catch (e) { return err(e.message); }
        }

        // ── DELETE recaudacion (por UUID en index) ───────────────────
        if (action === 'delete') {
            try {
                const id = body.index;
                const { error } = await dbRec.from('recaudaciones').delete().eq('id', id);
                if (error) throw error;
                _sbAudit('Eliminar Recaudación', {
                    idAfectado: id,
                    detalle: `Recaudación eliminada | ID: ${String(id || '').substring(0, 8)}`,
                    datos: { id }
                });
                _notificarCambio();
                return succ();
            } catch (e) { return err(e.message); }
        }

        // ── UPDATE DIVISOR ───────────────────────────────────────────
        if (action === 'updateDivisor') {
            try {
                const { error } = await dbRec.from('divisores').upsert({
                    id: body.fecha,
                    fecha: body.fecha,
                    valor: Number(body.divisor)
                }, { onConflict: 'fecha' });
                if (error) throw error;
                _sbAudit('Actualizar Divisor', {
                    detalle: `Fecha: ${body.fecha} | Divisor: ${body.divisor}`,
                    datos: { fecha: body.fecha, divisor: Number(body.divisor) }
                });
                _notificarCambio();
                return succ();
            } catch (e) { return err(e.message); }
        }

        // ── IMPORT ALL (restaurar backup / vaciar nube) ──────────────
        if (action === 'importAll') {
            try {
                const importData = body.data || body;
                const datos  = importData.datos  || importData.data  || [];
                const notas  = importData.notas  || importData.notes || [];
                const divs   = importData.divisores || {};

                // 1. Vaciar tablas
                await Promise.all([
                    dbRec.from('recaudaciones').delete().neq('id', '__never__'),
                    dbRec.from('notas_recaudacion').delete().neq('id', '__never__'),
                    dbRec.from('divisores').delete().neq('id', '__never__')
                ]);

                // 2. Insertar nuevos datos
                const ops = [];
                if (datos.length > 0) {
                    ops.push(dbRec.from('recaudaciones').insert(
                        datos.map(d => ({
                            id: crypto.randomUUID(),
                            fecha: d.fecha,
                            tipo: d.tipo || 'Sin Tipo',
                            monto: Number(d.monto) || 0
                        }))
                    ));
                }
                if (notas.length > 0) {
                    ops.push(dbRec.from('notas_recaudacion').insert(
                        notas.map(n => ({
                            id: crypto.randomUUID(),
                            created_at: n.fecha || n.created_at || new Date().toISOString(),
                            autor: n.autor || 'Admin',
                            mensaje: n.mensaje || '',
                            // Preservar foto, destacados, fijado y reacciones al re-insertar
                            // (antes se perdían al "Vaciar Nube y Archivar", borrando las imágenes).
                            foto_url: n.foto_url || null,
                            destacados: n.destacados || null,
                            pinned: n.pinned || false,
                            reactions: n.reactions || {}
                        }))
                    ));
                }
                const divEntries = Object.entries(divs).filter(([, v]) => v);
                if (divEntries.length > 0) {
                    ops.push(dbRec.from('divisores').insert(
                        divEntries.map(([fecha, valor]) => ({
                            id: fecha,
                            fecha,
                            valor: Number(valor)
                        }))
                    ));
                }
                if (ops.length > 0) await Promise.all(ops);
                return succ();
            } catch (e) { return err(e.message); }
        }

        // ── NOTAS ────────────────────────────────────────────────────
        if (action === 'getNotes') {
            try {
                const { data } = await dbRec.from('notas_recaudacion')
                    .select('*').order('created_at', { ascending: false });
                const mapped = (data || []).map(m => ({
                    uuid: m.id,
                    originalIndex: m.id,
                    fecha: m.created_at,
                    autor: m.autor || 'Admin',
                    socId: m.socio_id || '',
                    mensaje: m.mensaje || '',
                    pinned: m.pinned || false,
                    reactions: m.reactions || {},
                    foto_url: m.foto_url || '',
                    destacados: m.destacados || ''
                }));
                mapped.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
                return ok({ data: mapped });
            } catch (e) { return ok({ data: [] }); }
        }

        if (action === 'addNote') {
            try {
                await dbRec.from('notas_recaudacion').insert({
                    id: crypto.randomUUID(),
                    autor: body.autor || 'Admin',
                    socio_id: body.socId || null,
                    mensaje: body.mensaje || '',
                    foto_url: body.foto_url || null,
                    destacados: body.destacados || null
                });
            } catch (e) { console.error('[supabase-config] addNote:', e); }
            return ok({ success: true });
        }

        if (action === 'deleteNote') {
            try {
                const noteId = body.index;
                if (noteId) await dbRec.from('notas_recaudacion').delete().eq('id', noteId);
            } catch (e) { console.error('[supabase-config] deleteNote:', e); }
            return ok({ success: true });
        }

        if (action === 'togglePin') {
            try {
                await dbRec.from('notas_recaudacion').update({ pinned: body.pinned }).eq('id', body.id);
                _notificarCambio();
            } catch(e) {}
            return ok({ success: true });
        }

        if (action === 'toggleReaction') {
            try {
                const { data: rd } = await dbRec.from('notas_recaudacion').select('reactions').eq('id', body.id).maybeSingle();
                const r = rd?.reactions || {};
                const arr = Array.isArray(r[body.emoji]) ? [...r[body.emoji]] : [];
                const user = body.user || 'Anon';
                const pos = arr.indexOf(user);
                if (body.add && pos === -1) arr.push(user);
                else if (!body.add && pos !== -1) arr.splice(pos, 1);
                if (arr.length === 0) delete r[body.emoji]; else r[body.emoji] = arr;
                await dbRec.from('notas_recaudacion').update({ reactions: r }).eq('id', body.id);
                _notificarCambio();
            } catch(e) {}
            return ok({ success: true });
        }

        // ── AQ_URL_GET sin acción → datos esperados para arqueo de caja ─────
        if (!action) {
            try {
                const [recRes, divRes] = await Promise.all([
                    dbRec.from('recaudaciones').select('fecha, tipo, monto, arqueado'),
                    dbRec.from('divisores').select('fecha, valor').order('fecha', { ascending: false }).limit(1)
                ]);
                const recs = recRes.data || [];
                const lastDivRow = (divRes.data || [])[0];
                const lastDivisor = lastDivRow ? Number(lastDivRow.valor) : 1;
                const lastDivisorDate = lastDivRow ? lastDivRow.fecha : '';

                // totalAcumulado ×100 — arqueo.js divide /100 para mostrar en pesos
                const totalAcumulado = recs.reduce((s, r) => s + Number(r.monto || 0), 0) * 100;

                // Recaudaciones del día con el último divisor
                const recsDelDia = lastDivisorDate ? recs.filter(r => r.fecha === lastDivisorDate) : [];
                const totalLastDivisorDay = recsDelDia.reduce((s, r) => s + Number(r.monto || 0), 0) * 100;

                // Desglose por tipo (×100)
                const tiposMap = {};
                recsDelDia.forEach(r => {
                    const t = r.tipo || 'Sin Tipo';
                    tiposMap[t] = (tiposMap[t] || 0) + Number(r.monto || 0);
                });
                const desgloseEsperado = Object.entries(tiposMap)
                    .map(([tipo, monto]) => ({ tipo, monto: monto * 100 }));

                // Recaudaciones pendientes de verificar en caja
                const pendientes = recs.filter(r => !r.arqueado);
                const sinVerificar = pendientes.map(r => {
                    const p = (r.fecha || '').split('-');
                    return { tipo: r.tipo || 'Sin Tipo', fecha: r.fecha, label: `${r.tipo} (${p[2]}/${p[1]})` };
                });

                // Desglose de pendientes agrupado por fecha (con montos reales)
                const _pfMap = {};
                pendientes.forEach(r => {
                    const f = r.fecha || '';
                    if (!_pfMap[f]) _pfMap[f] = {};
                    const t = r.tipo || 'Sin Tipo';
                    _pfMap[f][t] = (_pfMap[f][t] || 0) + Number(r.monto || 0);
                });
                const desglosePorFecha = Object.entries(_pfMap)
                    .sort(([a], [b]) => b.localeCompare(a))
                    .map(([fecha, tipos]) => ({
                        fecha,
                        tipos: Object.entries(tipos).map(([tipo, monto]) => ({ tipo, monto: monto * 100 })),
                        total: Object.values(tipos).reduce((s, m) => s + m, 0) * 100
                    }));

                return _mockOk({ totalAcumulado, totalLastDivisorDay, lastDivisor, lastDivisorDate, desgloseEsperado, sinVerificar, desglosePorFecha });
            } catch(e) {
                return _mockOk({ totalAcumulado: 0, totalLastDivisorDay: 0, lastDivisor: 1, lastDivisorDate: '', desgloseEsperado: [] });
            }
        }

        // Cualquier otra acción: pasar a GAS
        return _origFetch(url, options);
    };
})();

// ── Sincronización automática al recuperar conexión ───────────────────────────
window.addEventListener('online', () => {
    setTimeout(() => {
        if (typeof window._scSincronizar === 'function') window._scSincronizar();
    }, 1500); // esperar 1.5s para que la red se estabilice
});

// ── Verificar ops pendientes al cargar ────────────────────────────────────────
window.addEventListener('load', () => {
    setTimeout(() => {
        try {
            const pend = JSON.parse(localStorage.getItem('sc_ops_pendientes') || '[]');
            if (pend.length === 0) return;
            if (navigator.onLine) {
                // Hay conexión → sincronizar automáticamente
                if (typeof window._scSincronizar === 'function') window._scSincronizar();
            } else {
                // Sin conexión → avisar cuántos hay pendientes
                if (typeof showToast === 'function') {
                    showToast(`Sin conexión — ${pend.length} operación${pend.length !== 1 ? 'es' : ''} pendiente${pend.length !== 1 ? 's' : ''} 📶`, 'warning');
                }
            }
        } catch(e) {}
    }, 3000); // esperar 3s para que la app cargue y showToast esté disponible
});

// ── Helpers globales para responsables desde Supabase ────────────────────────────
window.sbCargarResponsables = async function() {
    try {
        const { data, error } = await dbSoc.from('config_sistema')
            .select('valor').eq('clave', 'responsables').maybeSingle();
        if (error || !data || !data.valor) return;
        const lista = JSON.parse(data.valor);
        if (!Array.isArray(lista) || lista.length === 0) return;
        // La lista de `config_sistema` viene sin PINs a propósito. Escribirla
        // tal cual borraba el PIN local que cargarCredenciales() acababa de
        // poner: estas dos cargas corren en paralelo al arrancar y ganaba la
        // última en responder. responsables_aplicarDesdeNube() fusiona.
        if (typeof responsables_aplicarDesdeNube === 'function') {
            responsables_aplicarDesdeNube(lista);
        } else {
            localStorage.setItem('fondo_responsables', JSON.stringify(lista));
            if (typeof responsables_poblarLoginSelector === 'function') responsables_poblarLoginSelector();
        }
        console.log('[SB-RESP] Responsables cargados desde Supabase:', lista.length);
    } catch(e) {}
};

window.sbSyncResponsables = async function() {
    try {
        const { data } = await dbSoc.from('config_sistema')
            .select('clave').eq('clave', 'responsables').maybeSingle();
        if (data) return; // ya existen en Supabase
        const localStr = localStorage.getItem('fondo_responsables');
        if (!localStr) return;
        const lista = JSON.parse(localStr);
        if (!Array.isArray(lista) || lista.length === 0) return;
        const listaSinPins = lista.map(function(r) { return { ini: r.ini, area: r.area }; });
        await dbSoc.from('config_sistema').upsert(
            { clave: 'responsables', valor: JSON.stringify(listaSinPins), updated_at: new Date().toISOString() },
            { onConflict: 'clave' }
        );
        console.log('[SB-RESP] Responsables sincronizados a Supabase:', listaSinPins.length);
    } catch(e) {}
};

// ── Arqueo de caja → Supabase ────────────────────────────────────────────────────
function _aqPeriodoActual() {
    const hoy = new Date();
    const anio = hoy.getFullYear(), mes = hoy.getMonth();
    let inicio;
    if (hoy.getDate() >= 15) {
        inicio = new Date(anio, mes, 15);
    } else {
        inicio = new Date(anio, mes - 1, 15);
    }
    return inicio.toISOString().split('T')[0];
}

window.sbGuardarArqueo = async function(payload) {
    const periodo = _aqPeriodoActual();
    const row = {
        periodo,
        conteo: payload.conteoActual || {},
        movimiento_display: payload.movimientoDisplay || {},
        total_retirado: payload.totalRetirado || 0,
        total_contado: payload.totalContado || 0,
        // null cuando el esperado todavía no llegó de la nube. Antes el `|| 0`
        // lo convertía en 0 y la diferencia quedaba invertida (ver arqueo.js).
        total_esperado: payload.totalEsperado == null ? null : payload.totalEsperado,
        total_anticipos_nomina: payload.totalAnticiposNomina || 0,
        diferencia: payload.diferencia == null ? null : payload.diferencia,
        divisor_planta: String(payload.divisorPlanta || '1'),
        divisor_part_time: String(payload.divisorPartTime || '1'),
        // Firmas de los desgloses ya restados de este conteo. Van en la MISMA
        // fila que el conteo para que no puedan quedar en desacuerdo: quien
        // pisa uno pisa la otra, y la app repone lo que falte.
        anticipos_aplicados: Array.isArray(payload.anticiposAplicados) ? payload.anticiposAplicados : [],
        updated_at: new Date().toISOString()
    };
    let { error } = await dbSoc.from('arqueo_estado').upsert(row, { onConflict: 'periodo' });
    // Sin la columna todavía (la app se desplegó antes de correr
    // migracion-arqueo-anticipos-aplicados.sql) se guarda sin ella: el conteo
    // es el dato que no se puede perder.
    if (error && /anticipos_aplicados/.test(error.message || '')) {
        console.warn('[AQ-SB] falta la columna anticipos_aplicados — guardando sin ella. Corre migracion-arqueo-anticipos-aplicados.sql.');
        delete row.anticipos_aplicados;
        ({ error } = await dbSoc.from('arqueo_estado').upsert(row, { onConflict: 'periodo' }));
    }
    if (error) throw new Error(error.message);
};

window.sbCargarArqueo = async function() {
    // `anticiposAplicados` solo se incluye si la columna existe. Mandarlo como
    // [] cuando falta sería peor que no mandarlo: la app borraría su lista
    // local y volvería a restar anticipos ya descontados.
    const _fila = f => {
        const d = { conteoActual: f.conteo || {}, movimientoDisplay: f.movimiento_display || {}, totalRetirado: f.total_retirado || 0, esArchivado: false };
        if (Array.isArray(f.anticipos_aplicados)) d.anticiposAplicados = f.anticipos_aplicados;
        return d;
    };
    const periodo = _aqPeriodoActual();
    // Intenta el período actual primero
    let { data, error } = await dbSoc.from('arqueo_estado')
        .select('*').eq('periodo', periodo).maybeSingle();
    if (!error && data) return _fila(data);
    // Fallback: el más reciente de cualquier período
    const { data: fb } = await dbSoc.from('arqueo_estado')
        .select('*').order('updated_at', { ascending: false }).limit(1).maybeSingle();
    if (fb) return _fila(fb);
    return null;
};

window.sbArchivarArqueo = async function(payload) {
    const cierre = {
        total_contado: payload.totalContado || 0,
        diferencia: payload.diferencia || 0,
        total_retirado: payload.totalRetirado || 0,
        conteo_actual: payload.conteoActual || {},
        movimiento_display: payload.movimientoDisplay || {},
        total_esperado: payload.totalEsperado || 0,
        total_anticipos_nomina: payload.totalAnticiposNomina || 0,
        divisor_planta: parseFloat(payload.divisorPlanta) || 1,
        divisor_pt: parseFloat(payload.divisorPartTime) || 1,
        divisor_part_time: String(payload.divisorPartTime || '1')
    };
    const { error } = await dbSoc.from('arqueo_cierres').insert(cierre);
    if (error) throw new Error(error.message);
    const periodo = _aqPeriodoActual();
    await dbSoc.from('arqueo_estado').delete().eq('periodo', periodo);
};

// ── Arqueo backups (Vista Último) → Supabase ─────────────────────────────────────
window.sbGuardarBackup = async function(backup) {
    const row = {
        fecha_texto: backup.fecha,
        total_contado: backup.totalContado || 0,
        total_esperado: backup.esperado || 0,
        total_anticipos: backup.anticipos || 0,
        total_retiros: backup.retiros || 0,
        diferencia: backup.diferencia || 0,
        conteo: backup.conteo || {},
        rastros: backup.rastros || {}
    };
    await dbSoc.from('arqueo_backups').upsert(row, { onConflict: 'fecha_texto', ignoreDuplicates: true });
};

window.sbCargarBackups = async function() {
    const { data, error } = await dbSoc.from('arqueo_backups')
        .select('*').order('fecha', { ascending: false }).limit(30);
    if (error || !data) return [];
    return data.map(r => ({
        fecha: r.fecha_texto || r.fecha,
        fecha_iso: r.fecha,
        totalContado: r.total_contado || 0,
        esperado: r.total_esperado || 0,
        anticipos: r.total_anticipos || 0,
        retiros: r.total_retiros || 0,
        diferencia: r.diferencia || 0,
        conteo: r.conteo || {},
        rastros: r.rastros || {}
    }));
};

// Fechas de los cierres de verdad (los que se hicieron con "Archivar Informe
// Final"). Sirven para distinguir, en el historial, un cierre de una foto
// automática: archivar escribe en arqueo_cierres y en arqueo_backups en la
// misma llamada, con segundos de diferencia, así que un respaldo es un cierre
// si hay un cierre a menos de dos minutos.
window.sbCargarCierresFechas = async function() {
    const { data, error } = await dbSoc.from('arqueo_cierres')
        .select('fecha').order('fecha', { ascending: false }).limit(200);
    if (error || !data) return [];
    return data.map(r => Date.parse(r.fecha)).filter(t => !isNaN(t));
};

window.sbSyncBackupsLocales = async function() {
    const historial = JSON.parse(localStorage.getItem('arqueoBackupHistorial_List') || '[]');
    if (!historial.length) return;
    for (const b of historial) {
        try { await window.sbGuardarBackup(b); } catch(e) {}
    }
};

// ── Realtime broadcast: recargar UI cuando otra app cambia datos ───────────────
window.addEventListener('load', () => {
    let _rt = null;
    _recBroadcast
        .on('broadcast', { event: 'changed' }, () => {
            clearTimeout(_rt);
            _rt = setTimeout(() => {
                if (typeof cargarRecaudaciones === 'function') cargarRecaudaciones(true);
                const notasTab = document.getElementById('tab-notas');
                if (notasTab && notasTab.classList.contains('active') && typeof notasCargar === 'function') notasCargar();
            }, 500);
        })
        .subscribe();

    // Notificar al admin cuando se registra una recaudación nueva (desde cualquier app).
    // Debounce: una "Recaudación del Día" puede insertar varias filas → 1 sola notificación.
    try {
        let _recNTimer = null, _recNCount = 0, _recNTotal = 0;
        dbRec.channel('rec-nueva-rt')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'recaudaciones' }, (payload) => {
                const r = (payload && payload.new) || {};
                _recNCount++; _recNTotal += Number(r.monto) || 0;
                clearTimeout(_recNTimer);
                _recNTimer = setTimeout(() => {
                    if (typeof notificarAdmin === 'function') {
                        const tit = _recNCount === 1 ? 'Nueva recaudación' : (_recNCount + ' recaudaciones nuevas');
                        notificarAdmin(tit, 'Total: ' + _fmtMoneyAdmin(_recNTotal), 'success');
                    }
                    _recNCount = 0; _recNTotal = 0;
                    if (typeof cargarRecaudaciones === 'function') cargarRecaudaciones(true);
                }, 1200);
            })
            .subscribe();
    } catch (e) { console.warn('[rec] realtime no disponible:', e); }
});
