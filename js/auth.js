// ============================================================
// AUTENTICACIÓN, LOGIN, SESIÓN E INACTIVIDAD
// ============================================================

// ══════════════════════════════════════════════════════════════════════
// TEMAS: claro · oscuro · negro
//
// Mismos nombres y colores que diario.propi y propi.solicitada, para que
// elegir el mismo tema deje las tres apps iguales. Queda guardado en ESTE
// equipo, así que cada persona puede tener el suyo.
//
// Negro se aplica encima de Oscuro (las dos clases juntas): reutiliza sus
// 200 reglas y solo empuja los fondos a negro puro.
// ══════════════════════════════════════════════════════════════════════
const TEMAS_APP = ['claro', 'oscuro', 'negro'];
const TEMA_COLOR_APP = { claro: '#1e3a5f', oscuro: '#0f172a', negro: '#000000' };
const TEMA_ICONO = { claro: '☀️', oscuro: '🌙', negro: '⚫' };
const TEMA_KEY_APP = 'fondo_tema';

function temaActualApp() {
    try {
        const t = localStorage.getItem(TEMA_KEY_APP);
        if (TEMAS_APP.includes(t)) return t;
        // Migración: quien ya tenía el modo oscuro del botón 🌙 sigue en oscuro
        if (localStorage.getItem('fondo_dark_mode') === '1') return 'oscuro';
    } catch (e) {}
    return 'claro';
}

function aplicarTema(nombre) {
    if (!TEMAS_APP.includes(nombre)) nombre = 'claro';
    const oscuro = (nombre === 'oscuro' || nombre === 'negro');
    document.body.classList.toggle('dark-mode', oscuro);
    document.body.classList.toggle('tema-negro', nombre === 'negro');
    document.documentElement.classList.remove('pre-oscuro', 'pre-negro');
    try {
        localStorage.setItem(TEMA_KEY_APP, nombre);
        // Se mantiene la marca vieja por si algún módulo todavía la consulta
        localStorage.setItem('fondo_dark_mode', oscuro ? '1' : '0');
    } catch (e) {}
    const btn = document.getElementById('darkModeBtn');
    if (btn) btn.textContent = TEMA_ICONO[nombre];
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', TEMA_COLOR_APP[nombre]);
    document.querySelectorAll('.tema-opt').forEach(b => {
        b.classList.toggle('activo', b.getAttribute('data-tema') === nombre);
    });
    const pick = document.getElementById('temaPicker');
    if (pick) pick.classList.remove('abierto');
}

function temaPicker_toggle(ev) {
    if (ev) ev.stopPropagation();
    const pick = document.getElementById('temaPicker');
    if (pick) pick.classList.toggle('abierto');
}

// Se deja por compatibilidad: algún atajo o enlace viejo puede seguir llamándola.
function toggleDarkMode() {
    aplicarTema(temaActualApp() === 'claro' ? 'oscuro' : 'claro');
}

(function() {
    aplicarTema(temaActualApp());
    // Tocar fuera cierra el selector
    document.addEventListener('click', () => {
        const pick = document.getElementById('temaPicker');
        if (pick) pick.classList.remove('abierto');
    });
})();

// ══════════════════════════════════════════════════════════════════════
// INGRESO: el PIN se comprueba en el SERVIDOR (función seg_admin_verificar).
// El navegador nunca recibe los PIN guardados: en Supabase están cifrados y
// sus tablas cerradas. Con 5 errores seguidos ese responsable queda
// bloqueado 15 minutos.
//
// Sin conexión: si este equipo ya entró antes con ese responsable, se
// acepta el mismo PIN comparándolo con una huella local (SHA-256 con sal
// propia del equipo). Nunca se guarda el PIN en sí.
// ══════════════════════════════════════════════════════════════════════
const PIN_VERIF_KEY = 'fs_pin_verif';
const PIN_SAL_KEY   = 'fs_pin_sal';

async function _pinHuellaLocal(respVal, pin) {
    try {
        let sal = localStorage.getItem(PIN_SAL_KEY);
        if (!sal) {
            sal = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('');
            localStorage.setItem(PIN_SAL_KEY, sal);
        }
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sal + '|' + respVal + '|' + pin));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) { return ''; }
}
function _pinVerifLeer() {
    try { return JSON.parse(localStorage.getItem(PIN_VERIF_KEY)) || {}; } catch (e) { return {}; }
}
async function _pinVerifGuardar(respVal, pin) {
    const h = await _pinHuellaLocal(respVal, pin);
    if (!h) return;
    const t = _pinVerifLeer(); t[respVal] = h;
    try { localStorage.setItem(PIN_VERIF_KEY, JSON.stringify(t)); } catch (e) {}
}
async function _pinVerifOffline(respVal, pin) {
    const guardada = _pinVerifLeer()[respVal];
    if (!guardada) return { ok: false, motivo: 'red' };
    const h = await _pinHuellaLocal(respVal, pin);
    return h && h === guardada ? { ok: true, metodo: 'sin_conexion', offline: true } : { ok: false, motivo: 'pin' };
}

// Comprueba el PIN de un responsable. Devuelve { ok, motivo, metodo }.
async function verificarPinResponsable(respVal, pin) {
    const [ini, area] = String(respVal || '').split('|');
    try {
        const { data, error } = await dbSoc.rpc('seg_admin_verificar', { p_ini: ini || '', p_area: area || '', p_pin: pin });
        if (error) throw error;
        return data || { ok: false, motivo: 'pin' };
    } catch (e) {
        return await _pinVerifOffline(respVal, pin);
    }
}

function _pinMotivoTexto(r) {
    const m = (r && r.motivo) || 'pin';
    if (m === 'bloqueado') return 'Demasiados intentos fallidos. Espera 15 minutos.';
    if (m === 'red')       return 'Sin conexión: no se puede comprobar el PIN. Revisa internet.';
    if (m === 'formato')   return 'El PIN debe tener exactamente 4 dígitos.';
    if (m === 'clave')     return 'Clave de recuperación incorrecta.';
    return 'PIN incorrecto. Inténtalo de nuevo.';
}

let _loginEnCurso = false;
async function intentarLogin() {
    if (_loginEnCurso) return;
    const pin    = document.getElementById('pinInput').value.trim();
    const errEl  = document.getElementById('loginError');
    const respSel = document.getElementById('loginResponsable');
    const respVal = respSel ? respSel.value : '';
    if (!respVal) {
        errEl.textContent = 'Selecciona tu nombre antes de ingresar.';
        errEl.style.display = 'block';
        if (respSel) { respSel.style.borderColor = 'var(--danger)'; setTimeout(()=>respSel.style.borderColor='',1500); }
        return;
    }
    if (!pin) return;

    _loginEnCurso = true;
    errEl.style.display = 'block';
    errEl.textContent = 'Verificando…';
    let r;
    try { r = await verificarPinResponsable(respVal, pin); }
    finally { _loginEnCurso = false; }

    if (r && r.ok) {
        if (!r.offline) _pinVerifGuardar(respVal, pin);
        errEl.style.display = 'none';
        errEl.textContent = 'PIN incorrecto. Inténtalo de nuevo.';
        sessionStorage.setItem(SESSION_KEY, 'ok');
        sessionStorage.setItem(SESION_RESP_KEY, respVal);
        localStorage.setItem(LAST_RESP_KEY, respVal);
        // Auditar inicio de sesión (diferido para que sbAuditLog esté disponible)
        setTimeout(() => {
            if (typeof window.sbAuditLog === 'function') {
                window.sbAuditLog('Acceso', {
                    usuario: respVal,
                    detalle: 'Inicio de sesión exitoso' + (r.offline ? ' (sin conexión)' : ''),
                    datos: {
                        responsable: respVal,
                        metodo: r.offline ? 'sin_conexion' : (r.metodo === 'personal' ? 'pin_personal_nube' : 'pin_global')
                    }
                });
            }
        }, 600);
        // El campo del PIN se vacía: no debe quedar el PIN escrito en el HTML,
        // escondido dentro del overlay, mientras se usa la app.
        // (El campo ya no es type="password"; se tapa con la clase .pin-oculto.)
        const _pin = document.getElementById('pinInput');
        if (_pin) _pin.value = '';

        const overlay = document.getElementById('loginOverlay');
        overlay.style.transition = 'opacity 0.4s';
        overlay.style.opacity = '0';
        setTimeout(() => { overlay.style.display = 'none'; iniciarApp(); }, 400);
    } else {
        errEl.textContent = _pinMotivoTexto(r);
        errEl.style.display = 'block';
        document.getElementById('pinInput').value = '';
        document.getElementById('pinInput').focus();
        const inp = document.getElementById('pinInput');
        inp.style.borderColor = 'var(--danger)';
        inp.style.animation = 'shake 0.4s';
        setTimeout(() => { inp.style.borderColor = ''; inp.style.animation = ''; }, 500);
    }
}

// Actualiza el hint del PIN según si el responsable tiene PIN personal o usa el global
function actualizarHintPin() {
    const respVal = document.getElementById('loginResponsable').value;
    const hint    = document.getElementById('pinHint');
    if (!hint) return;
    if (!respVal) { hint.innerHTML = ''; return; }
    const tienePinNube  = !!credencialesCache[respVal];
    hint.innerHTML = tienePinNube
        ? '<span style="color:var(--success);font-size:0.78em;font-weight:700;">🔐 Usa tu PIN personal</span>'
        : '<span style="color:var(--warning);font-size:0.78em;font-weight:700;">🔓 Usa el PIN del sistema</span>';
}

function togglePinVista() {
    const inp = document.getElementById('pinInput');
    const eye = document.getElementById('pinEye');
    // Se tapa y destapa con la clase, no cambiando el type: el campo nunca
    // vuelve a ser type="password" (ver .pin-oculto en styles.css).
    const oculto = inp.classList.toggle('pin-oculto');
    eye.textContent = oculto ? '👁' : '🙈';
}

function toggleRecuperar() {
    const panel = document.getElementById('recoverPanel');
    panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
    if (panel.style.display === 'block') document.getElementById('claveRecuperar').focus();
}

// ===== CIERRE DE SESION Y TEMPORIZADOR DE INACTIVIDAD =====
let inactividadTimeout = null;
let inactividadInterval = null;
let tiempoRestante = INACTIVIDAD_MS;
let _ultimaActividad = Date.now(); // hora real de la última actividad

function cerrarSesion(silencioso = false) {
    // Archivar el arqueo antes de soltar la sesión. Cerrar sesión es una señal
    // clara de "terminé", así que se salta el freno de las 2 horas que sí
    // aplica al cambiar de app (ver aq_archivarAlCerrar).
    if (typeof aq_archivarAlCerrar === 'function') {
        try { aq_archivarAlCerrar(true); } catch (e) {}
    }

    // Auditar cierre de sesión antes de limpiar sessionStorage
    const _sesResp = sessionStorage.getItem('fs_sesion_responsable') || '';
    if (_sesResp && typeof window.sbAuditLog === 'function') {
        window.sbAuditLog('Cierre de Sesión', {
            usuario: _sesResp,
            detalle: silencioso ? 'Cierre automático por inactividad (15 min)' : 'Cierre de sesión manual',
            datos: { motivo: silencioso ? 'inactividad' : 'manual' }
        });
    }
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESION_RESP_KEY);
    const respBadge = document.getElementById('sesionRespBadge');
    if (respBadge) respBadge.style.display = 'none';
    clearTimeout(inactividadTimeout);
    clearInterval(inactividadInterval);
    // Vacío y tapado para el próximo ingreso. Nunca vuelve a ser
    // type="password": se tapa con la clase (ver .pin-oculto en styles.css).
    const _pinSalir = document.getElementById('pinInput');
    _pinSalir.value = "";
    _pinSalir.classList.add('pin-oculto');
    const _ojoSalir = document.getElementById('pinEye');
    if (_ojoSalir) _ojoSalir.textContent = '👁';
    document.getElementById('loginError').style.display = "none";
    document.getElementById('recoverPanel').style.display = "none";
    document.getElementById('claveRecuperar').value = "";
    document.getElementById('recoverMsg').textContent = "";
    document.getElementById('inactividadBadge').style.display = "none";
    const overlay = document.getElementById('loginOverlay');
    overlay.style.opacity = "0";
    overlay.style.display = "flex";
    overlay.style.transition = "opacity 0.4s";
    setTimeout(() => { overlay.style.opacity = "1"; }, 10);
    if (!silencioso) showToast("Sesion cerrada", "success");
    else showToast("Sesion cerrada por inactividad (15 min)", "error");
    setTimeout(() => document.getElementById('pinInput').focus(), 450);
}

// Arranca el contador usando el tiempo REAL transcurrido desde la última actividad.
// Calcular tiempoRestante con Date.now() (no restando 1s) hace que el cierre sea
// correcto aunque el timer se haya congelado en segundo plano: al reanudar, el
// primer tick refleja el tiempo real y cierra si ya pasaron los 15 min.
function _arrancarContadorInactividad() {
    clearTimeout(inactividadTimeout);
    clearInterval(inactividadInterval);
    const badge = document.getElementById('inactividadBadge');
    const _tick = () => {
        tiempoRestante = INACTIVIDAD_MS - (Date.now() - _ultimaActividad);
        const mins = Math.max(0, Math.floor(tiempoRestante / 60000));
        const secs = Math.max(0, Math.floor((tiempoRestante % 60000) / 1000));
        const timerEl = document.getElementById('inactividadTimer');
        if (timerEl) timerEl.textContent = mins + ":" + String(secs).padStart(2, "0");
        if (badge) badge.style.display = (tiempoRestante <= 2 * 60 * 1000) ? "flex" : "none";
        if (tiempoRestante <= 0) {
            clearInterval(inactividadInterval);
            cerrarSesion(true);
        }
    };
    inactividadInterval = setInterval(_tick, 1000);
    inactividadTimeout = setTimeout(() => cerrarSesion(true), Math.max(0, INACTIVIDAD_MS - (Date.now() - _ultimaActividad)));
}

function resetearInactividad() {
    if (!sessionStorage.getItem(SESSION_KEY)) return;
    _ultimaActividad = Date.now();
    tiempoRestante = INACTIVIDAD_MS;
    const badge = document.getElementById('inactividadBadge');
    if (badge) badge.style.display = "none";
    _arrancarContadorInactividad();
}

// Verifica el tiempo real al volver a primer plano; cierra si ya venció, o reanuda
// el contador con el tiempo restante real (sin regalar otros 15 min).
function _verificarInactividadAlVolver() {
    if (!sessionStorage.getItem(SESSION_KEY)) return;
    if (Date.now() - _ultimaActividad >= INACTIVIDAD_MS) cerrarSesion(true);
    else _arrancarContadorInactividad();
}

function iniciarWatchdogInactividad() {
    const eventos = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "click"];
    eventos.forEach(ev => document.addEventListener(ev, resetearInactividad, { passive: true }));
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') _verificarInactividadAlVolver();
    });
    window.addEventListener('focus', _verificarInactividadAlVolver);
    resetearInactividad();
}

// Recuperación desde la pantalla de ingreso: con la clave de recuperación
// se define un PIN del sistema nuevo. Ambas cosas las comprueba y guarda el
// servidor; el PIN nuevo vale para todos los que entran con el PIN del sistema.
async function recuperarPin() {
    const clave = document.getElementById('claveRecuperar').value.trim();
    const msg   = document.getElementById('recoverMsg');
    if (!clave) return;
    msg.style.color = 'var(--secondary)';
    msg.textContent = 'Verificando…';
    let r;
    try {
        const { data, error } = await dbSoc.rpc('seg_admin_recup_verificar', { p_clave: clave });
        if (error) throw error;
        r = data || { ok: false, motivo: 'clave' };
    } catch (e) { r = { ok: false, motivo: 'red' }; }
    if (!r.ok) {
        msg.style.color = 'var(--danger)';
        msg.textContent = r.motivo === 'clave' ? 'Clave de recuperacion incorrecta.' : _pinMotivoTexto(r);
        return;
    }
    const nuevo = prompt('Clave correcta. Ingresa el nuevo PIN del sistema (4 digitos):');
    if (!nuevo || !/^[0-9]{4}$/.test(nuevo)) {
        msg.style.color = 'var(--danger)';
        msg.textContent = 'El PIN debe ser exactamente 4 digitos numericos.';
        return;
    }
    try {
        const { data, error } = await dbSoc.rpc('seg_admin_recuperar_global', { p_clave_recup: clave, p_nuevo: nuevo });
        if (error) throw error;
        r = data || { ok: false };
    } catch (e) { r = { ok: false, motivo: 'red' }; }
    if (!r.ok) {
        msg.style.color = 'var(--danger)';
        msg.textContent = 'No se pudo guardar: ' + _pinMotivoTexto(r);
        return;
    }
    if (typeof window.sbAuditLog === 'function') {
        window.sbAuditLog('Recuperar PIN Global', { detalle: 'PIN del sistema redefinido con la clave de recuperación', datos: { clave: 'pin' } });
    }
    msg.style.color = 'var(--success)';
    msg.textContent = 'PIN del sistema actualizado. Ya puedes ingresar.';
    document.getElementById('claveRecuperar').value = '';
    document.getElementById('pinInput').value = '';
    document.getElementById('pinInput').focus();
}

// ── Sesión de responsable ─────────────────────────────────
function getSesionResponsable() { return sessionStorage.getItem(SESION_RESP_KEY) || ''; }
function getSesionResponsableObj() {
    const val = getSesionResponsable();
    if (!val) return { ini: '', area: '' };
    const parts = val.split('|');
    return { ini: parts[0] || '', area: parts[1] || '' };
}
