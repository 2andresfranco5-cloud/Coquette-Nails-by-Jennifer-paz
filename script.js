/* ==========================================================================
   PLANTILLA MAESTRA ESTÉTICA PRO — 100% CONFIGURABLE DESDE config.js
   3D (PC + Móvil Táctil + Giroscopio), Confirmación WhatsApp, Calendario,
   Panel Privado por Enlace + PIN, Recordatorios, Galería, Chat y Supabase
   ========================================================================== */

(() => {
  'use strict';

  const CFG = window.SALON_CONFIG || {};
  const SALON = {
    name: CFG.businessName || 'Mi Centro Estética',
    owner: CFG.ownerName || 'La Dueña',
    tagline: CFG.tagline || 'Estética de Uñas Profesional',
    phoneDisplay: CFG.phoneDisplay || '600 000 000',
    phoneIntl: CFG.phoneIntl || '34600000000',
    ownerHash: (CFG.ownerHash || '#admin').toLowerCase(),
  };

  const SB = CFG.supabase || {};
  const TABLE_PREFIX = SB.tablePrefix || 'cliente_';
  const T = {
    services: `${TABLE_PREFIX}services`,
    appointments: `${TABLE_PREFIX}appointments`,
    reminders: `${TABLE_PREFIX}reminders`,
    gallery: `${TABLE_PREFIX}gallery`,
    faqs: `${TABLE_PREFIX}faqs`,
    settings: `${TABLE_PREFIX}settings`,
  };

  const db =
    SB.url && SB.publishableKey && window.supabase && typeof window.supabase.createClient === 'function'
      ? window.supabase.createClient(SB.url, SB.publishableKey)
      : null;

  const STORAGE_KEY = `salonTemplate_${TABLE_PREFIX}v2`;

  const MONTHS_ES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  // Aplicar branding y paleta de colores desde config.js
  function applyBrandFromConfig() {
    const theme = CFG.theme || {};
    const root = document.documentElement.style;
    if (theme.bg) root.setProperty('--bg', theme.bg);
    if (theme.bgSoft) root.setProperty('--bg-soft', theme.bgSoft);
    if (theme.primaryDark) {
      root.setProperty('--plum-900', theme.primaryDark);
      root.setProperty('--text-main', theme.primaryDark);
    }
    if (theme.primary) {
      root.setProperty('--plum-700', theme.primary);
      root.setProperty('--plum-500', theme.primary);
    }
    if (theme.accent) root.setProperty('--rose-500', theme.accent);
    if (theme.gold) root.setProperty('--gold-500', theme.gold);

    document.getElementById('pageTitle').textContent = `${SALON.name} | ${SALON.owner} — ${SALON.tagline}`;
    if (CFG.logoImage) {
      document.getElementById('pageFavicon').href = CFG.logoImage;
      document.getElementById('brandLogoImg').src = CFG.logoImage;
    }
    if (CFG.heroImage) {
      document.getElementById('heroMainImg').src = CFG.heroImage;
    }

    document.querySelectorAll('[data-brand-name]').forEach((el) => (el.textContent = SALON.name));
    document.querySelectorAll('[data-owner-name]').forEach((el) => (el.textContent = SALON.owner));
    document.querySelectorAll('[data-phone-display]').forEach((el) => (el.textContent = SALON.phoneDisplay));

    const waBase = `https://wa.me/${SALON.phoneIntl}?text=${encodeURIComponent(`Hola ${SALON.owner}, quiero información sobre ${SALON.name}`)}`;
    document.querySelectorAll('[data-wa-link]').forEach((el) => (el.href = waBase));
    document.querySelectorAll('[data-tel-link]').forEach((el) => (el.href = `tel:+${SALON.phoneIntl}`));

    document.getElementById('heroTagline').textContent = SALON.tagline;
    document.getElementById('footerTagline').textContent = SALON.tagline;
    document.getElementById('heroTitleStart').textContent = CFG.heroTitleStart || 'Elegancia en cada';
    document.getElementById('heroTitleHighlight').textContent = CFG.heroTitleHighlight || 'detalle';
    document.getElementById('heroTitleEnd').textContent = CFG.heroTitleEnd || 'de tus uñas';
    document.getElementById('heroSubtitle').textContent = CFG.heroSubtitle || '';
  }

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(isoDate, days) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + Number(days));
    return toISODate(dt);
  }

  function formatDateES(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    return `${d} ${MONTHS_ES[m - 1].slice(0, 3)} ${y}`;
  }

  function daysUntil(isoDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = isoDate.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    return Math.round((target - today) / (1000 * 60 * 60 * 24));
  }

  function normalizePhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return SALON.phoneIntl;
    if (digits.length === 9) return `34${digits}`;
    return digits;
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const SCHEDULE_CFG = CFG.scheduleConfig || {};
  const SHIFT_HOURS = {
    morningStart: SCHEDULE_CFG.morningStart || '10:00',
    morningEnd: SCHEDULE_CFG.morningEnd || '13:30',
    afternoonStart: SCHEDULE_CFG.afternoonStart || '15:00',
    afternoonEnd: SCHEDULE_CFG.afternoonEnd || '20:00',
  };

  function getFallbackData() {
    return {
      ownerPin: CFG.defaultOwnerPin || '1234',
      scheduleText: CFG.scheduleText || 'Lunes a Sábado · Solo tardes: 15:00 – 20:00 (con cita previa)',
      morningEnabled: typeof SCHEDULE_CFG.morningEnabled === 'boolean' ? SCHEDULE_CFG.morningEnabled : false,
      afternoonEnabled: typeof SCHEDULE_CFG.afternoonEnabled === 'boolean' ? SCHEDULE_CFG.afternoonEnabled : true,
      morningStart: SCHEDULE_CFG.morningStart || '10:00',
      morningEnd: SCHEDULE_CFG.morningEnd || '13:30',
      afternoonStart: SCHEDULE_CFG.afternoonStart || '15:00',
      afternoonEnd: SCHEDULE_CFG.afternoonEnd || '20:00',
      slotStep: Number(SCHEDULE_CFG.slotStep) || 30,
      sundaysClosed: typeof SCHEDULE_CFG.sundaysClosed === 'boolean' ? SCHEDULE_CFG.sundaysClosed : true,
      blockedSlots: {},
      closedDays: [],
      locationText: CFG.locationText || 'Solicita ubicación por WhatsApp',
      mapsUrl: CFG.mapsUrl || 'https://www.google.com/maps',
      services: Array.isArray(CFG.services) ? CFG.services.map((s) => ({ ...s })) : [],
      gallery: Array.isArray(CFG.gallery) ? CFG.gallery.map((g) => ({ ...g })) : [],
      appointments: [],
      reminders: [],
      faqs: [
        { id: 'faq-1', keywords: 'precio, precios, cuesta, tarifa, cuanto', question: '¿Cuáles son los precios?', answer: 'DYNAMIC_PRICES' },
        { id: 'faq-2', keywords: 'cita, reservar, agenda, turno, hora', question: '¿Cómo pido una cita?', answer: `Ve a la sección "Pide tu Cita", elige servicio, fecha y hora, y pulsa confirmar. Quedará guardada en el calendario de ${SALON.owner} y te llevará a su WhatsApp.` },
        { id: 'faq-3', keywords: 'retoque, recorte, recordatorio, dias', question: '¿Cada cuánto es el retoque?', answer: 'Recomendamos realizar tu retoque cada 15 a 21 días. Al pedir cita puedes activar tu recordatorio automático.' },
        { id: 'faq-4', keywords: 'contacto, telefono, whatsapp', question: 'Contacto directo', answer: `Puedes escribir o llamar directamente a ${SALON.owner} en ${SALON.name} al WhatsApp ${SALON.phoneDisplay}.` },
      ],
    };
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getFallbackData();
      return { ...getFallbackData(), ...JSON.parse(raw) };
    } catch {
      return getFallbackData();
    }
  }

  let state = loadCache();
  let isCloudConnected = false;
  let isOwnerAuthenticated = false;
  let clientCalDate = new Date();
  let clientSelectedISO = toISODate(new Date());
  let ownerCalDate = new Date();
  let ownerSelectedISO = toISODate(new Date());
  let activeGalleryFilter = 'Todos';

  function saveCache() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function setCloudBadge(text) {
    const el = document.getElementById('cloudStatusBadge');
    if (el) el.textContent = text;
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  // =========================================================================
  // SINCRONIZACIÓN CON SUPABASE (OPCIONAL SEGÚN config.js)
  // =========================================================================
  async function syncFromSupabase(silent = true) {
    if (!db) {
      setCloudBadge('💾 Modo local (configura Supabase en config.js)');
      return false;
    }

    try {
      const [srvRes, appRes, remRes, galRes, faqRes, setRes] = await Promise.all([
        db.from(T.services).select('*').order('sort_order', { ascending: true }),
        db.from(T.appointments).select('*').order('appointment_date', { ascending: true }),
        db.from(T.reminders).select('*').order('next_date', { ascending: true }),
        db.from(T.gallery).select('*').order('created_at', { ascending: false }),
        db.from(T.faqs).select('*').order('created_at', { ascending: true }),
        db.from(T.settings).select('*').eq('id', 'main').maybeSingle(),
      ]);

      if (srvRes.error) throw srvRes.error;
      if (appRes.error) throw appRes.error;
      if (remRes.error) throw remRes.error;
      if (galRes.error) throw galRes.error;
      if (faqRes.error) throw faqRes.error;

      if (srvRes.data && srvRes.data.length) {
        state.services = srvRes.data.map((s) => ({
          id: s.id, name: s.name, price: s.price, duration: s.duration,
          icon: s.icon || '💅', description: s.description || '',
        }));
      }

      state.appointments = (appRes.data || []).map((a) => ({
        id: a.id, clientName: a.client_name, clientPhone: a.client_phone,
        service: a.service, price: a.price || '', date: a.appointment_date,
        time: a.appointment_time, status: a.status || 'Pendiente',
        reminderDays: a.reminder_days ?? 21, notes: a.notes || '',
      }));

      state.reminders = (remRes.data || []).map((r) => ({
        id: r.id, appointmentId: r.appointment_id, clientName: r.client_name,
        clientPhone: r.client_phone, service: r.service,
        intervalDays: r.interval_days ?? 21, nextDate: r.next_date,
        sent: Boolean(r.sent), message: r.message,
      }));

      if (galRes.data && galRes.data.length) {
        state.gallery = galRes.data.map((g) => ({
          id: g.id, clientName: g.client_name, service: g.service,
          caption: g.caption || '', image: g.image_url,
        }));
      }

      if (faqRes.data && faqRes.data.length) {
        state.faqs = faqRes.data.map((f) => ({
          id: f.id, keywords: f.keywords, question: f.question, answer: f.answer,
        }));
      }

      if (setRes.data) {
        state.ownerPin = setRes.data.owner_pin || state.ownerPin;
        state.scheduleText = setRes.data.schedule_text || state.scheduleText;
        if (typeof setRes.data.morning_enabled === 'boolean') state.morningEnabled = setRes.data.morning_enabled;
        if (typeof setRes.data.afternoon_enabled === 'boolean') state.afternoonEnabled = setRes.data.afternoon_enabled;
        if (setRes.data.schedule_config && typeof setRes.data.schedule_config === 'object') {
          const sc = setRes.data.schedule_config;
          if (sc.morningStart) state.morningStart = sc.morningStart;
          if (sc.morningEnd) state.morningEnd = sc.morningEnd;
          if (sc.afternoonStart) state.afternoonStart = sc.afternoonStart;
          if (sc.afternoonEnd) state.afternoonEnd = sc.afternoonEnd;
          if (sc.slotStep) state.slotStep = Number(sc.slotStep) || 30;
          if (typeof sc.sundaysClosed === 'boolean') state.sundaysClosed = sc.sundaysClosed;
          if (sc.blockedSlots && typeof sc.blockedSlots === 'object') state.blockedSlots = sc.blockedSlots;
          if (Array.isArray(sc.closedDays)) state.closedDays = sc.closedDays;
        }
        state.locationText = setRes.data.location_text || state.locationText;
        state.mapsUrl = setRes.data.maps_url || state.mapsUrl;
      }

      isCloudConnected = true;
      setCloudBadge('☁️ Conectado en tiempo real (Supabase)');
      saveCache();
      refreshClientView();
      renderChatChips();
      if (isOwnerAuthenticated) refreshOwnerDashboard();
      if (!silent) showToast('Datos sincronizados con Supabase ☁️');
      return true;
    } catch (err) {
      console.error('Error sincronizando con Supabase:', err);
      isCloudConnected = false;
      setCloudBadge('⚠️ Sin conexión (usando caché local)');
      if (!silent) showToast('No se pudo sincronizar con Supabase');
      return false;
    }
  }

  function subscribeRealtime() {
    if (!db) return;
    db.channel(`realtime-${TABLE_PREFIX}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: T.appointments }, (payload) => {
        syncFromSupabase(true).then(() => {
          if (isOwnerAuthenticated && payload.eventType === 'INSERT') {
            showToast('🔔 ¡Nueva reserva recibida en tu calendario!');
          }
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: T.reminders }, () => {
        syncFromSupabase(true);
      })
      .subscribe();
  }

  // =========================================================================
  // MOTOR 3D INTERACTIVO (RATÓN + TÁCTIL MÓVIL + GIROSCOPIO)
  // =========================================================================
  let gyroInitialized = false;

  function applyTiltAtPoint(card, clientX, clientY, maxTilt) {
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    card.classList.add('is-interacting');
    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  }

  function resetTilt(card) {
    card.classList.remove('is-interacting');
    card.style.transform = '';
  }

  function initMobileGyroscope() {
    if (gyroInitialized || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    const heroStage = document.querySelector('.hero-3d-stage');
    if (!heroStage) return;

    const startListening = () => {
      if (gyroInitialized) return;
      gyroInitialized = true;
      window.addEventListener(
        'deviceorientation',
        (ev) => {
          if (ev.gamma === null || ev.beta === null) return;
          if (heroStage.classList.contains('is-interacting')) return;
          const clampedGamma = Math.max(-28, Math.min(28, ev.gamma));
          const clampedBeta = Math.max(-24, Math.min(24, ev.beta - 42));
          const rotateY = (clampedGamma / 28) * 12;
          const rotateX = (-clampedBeta / 24) * 10;
          heroStage.style.animation = 'none';
          heroStage.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
          heroStage.style.setProperty('--mx', `${(50 + (clampedGamma / 28) * 35).toFixed(1)}%`);
          heroStage.style.setProperty('--my', `${(50 + (clampedBeta / 24) * 35).toFixed(1)}%`);
        },
        { passive: true }
      );
    };

    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      heroStage.addEventListener('click', () => {
        DeviceOrientationEvent.requestPermission().then((res) => { if (res === 'granted') startListening(); }).catch(() => {});
      }, { once: true });
    } else {
      startListening();
    }
  }

  function bind3DTilt(root = document) {
    root.querySelectorAll('[data-tilt]').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      const maxTilt = Number(card.dataset.tiltMax || 9);

      card.addEventListener('mousemove', (e) => applyTiltAtPoint(card, e.clientX, e.clientY, maxTilt));
      card.addEventListener('mouseleave', () => resetTilt(card));
      card.addEventListener('touchstart', (e) => { if (e.touches[0]) applyTiltAtPoint(card, e.touches[0].clientX, e.touches[0].clientY, maxTilt); }, { passive: true });
      card.addEventListener('touchmove', (e) => { if (e.touches[0]) applyTiltAtPoint(card, e.touches[0].clientX, e.touches[0].clientY, maxTilt); }, { passive: true });
      card.addEventListener('touchend', () => resetTilt(card), { passive: true });
      card.addEventListener('touchcancel', () => resetTilt(card), { passive: true });
    });
    initMobileGyroscope();
  }

  // =========================================================================
  // WHATSAPP, GOOGLE CALENDAR Y .ICS
  // =========================================================================
  function buildWhatsAppURL(phone, message) {
    return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
  }

  function buildGoogleCalendarURL(app) {
    const startCompact = `${app.date.replace(/-/g, '')}T${app.time.replace(':', '')}00`;
    const [hh, mm] = app.time.split(':').map(Number);
    const endCompact = `${app.date.replace(/-/g, '')}T${String((hh + 1) % 24).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
    const title = `Cita ${SALON.name} - ${app.service} (${app.clientName})`;
    const details = `Clienta: ${app.clientName}\nTeléfono: ${app.clientPhone}\nServicio: ${app.service} (${app.price || ''})\nNotas: ${app.notes || 'Sin notas'}\nAtiende: ${SALON.owner} (${SALON.phoneDisplay})`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startCompact}/${endCompact}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(SALON.name)}`;
  }

  function makeVEvent(app) {
    const startCompact = `${app.date.replace(/-/g, '')}T${app.time.replace(':', '')}00`;
    const [hh, mm] = app.time.split(':').map(Number);
    const endCompact = `${app.date.replace(/-/g, '')}T${String((hh + 1) % 24).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
    return [
      'BEGIN:VEVENT',
      `UID:${app.id}@salon`,
      `DTSTART:${startCompact}`,
      `DTEND:${endCompact}`,
      `SUMMARY:Cita ${SALON.name} - ${app.service} (${app.clientName})`,
      `DESCRIPTION:Clienta: ${app.clientName} | Tel: ${app.clientPhone} | Servicio: ${app.service} | Estado: ${app.status} | Notas: ${app.notes || '-'}`,
      `LOCATION:${SALON.name} - ${SALON.owner}`,
      'END:VEVENT',
    ].join('\r\n');
  }

  function downloadICS(apps, filename) {
    const list = Array.isArray(apps) ? apps : [apps];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Estetica Pro//Agenda//ES', ...list.map(makeVEvent), 'END:VCALENDAR'].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'calendario-citas.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Archivo de calendario (.ICS) descargado');
  }

  function appointmentMessage(app) {
    const code = app.id.slice(-6).toUpperCase();
    return `¡Hola ${SALON.owner}! 💅✨💖\nAcabo de reservar mi cita en *${SALON.name}* y me hace mucha ilusión ir a consentirme contigo 🌸\n\n📋 *Información de mi reserva* (#${code}):\n• *Clienta:* ${app.clientName}\n• *Servicio:* ${app.service} (${app.price || ''})\n• *Fecha:* ${formatDateES(app.date)}\n• *Hora:* ${app.time}\n• *Teléfono:* ${app.clientPhone}\n• *Notas:* ${app.notes || 'Ninguna'}\n\n¡Muchas gracias por tu atención! Quedo pendiente de tu confirmación 💜✨`;
  }

  function clientReceiptMessage(app) {
    const code = app.id.slice(-6).toUpperCase();
    return `💖 *¡GRACIAS POR TU RESERVA EN ${SALON.name.toUpperCase()}!* 💅✨\nCódigo de cita: #${code}\n• *Clienta:* ${app.clientName}\n• *Servicio:* ${app.service} (${app.price || ''})\n• *Fecha:* ${formatDateES(app.date)} a las ${app.time}\n• *Notas:* ${app.notes || 'Ninguna'}\n• *Atiende:* ${SALON.owner}\n• *WhatsApp:* ${SALON.phoneDisplay}\n• *Horario:* ${state.scheduleText}\n\n¡Será un placer atenderte! 🌸💜`;
  }

  // =========================================================================
  // ENLACE PRIVADO DE LA DUEÑA
  // =========================================================================
  function isOwnerRoute() {
    const hash = (window.location.hash || '').toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const cleanKey = SALON.ownerHash.replace('#', '');
    return hash === SALON.ownerHash || hash === '#admin' || params.get('panel') === cleanKey || params.get('admin') === '1';
  }

  function clearOwnerRouteFromURL() {
    try { window.history.replaceState(null, '', window.location.pathname); } catch { window.location.hash = ''; }
  }

  function checkOwnerRoute() {
    if (!isOwnerRoute()) return;
    if (isOwnerAuthenticated) {
      showOwnerDashboard();
    } else {
      document.getElementById('ownerLoginError').classList.add('hidden');
      document.getElementById('ownerPinInput').value = '';
      openModal('ownerLoginModal');
      setTimeout(() => document.getElementById('ownerPinInput').focus(), 80);
    }
  }

  function showOwnerDashboard() {
    document.getElementById('clientView').classList.add('hidden');
    document.getElementById('ownerDashboard').classList.remove('hidden');
    document.getElementById('chatWidget').classList.add('hidden');
    refreshOwnerDashboard();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showClientView() {
    document.getElementById('ownerDashboard').classList.add('hidden');
    document.getElementById('clientView').classList.remove('hidden');
    document.getElementById('chatWidget').classList.remove('hidden');
    clearOwnerRouteFromURL();
    refreshClientView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // RENDER VISTA CLIENTA
  // =========================================================================
  function generateTimeSlots(start, end, stepMinutes = 30) {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const slots = [];
    for (let mins = sh * 60 + sm; mins <= eh * 60 + em; mins += stepMinutes) {
      const h = String(Math.floor(mins / 60)).padStart(2, '0');
      const m = String(mins % 60).padStart(2, '0');
      slots.push(`${h}:${m}`);
    }
    return slots;
  }

  function getActiveShiftHours() {
    return {
      morningStart: state.morningStart || SHIFT_HOURS.morningStart,
      morningEnd: state.morningEnd || SHIFT_HOURS.morningEnd,
      afternoonStart: state.afternoonStart || SHIFT_HOURS.afternoonStart,
      afternoonEnd: state.afternoonEnd || SHIFT_HOURS.afternoonEnd,
      slotStep: Number(state.slotStep) || 30,
    };
  }

  function buildAutoScheduleText() {
    const h = getActiveShiftHours();
    if (state.morningEnabled && state.afternoonEnabled) {
      return `Lunes a Sábado · Mañanas ${h.morningStart} – ${h.morningEnd} y Tardes ${h.afternoonStart} – ${h.afternoonEnd} (con cita previa)`;
    }
    if (state.afternoonEnabled && !state.morningEnabled) {
      return `Lunes a Sábado · Solo tardes: ${h.afternoonStart} – ${h.afternoonEnd} (con cita previa)`;
    }
    if (state.morningEnabled && !state.afternoonEnabled) {
      return `Lunes a Sábado · Solo mañanas: ${h.morningStart} – ${h.morningEnd} (con cita previa)`;
    }
    return 'Agenda temporalmente cerrada · Consulta disponibilidad por WhatsApp';
  }

  function isDateClosed(isoDate) {
    if (!isoDate) return false;
    const closedDays = Array.isArray(state.closedDays) ? state.closedDays : [];
    if (closedDays.includes(isoDate)) return true;
    if (state.sundaysClosed) {
      const [y, m, d] = isoDate.split('-').map(Number);
      if (new Date(y, m - 1, d).getDay() === 0) return true;
    }
    return false;
  }

  function renderAvailableTimeSlots() {
    const select = document.getElementById('appointmentTime');
    const hint = document.getElementById('appointmentTimeHint');
    if (!select) return;

    const h = getActiveShiftHours();
    const selectedDate = document.getElementById('appointmentDate')?.value || clientSelectedISO;
    const isDayClosed = isDateClosed(selectedDate);
    const blockedForDay = new Set((state.blockedSlots && state.blockedSlots[selectedDate]) || []);
    const occupied = new Set(
      state.appointments
        .filter((a) => a.date === selectedDate && a.status !== 'Cancelada')
        .map((a) => a.time)
    );
    const previousValue = select.value;

    if (isDayClosed) {
      select.innerHTML = '<option value="" disabled selected>Día sin disponibilidad · Elige otra fecha</option>';
      if (hint) hint.textContent = 'Este día está cerrado en agenda. Selecciona otra fecha disponible.';
      return;
    }

    let html = '';
    const availableValues = [];

    if (state.morningEnabled) {
      const morningSlots = generateTimeSlots(h.morningStart, h.morningEnd, h.slotStep).filter((s) => !blockedForDay.has(s));
      if (morningSlots.length) {
        html += `<optgroup label="☀️ Mañana (${h.morningStart} – ${h.morningEnd})">`;
        morningSlots.forEach((slot) => {
          const isBusy = occupied.has(slot);
          if (!isBusy) availableValues.push(slot);
          html += `<option value="${slot}" ${isBusy ? 'disabled' : ''}>${slot}${isBusy ? ' (Ocupada)' : ''}</option>`;
        });
        html += `</optgroup>`;
      }
    }

    if (state.afternoonEnabled) {
      const afternoonSlots = generateTimeSlots(h.afternoonStart, h.afternoonEnd, h.slotStep).filter((s) => !blockedForDay.has(s));
      if (afternoonSlots.length) {
        html += `<optgroup label="🌆 Tarde (${h.afternoonStart} – ${h.afternoonEnd})">`;
        afternoonSlots.forEach((slot) => {
          const isBusy = occupied.has(slot);
          if (!isBusy) availableValues.push(slot);
          html += `<option value="${slot}" ${isBusy ? 'disabled' : ''}>${slot}${isBusy ? ' (Ocupada)' : ''}</option>`;
        });
        html += `</optgroup>`;
      }
    }

    if (!html) {
      html = '<option value="" disabled selected>Sin horas disponibles este día</option>';
    } else if (!availableValues.length) {
      html = '<option value="" disabled selected>Todas las horas están ocupadas este día</option>' + html;
    }

    select.innerHTML = html;
    if (previousValue && availableValues.includes(previousValue)) {
      select.value = previousValue;
    } else if (availableValues.length) {
      select.value = availableValues[0];
    }

    if (hint) {
      if (!state.morningEnabled && state.afternoonEnabled) {
        hint.textContent = `Horario de mañana cerrado · Solo citas por la tarde (${h.afternoonStart} – ${h.afternoonEnd}).`;
      } else if (state.morningEnabled && !state.afternoonEnabled) {
        hint.textContent = `Horario de tarde cerrado · Solo citas por la mañana (${h.morningStart} – ${h.morningEnd}).`;
      } else if (state.morningEnabled && state.afternoonEnabled) {
        hint.textContent = `Mañanas (${h.morningStart} – ${h.morningEnd}) y tardes (${h.afternoonStart} – ${h.afternoonEnd}) habilitadas.`;
      } else {
        hint.textContent = 'Todos los turnos están cerrados temporalmente. Escríbenos por WhatsApp.';
      }
    }
  }

  function renderPublicContactInfo() {
    document.getElementById('publicScheduleText').textContent = state.scheduleText;
    const locLink = document.getElementById('publicLocationLink');
    locLink.textContent = state.locationText;
    locLink.href = state.mapsUrl || 'https://www.google.com/maps';
  }

  function renderServices() {
    document.getElementById('heroServiceCount').textContent = `${state.services.length} Servicios`;
    const grid = document.getElementById('servicesGrid');
    grid.innerHTML = state.services.map((srv) => `
      <article class="service-card tilt-card" data-tilt data-tilt-max="7">
        <div>
          <div class="service-top">
            <span class="service-icon">${escapeHTML(srv.icon || '💅')}</span>
            <span class="service-price">${escapeHTML(srv.price)}</span>
          </div>
          <h3>${escapeHTML(srv.name)}</h3>
          <p>${escapeHTML(srv.description)}</p>
        </div>
        <div>
          <div class="service-meta">
            <span>⏱ ${escapeHTML(srv.duration)}</span>
            <span>${escapeHTML(SALON.name)}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-full" style="margin-top:14px" data-pick-service="${escapeHTML(srv.name)}">
            Reservar este servicio
          </button>
        </div>
      </article>
    `).join('');

    const optionsHTML = state.services.map((s) => `<option value="${escapeHTML(s.name)}">${escapeHTML(s.name)} — ${escapeHTML(s.price)}</option>`).join('');
    document.getElementById('serviceSelect').innerHTML = optionsHTML;
    document.getElementById('editAppService').innerHTML = optionsHTML;
    document.getElementById('galService').innerHTML = state.services.map((s) => `<option value="${escapeHTML(s.name)}">${escapeHTML(s.name)}</option>`).join('');

    // Filtros dinámicos de galería según servicios
    const filterNames = ['Todos', ...state.services.map((s) => s.name)];
    const filtersEl = document.getElementById('galleryFilters');
    filtersEl.innerHTML = filterNames.map((name) => `
      <button type="button" class="filter-pill ${activeGalleryFilter === name ? 'active' : ''}" data-filter="${escapeHTML(name)}">${escapeHTML(name)}</button>
    `).join('');

    filtersEl.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGalleryFilter = btn.dataset.filter;
        filtersEl.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderPublicGallery();
      });
    });

    grid.querySelectorAll('[data-pick-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('serviceSelect').value = btn.dataset.pickService;
        document.getElementById('citas').scrollIntoView({ behavior: 'smooth' });
        showToast(`Servicio "${btn.dataset.pickService}" seleccionado`);
      });
    });

    bind3DTilt(grid);
  }

  function renderPublicGallery() {
    const grid = document.getElementById('galleryGrid');
    const items = activeGalleryFilter === 'Todos'
      ? state.gallery
      : state.gallery.filter((item) => item.service === activeGalleryFilter);

    if (!items.length) {
      grid.innerHTML = `<p class="muted-text">Pronto añadiremos más fotos en esta categoría.</p>`;
      return;
    }

    grid.innerHTML = items.map((item) => `
      <article class="gallery-card tilt-card" data-tilt data-tilt-max="6">
        <div class="gallery-img-wrap" data-lightbox="${item.id}">
          <img src="${item.image}" alt="${escapeHTML(item.service)} - ${escapeHTML(item.clientName)}" loading="lazy" />
          <span class="gallery-tag">${escapeHTML(item.service)}</span>
        </div>
        <div class="gallery-body">
          <div>
            <strong>${escapeHTML(item.clientName)}</strong>
            <p>${escapeHTML(item.caption || `Trabajo realizado en ${SALON.name}`)}</p>
          </div>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-lightbox]').forEach((el) => el.addEventListener('click', () => openLightbox(el.dataset.lightbox)));
    bind3DTilt(grid);
  }

  function openLightbox(id) {
    const item = state.gallery.find((g) => g.id === id);
    if (!item) return;
    document.getElementById('lightboxImg').src = item.image;
    document.getElementById('lightboxTitle').textContent = `${item.clientName} · ${item.service}`;
    document.getElementById('lightboxDesc').textContent = item.caption || '';
    openModal('lightboxModal');
  }

  function renderClientCalendar() {
    const year = clientCalDate.getFullYear();
    const month = clientCalDate.getMonth();
    document.getElementById('clientCalendarMonthLabel').textContent = `${MONTHS_ES[month]} ${year}`;

    const startWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = toISODate(new Date());

    const byDate = {};
    state.appointments.forEach((app) => { if (app.status !== 'Cancelada') byDate[app.date] = (byDate[app.date] || 0) + 1; });

    let html = '';
    for (let i = 0; i < startWeekday; i++) html += `<div class="cal-day empty"></div>`;
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const count = byDate[iso] || 0;
      const classes = ['cal-day'];
      if (iso === todayISO) classes.push('today');
      if (iso === clientSelectedISO) classes.push('selected');
      const dots = count > 0 ? `<div class="cal-dots">${'<span class="cal-dot"></span>'.repeat(Math.min(count, 3))}</div>` : '';
      html += `<button type="button" class="${classes.join(' ')}" data-client-cal="${iso}"><span>${day}</span>${dots}</button>`;
    }

    const grid = document.getElementById('clientCalendarGrid');
    grid.innerHTML = html;
    grid.querySelectorAll('[data-client-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clientSelectedISO = btn.dataset.clientCal;
        document.getElementById('appointmentDate').value = clientSelectedISO;
        renderClientCalendar();
      });
    });

    const h = getActiveShiftHours();
    const isClientDayClosed = isDateClosed(clientSelectedISO);
    const occupiedTimes = state.appointments.filter((a) => a.date === clientSelectedISO && a.status !== 'Cancelada').map((a) => a.time).sort();
    document.getElementById('clientSelectedDayTitle').textContent = `Fecha: ${formatDateES(clientSelectedISO)}`;
    document.getElementById('clientSelectedDayStatus').textContent = isClientDayClosed
      ? 'Día cerrado'
      : occupiedTimes.length ? `${occupiedTimes.length} hora(s) ocupada(s)` : 'Día disponible';
    document.getElementById('clientSelectedDayInfo').textContent = isClientDayClosed
      ? 'Este día no tiene disponibilidad en agenda. Selecciona otra fecha o consulta por WhatsApp.'
      : occupiedTimes.length
        ? `Horas ya reservadas este día: ${occupiedTimes.join(', ')}. Elige otro horario libre en el formulario.`
        : !state.morningEnabled && state.afternoonEnabled
          ? `Turno de tarde disponible (${h.afternoonStart} – ${h.afternoonEnd}). Horario de mañana cerrado.`
          : `Horarios disponibles este día. ¡Reserva tu cita y se guardará en el calendario de ${SALON.owner}!`;
    renderAvailableTimeSlots();
  }

  // =========================================================================
  // RENDER PANEL PRIVADO DE LA DUEÑA
  // =========================================================================
  function renderOwnerKPIs() {
    document.getElementById('kpiAppointments').textContent = state.appointments.filter((a) => a.status !== 'Cancelada').length;
    document.getElementById('kpiPending').textContent = state.appointments.filter((a) => a.status === 'Pendiente').length;
    document.getElementById('kpiReminders').textContent = state.reminders.length;
    document.getElementById('kpiGallery').textContent = state.gallery.length;
  }

  function renderOwnerCalendar() {
    const year = ownerCalDate.getFullYear();
    const month = ownerCalDate.getMonth();
    document.getElementById('ownerCalendarMonthLabel').textContent = `${MONTHS_ES[month]} ${year}`;

    const startWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = toISODate(new Date());

    const byDate = {};
    state.appointments.forEach((app) => { if (app.status !== 'Cancelada') byDate[app.date] = (byDate[app.date] || 0) + 1; });

    let html = '';
    for (let i = 0; i < startWeekday; i++) html += `<div class="cal-day empty"></div>`;
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const count = byDate[iso] || 0;
      const classes = ['cal-day'];
      if (iso === todayISO) classes.push('today');
      if (iso === ownerSelectedISO) classes.push('selected');
      const dots = count > 0 ? `<div class="cal-dots">${'<span class="cal-dot"></span>'.repeat(Math.min(count, 3))}</div>` : '';
      html += `<button type="button" class="${classes.join(' ')}" data-owner-cal="${iso}"><span>${day}</span>${dots}</button>`;
    }

    const grid = document.getElementById('ownerCalendarGrid');
    grid.innerHTML = html;
    grid.querySelectorAll('[data-owner-cal]').forEach((btn) => {
      btn.addEventListener('click', () => { ownerSelectedISO = btn.dataset.ownerCal; renderOwnerCalendar(); });
    });

    const dayApps = state.appointments.filter((a) => a.date === ownerSelectedISO).sort((a, b) => a.time.localeCompare(b.time));
    document.getElementById('ownerSelectedDayTitle').textContent = `Citas del ${formatDateES(ownerSelectedISO)}`;
    document.getElementById('ownerSelectedDayCount').textContent = `${dayApps.length} ${dayApps.length === 1 ? 'cita' : 'citas'}`;

    const listEl = document.getElementById('ownerSelectedDayList');
    if (!dayApps.length) {
      listEl.innerHTML = `<p class="muted-text" style="margin:4px 0">No tienes citas registradas este día.</p>`;
    } else {
      listEl.innerHTML = dayApps.map((app) => `
        <div class="mini-app-item">
          <div>
            <strong>${escapeHTML(app.time)} · ${escapeHTML(app.clientName)}</strong>
            <small>${escapeHTML(app.service)} (${escapeHTML(app.price || '')}) · 📞 ${escapeHTML(app.clientPhone)} · ${escapeHTML(app.status)}</small>
          </div>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-outline-sm" data-edit-app="${app.id}">Editar</button>
            <a href="${buildGoogleCalendarURL(app)}" target="_blank" rel="noopener noreferrer" class="btn btn-cal-sm" title="Guardar en Google Calendar">📅</a>
          </div>
        </div>
      `).join('');
      listEl.querySelectorAll('[data-edit-app]').forEach((btn) => btn.addEventListener('click', () => openEditAppointment(btn.dataset.editApp)));
    }
    renderOwnerDayAvailability();
  }

  function renderOwnerDayAvailability() {
    const grid = document.getElementById('ownerDaySlotsGrid');
    const toggleBtn = document.getElementById('ownerToggleFullDayBtn');
    if (!grid || !toggleBtn) return;

    const h = getActiveShiftHours();
    const closedDays = Array.isArray(state.closedDays) ? state.closedDays : [];
    const isManualClosed = closedDays.includes(ownerSelectedISO);
    const isSundayBlocked = isDateClosed(ownerSelectedISO) && !isManualClosed;
    toggleBtn.textContent = isManualClosed ? 'Abrir este día' : 'Cerrar todo el día';
    toggleBtn.disabled = isSundayBlocked;

    if (isSundayBlocked) {
      grid.innerHTML = '<p class="muted-text" style="margin:4px 0;grid-column:1/-1">Domingo cerrado automáticamente (puedes cambiarlo en Configuración → Cerrar domingos automáticamente).</p>';
      return;
    }

    if (isManualClosed) {
      grid.innerHTML = '<p class="muted-text" style="margin:4px 0;grid-column:1/-1">Este día está cerrado completamente. Pulsa "Abrir este día" para volver a habilitar citas.</p>';
      return;
    }

    const allSlots = [
      ...(state.morningEnabled ? generateTimeSlots(h.morningStart, h.morningEnd, h.slotStep) : []),
      ...(state.afternoonEnabled ? generateTimeSlots(h.afternoonStart, h.afternoonEnd, h.slotStep) : []),
    ];

    if (!allSlots.length) {
      grid.innerHTML = '<p class="muted-text" style="margin:4px 0;grid-column:1/-1">No hay turnos activos. Habilita Mañana o Tarde en Configuración.</p>';
      return;
    }

    const booked = new Set(
      state.appointments.filter((a) => a.date === ownerSelectedISO && a.status !== 'Cancelada').map((a) => a.time)
    );
    const blocked = new Set((state.blockedSlots && state.blockedSlots[ownerSelectedISO]) || []);

    grid.innerHTML = allSlots.map((slot) => {
      if (booked.has(slot)) {
        return `<button type="button" class="slot-chip booked" disabled title="Reservada por una clienta">🔒 ${slot}</button>`;
      }
      if (blocked.has(slot)) {
        return `<button type="button" class="slot-chip blocked" data-toggle-slot="${slot}" title="Hora quitada · Pulsa para volver a habilitar">✕ ${slot}</button>`;
      }
      return `<button type="button" class="slot-chip open" data-toggle-slot="${slot}" title="Disponible · Pulsa para quitar esta hora">✓ ${slot}</button>`;
    }).join('');

    grid.querySelectorAll('[data-toggle-slot]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slot = btn.dataset.toggleSlot;
        if (!state.blockedSlots || typeof state.blockedSlots !== 'object') state.blockedSlots = {};
        const current = new Set(state.blockedSlots[ownerSelectedISO] || []);
        let actionMsg = '';
        if (current.has(slot)) {
          current.delete(slot);
          actionMsg = `Hora ${slot} habilitada nuevamente ✓`;
        } else {
          current.add(slot);
          actionMsg = `Hora ${slot} quitada de la disponibilidad`;
        }
        if (current.size) state.blockedSlots[ownerSelectedISO] = Array.from(current).sort();
        else delete state.blockedSlots[ownerSelectedISO];
        await persistScheduleSettings();
        showToast(actionMsg);
      });
    });
  }

  function renderOwnerAppointments() {
    const query = (document.getElementById('searchAppointments').value || '').toLowerCase().trim();
    const statusFilter = document.getElementById('filterStatus').value;

    const filtered = state.appointments
      .filter((app) => (statusFilter === 'Todas' || app.status === statusFilter) && `${app.clientName} ${app.clientPhone} ${app.service} ${app.notes || ''}`.toLowerCase().includes(query))
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    document.getElementById('ownerTotalAppsBadge').textContent = `${filtered.length} citas`;
    const list = document.getElementById('appointmentsList');
    if (!filtered.length) {
      list.innerHTML = `<p class="muted-text">No hay citas registradas con este filtro.</p>`;
      return;
    }

    list.innerHTML = filtered.map((app) => {
      const waClient = buildWhatsAppURL(app.clientPhone, `Hola ${app.clientName} 💅✨ Soy ${SALON.owner} de *${SALON.name}*. Tu cita está *${app.status.toLowerCase()}* para el *${formatDateES(app.date)} a las ${app.time}* (${app.service}). ¡Te espero!`);
      return `
        <article class="record-card">
          <div class="record-header">
            <div>
              <strong>${escapeHTML(app.clientName)}</strong>
              <div style="font-size:0.86rem;color:var(--plum-700);font-weight:700">${escapeHTML(app.service)} · ${escapeHTML(app.price || '')}</div>
            </div>
            <span class="status-badge status-${escapeHTML(app.status)}">${escapeHTML(app.status)}</span>
          </div>
          <div class="record-meta">
            <span>📅 ${formatDateES(app.date)} a las <strong>${escapeHTML(app.time)}</strong></span>
            <span>📞 ${escapeHTML(app.clientPhone)}</span>
          </div>
          ${app.notes ? `<div class="record-note">📝 ${escapeHTML(app.notes)}</div>` : ''}
          <div class="record-actions">
            <button type="button" class="btn btn-outline-sm" data-edit-app="${app.id}">✏️ Modificar</button>
            <a href="${waClient}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-sm">WhatsApp</a>
            <a href="${buildGoogleCalendarURL(app)}" target="_blank" rel="noopener noreferrer" class="btn btn-cal-sm">+ Google Cal</a>
            <button type="button" class="btn btn-outline-sm" data-ics-app="${app.id}">.ICS</button>
            <button type="button" class="btn btn-danger-sm" data-del-app="${app.id}">Eliminar</button>
          </div>
        </article>
      `;
    }).join('');

    list.querySelectorAll('[data-edit-app]').forEach((btn) => btn.addEventListener('click', () => openEditAppointment(btn.dataset.editApp)));
    list.querySelectorAll('[data-ics-app]').forEach((btn) => btn.addEventListener('click', () => {
      const app = state.appointments.find((a) => a.id === btn.dataset.icsApp);
      if (app) downloadICS(app, `cita-${app.date}.ics`);
    }));
    list.querySelectorAll('[data-del-app]').forEach((btn) => btn.addEventListener('click', async () => {
      if (!confirm('¿Seguro que deseas eliminar esta cita?')) return;
      const id = btn.dataset.delApp;
      if (db) await db.from(T.appointments).delete().eq('id', id);
      state.appointments = state.appointments.filter((a) => a.id !== id);
      saveCache();
      refreshOwnerDashboard();
      showToast('Cita eliminada');
    }));
  }

  function renderOwnerReminders() {
    const query = (document.getElementById('searchReminders').value || '').toLowerCase().trim();
    const filtered = state.reminders
      .filter((r) => `${r.clientName} ${r.service} ${r.clientPhone}`.toLowerCase().includes(query))
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate));

    const list = document.getElementById('remindersList');
    if (!filtered.length) {
      list.innerHTML = `<p class="muted-text">No hay recordatorios programados todavía.</p>`;
      return;
    }

    list.innerHTML = filtered.map((rem) => {
      const diff = daysUntil(rem.nextDate);
      let badgeClass = 'status-ok', badgeText = `En ${diff} días`;
      if (diff < 0) { badgeClass = 'status-due'; badgeText = `Vencido hace ${Math.abs(diff)} d`; }
      else if (diff === 0) { badgeClass = 'status-due'; badgeText = '¡Toca hoy!'; }
      else if (diff <= 3) { badgeClass = 'status-soon'; badgeText = `Pronto (${diff} d)`; }

      return `
        <article class="record-card">
          <div class="record-header">
            <div>
              <strong>${escapeHTML(rem.clientName)}</strong>
              <div style="font-size:0.86rem;color:var(--plum-700);font-weight:700">${escapeHTML(rem.service)} · Cada ${rem.intervalDays} días</div>
            </div>
            <span class="status-badge ${badgeClass}">${badgeText}</span>
          </div>
          <div class="record-meta">
            <span>🔔 Próximo aviso: <strong>${formatDateES(rem.nextDate)}</strong></span>
            <span>📞 ${escapeHTML(rem.clientPhone)}</span>
          </div>
          <div class="record-note">“${escapeHTML(rem.message)}”</div>
          <div class="record-actions">
            <a href="${buildWhatsAppURL(rem.clientPhone, rem.message)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-sm">Enviar WhatsApp</a>
            <button type="button" class="btn btn-outline-sm" data-cycle-rem="${rem.id}">✓ Enviado (+${rem.intervalDays}d)</button>
            <button type="button" class="btn btn-outline-sm" data-edit-rem="${rem.id}">✏️ Modificar</button>
            <button type="button" class="btn btn-danger-sm" data-del-rem="${rem.id}">Eliminar</button>
          </div>
        </article>
      `;
    }).join('');

    list.querySelectorAll('[data-edit-rem]').forEach((btn) => btn.addEventListener('click', () => openReminderModal(btn.dataset.editRem)));
    list.querySelectorAll('[data-cycle-rem]').forEach((btn) => btn.addEventListener('click', async () => {
      const rem = state.reminders.find((r) => r.id === btn.dataset.cycleRem);
      if (!rem) return;
      const baseDate = daysUntil(rem.nextDate) < 0 ? toISODate(new Date()) : rem.nextDate;
      rem.nextDate = addDays(baseDate, rem.intervalDays);
      rem.sent = true;
      if (db) await db.from(T.reminders).update({ next_date: rem.nextDate, sent: true }).eq('id', rem.id);
      saveCache();
      refreshOwnerDashboard();
      showToast(`¡Enviado! Próximo aviso: ${formatDateES(rem.nextDate)}`);
    }));
    list.querySelectorAll('[data-del-rem]').forEach((btn) => btn.addEventListener('click', async () => {
      if (!confirm('¿Eliminar este recordatorio?')) return;
      const id = btn.dataset.delRem;
      if (db) await db.from(T.reminders).delete().eq('id', id);
      state.reminders = state.reminders.filter((r) => r.id !== id);
      saveCache();
      refreshOwnerDashboard();
      showToast('Recordatorio eliminado');
    }));
  }

  function renderOwnerGallery() {
    const grid = document.getElementById('ownerGalleryGrid');
    grid.innerHTML = state.gallery.map((item) => `
      <article class="gallery-card">
        <div class="gallery-img-wrap" data-lightbox="${item.id}">
          <img src="${item.image}" alt="${escapeHTML(item.service)}" loading="lazy" />
          <span class="gallery-tag">${escapeHTML(item.service)}</span>
        </div>
        <div class="gallery-body">
          <div><strong>${escapeHTML(item.clientName)}</strong><p>${escapeHTML(item.caption || '')}</p></div>
          <button type="button" class="btn btn-danger-sm" data-del-gallery="${item.id}">Eliminar</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-lightbox]').forEach((el) => el.addEventListener('click', () => openLightbox(el.dataset.lightbox)));
    grid.querySelectorAll('[data-del-gallery]').forEach((btn) => btn.addEventListener('click', async () => {
      if (!confirm('¿Eliminar esta foto de la galería?')) return;
      const id = btn.dataset.delGallery;
      if (db) await db.from(T.gallery).delete().eq('id', id);
      state.gallery = state.gallery.filter((g) => g.id !== id);
      saveCache();
      refreshOwnerDashboard();
      renderPublicGallery();
      showToast('Foto eliminada');
    }));
  }

  function renderOwnerSettingsAndPrices() {
    document.getElementById('editScheduleText').value = state.scheduleText || '';
    document.getElementById('editLocationText').value = state.locationText || '';
    document.getElementById('editMapsUrl').value = state.mapsUrl || '';

    const h = getActiveShiftHours();
    const morningToggle = document.getElementById('toggleMorningSchedule');
    const afternoonToggle = document.getElementById('toggleAfternoonSchedule');
    const morningLabel = document.getElementById('morningStatusLabel');
    const afternoonLabel = document.getElementById('afternoonStatusLabel');
    const mStart = document.getElementById('editMorningStart');
    const mEnd = document.getElementById('editMorningEnd');
    const aStart = document.getElementById('editAfternoonStart');
    const aEnd = document.getElementById('editAfternoonEnd');
    const stepSel = document.getElementById('editSlotStep');
    const sunToggle = document.getElementById('toggleSundaysClosed');
    const sunLabel = document.getElementById('sundaysStatusLabel');
    if (morningToggle) morningToggle.checked = Boolean(state.morningEnabled);
    if (afternoonToggle) afternoonToggle.checked = Boolean(state.afternoonEnabled);
    if (sunToggle) sunToggle.checked = Boolean(state.sundaysClosed);
    if (sunLabel) {
      sunLabel.textContent = state.sundaysClosed
        ? 'Domingos cerrados por defecto'
        : 'Domingos abiertos para citas';
    }
    if (mStart) mStart.value = h.morningStart;
    if (mEnd) mEnd.value = h.morningEnd;
    if (aStart) aStart.value = h.afternoonStart;
    if (aEnd) aEnd.value = h.afternoonEnd;
    if (stepSel) stepSel.value = String(h.slotStep);
    if (morningLabel) {
      morningLabel.textContent = state.morningEnabled
        ? `Habilitado (${h.morningStart} – ${h.morningEnd})`
        : 'Cerrado (solo citas por la tarde)';
    }
    if (afternoonLabel) {
      afternoonLabel.textContent = state.afternoonEnabled
        ? `Habilitado (${h.afternoonStart} – ${h.afternoonEnd})`
        : 'Cerrado temporalmente';
    }

    const srvContainer = document.getElementById('adminServicesList');
    srvContainer.innerHTML = state.services.map((srv) => `
      <div class="admin-item-row" data-srv-row="${srv.id}">
        <input type="text" value="${escapeHTML(srv.name)}" class="adm-srv-name" aria-label="Nombre" />
        <input type="text" value="${escapeHTML(srv.price)}" class="adm-srv-price" aria-label="Precio" />
        <input type="text" value="${escapeHTML(srv.duration)}" class="adm-srv-dur" aria-label="Duración" />
        <button type="button" class="btn btn-primary btn-sm" data-save-srv="${srv.id}">Guardar</button>
      </div>
    `).join('');

    srvContainer.querySelectorAll('[data-save-srv]').forEach((btn) => btn.addEventListener('click', async () => {
      const row = srvContainer.querySelector(`[data-srv-row="${btn.dataset.saveSrv}"]`);
      const srv = state.services.find((s) => s.id === btn.dataset.saveSrv);
      if (!srv || !row) return;
      srv.name = row.querySelector('.adm-srv-name').value.trim() || srv.name;
      srv.price = row.querySelector('.adm-srv-price').value.trim() || srv.price;
      srv.duration = row.querySelector('.adm-srv-dur').value.trim() || srv.duration;
      if (db) await db.from(T.services).update({ name: srv.name, price: srv.price, duration: srv.duration }).eq('id', srv.id);
      saveCache();
      renderServices();
      showToast(`Servicio "${srv.name}" actualizado (${srv.price})`);
    }));

    const faqContainer = document.getElementById('adminFaqList');
    faqContainer.innerHTML = state.faqs.map((f) => `
      <div class="admin-faq-row">
        <div>
          <strong>${escapeHTML(f.question)}</strong>
          <div style="font-size:0.8rem;color:var(--plum-700);font-weight:600">Palabras clave: ${escapeHTML(f.keywords)}</div>
          <div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px">${escapeHTML(f.answer === 'DYNAMIC_PRICES' ? '(Lista automática de precios actuales)' : f.answer)}</div>
        </div>
        ${f.answer === 'DYNAMIC_PRICES' ? '' : `<button type="button" class="btn btn-danger-sm" data-del-faq="${f.id}">Eliminar</button>`}
      </div>
    `).join('');

    faqContainer.querySelectorAll('[data-del-faq]').forEach((btn) => btn.addEventListener('click', async () => {
      const id = btn.dataset.delFaq;
      if (db) await db.from(T.faqs).delete().eq('id', id);
      state.faqs = state.faqs.filter((f) => f.id !== id);
      saveCache();
      renderOwnerSettingsAndPrices();
      renderChatChips();
      showToast('Respuesta eliminada');
    }));
  }

  // =========================================================================
  // MODALES Y CHAT
  // =========================================================================
  function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

  function openEditAppointment(id) {
    const app = state.appointments.find((a) => a.id === id);
    if (!app) return;
    document.getElementById('editAppId').value = app.id;
    document.getElementById('editAppName').value = app.clientName;
    document.getElementById('editAppPhone').value = app.clientPhone;
    document.getElementById('editAppService').value = app.service;
    document.getElementById('editAppDate').value = app.date;
    document.getElementById('editAppTime').value = app.time;
    document.getElementById('editAppStatus').value = app.status;
    document.getElementById('editAppNotes').value = app.notes || '';
    openModal('editAppointmentModal');
  }

  function openReminderModal(id = null) {
    document.getElementById('reminderForm').reset();
    if (id) {
      const rem = state.reminders.find((r) => r.id === id);
      if (!rem) return;
      document.getElementById('reminderModalTitle').textContent = 'Modificar Recordatorio';
      document.getElementById('remId').value = rem.id;
      document.getElementById('remClientName').value = rem.clientName;
      document.getElementById('remClientPhone').value = rem.clientPhone;
      document.getElementById('remService').value = rem.service;
      document.getElementById('remInterval').value = rem.intervalDays;
      document.getElementById('remNextDate').value = rem.nextDate;
      document.getElementById('remMessage').value = rem.message;
    } else {
      document.getElementById('reminderModalTitle').textContent = 'Nuevo Recordatorio de Retoque';
      document.getElementById('remId').value = '';
      document.getElementById('remInterval').value = 21;
      document.getElementById('remNextDate').value = addDays(toISODate(new Date()), 21);
      document.getElementById('remMessage').value = `Hola 💅✨ Soy ${SALON.owner} de ${SALON.name}. Te recuerdo que ya pronto toca tu retoque. ¿Te agendo cita?`;
    }
    openModal('reminderModal');
  }

  function getPriceSummaryText() {
    return `Estos son nuestros precios actuales en ${SALON.name}:\n${state.services.map((s) => `• ${s.name}: ${s.price}`).join('\n')}\n\n¿Te gustaría reservar tu cita?`;
  }

  function addChatMessage(text, sender = 'bot') {
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.innerHTML = escapeHTML(text).replace(/\n/g, '<br>');
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  }

  function answerUserQuestion(query) {
    const normalized = query.toLowerCase();
    if (normalized.includes('horario') || normalized.includes('abierto')) return `Nuestro horario en ${SALON.name} es: ${state.scheduleText}.`;
    if (normalized.includes('ubicacion') || normalized.includes('ubicación') || normalized.includes('direccion') || normalized.includes('donde')) {
      return `Estamos en: ${state.locationText}. Escríbenos por WhatsApp al ${SALON.phoneDisplay}.`;
    }
    for (const faq of state.faqs) {
      if (faq.keywords.split(',').map((w) => w.trim().toLowerCase()).filter(Boolean).some((w) => normalized.includes(w))) {
        return faq.answer === 'DYNAMIC_PRICES' ? getPriceSummaryText() : faq.answer;
      }
    }
    return `¡Gracias por escribir a ${SALON.name}! 💅 Para atención directa escribe a ${SALON.owner} por WhatsApp al ${SALON.phoneDisplay}.`;
  }

  function renderChatChips() {
    const chips = document.getElementById('chatQuickChips');
    chips.innerHTML = state.faqs.slice(0, 5).map((f) => `<button type="button" class="chip-btn" data-chat-q="${escapeHTML(f.question)}">${escapeHTML(f.question)}</button>`).join('');
    chips.querySelectorAll('[data-chat-q]').forEach((btn) => btn.addEventListener('click', () => {
      addChatMessage(btn.dataset.chatQ, 'user');
      setTimeout(() => addChatMessage(answerUserQuestion(btn.dataset.chatQ), 'bot'), 220);
    }));
  }

  function readAndCompressImage(file, maxWidth = 900) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = reject;
        img.src = ev.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function persistScheduleSettings() {
    if (db) {
      await db.from(T.settings).upsert({
        id: 'main',
        owner_pin: state.ownerPin,
        schedule_text: state.scheduleText,
        morning_enabled: state.morningEnabled,
        afternoon_enabled: state.afternoonEnabled,
        schedule_config: {
          morningStart: state.morningStart || SHIFT_HOURS.morningStart,
          morningEnd: state.morningEnd || SHIFT_HOURS.morningEnd,
          afternoonStart: state.afternoonStart || SHIFT_HOURS.afternoonStart,
          afternoonEnd: state.afternoonEnd || SHIFT_HOURS.afternoonEnd,
          slotStep: Number(state.slotStep) || 30,
          sundaysClosed: Boolean(state.sundaysClosed),
          blockedSlots: state.blockedSlots || {},
          closedDays: state.closedDays || [],
        },
        location_text: state.locationText,
        maps_url: state.mapsUrl,
        updated_at: new Date().toISOString(),
      });
    }
    saveCache();
    renderPublicContactInfo();
    renderClientCalendar();
    renderAvailableTimeSlots();
    if (isOwnerAuthenticated) {
      renderOwnerCalendar();
      renderOwnerSettingsAndPrices();
    }
  }

  function refreshClientView() {
    renderServices();
    renderPublicGallery();
    renderClientCalendar();
    renderAvailableTimeSlots();
    renderPublicContactInfo();
  }

  function refreshOwnerDashboard() {
    renderOwnerKPIs();
    renderOwnerCalendar();
    renderOwnerAppointments();
    renderOwnerReminders();
    renderOwnerGallery();
    renderOwnerSettingsAndPrices();
  }

  // =========================================================================
  // EVENTOS PRINCIPALES
  // =========================================================================
  function initEvents() {
    document.getElementById('mobileMenuBtn').addEventListener('click', () => document.getElementById('navLinks').classList.toggle('open'));
    document.querySelectorAll('#navLinks a, #brandHomeLink').forEach((a) => a.addEventListener('click', () => {
      document.getElementById('navLinks').classList.remove('open');
      if (!document.getElementById('ownerDashboard').classList.contains('hidden')) showClientView();
    }));

    window.addEventListener('hashchange', checkOwnerRoute);

    document.getElementById('ownerLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (document.getElementById('ownerPinInput').value.trim() === String(state.ownerPin || '1234')) {
        isOwnerAuthenticated = true;
        closeModal('ownerLoginModal');
        showOwnerDashboard();
        showToast(`Bienvenida, ${SALON.owner} 👑`);
      } else {
        document.getElementById('ownerLoginError').classList.remove('hidden');
      }
    });

    document.querySelectorAll('[data-close-modal="ownerLoginModal"]').forEach((btn) => btn.addEventListener('click', () => {
      if (!isOwnerAuthenticated) clearOwnerRouteFromURL();
    }));

    document.getElementById('backToClientViewBtn').addEventListener('click', showClientView);
    document.getElementById('logoutOwnerBtn').addEventListener('click', () => {
      isOwnerAuthenticated = false;
      showClientView();
      showToast('Sesión cerrada');
    });

    const fullDayBtn = document.getElementById('ownerToggleFullDayBtn');
    if (fullDayBtn) {
      fullDayBtn.addEventListener('click', async () => {
        if (!Array.isArray(state.closedDays)) state.closedDays = [];
        const idx = state.closedDays.indexOf(ownerSelectedISO);
        if (idx >= 0) {
          state.closedDays.splice(idx, 1);
          await persistScheduleSettings();
          showToast(`Día ${formatDateES(ownerSelectedISO)} abierto nuevamente ✓`);
        } else {
          state.closedDays.push(ownerSelectedISO);
          await persistScheduleSettings();
          showToast(`Día ${formatDateES(ownerSelectedISO)} cerrado completamente`);
        }
      });
    }

    ['toggleMorningSchedule', 'toggleAfternoonSchedule', 'toggleSundaysClosed', 'editMorningStart', 'editMorningEnd', 'editAfternoonStart', 'editAfternoonEnd', 'editSlotStep'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', async () => {
        state.morningEnabled = document.getElementById('toggleMorningSchedule').checked;
        state.afternoonEnabled = document.getElementById('toggleAfternoonSchedule').checked;
        state.sundaysClosed = document.getElementById('toggleSundaysClosed')?.checked ?? true;
        state.morningStart = document.getElementById('editMorningStart')?.value || state.morningStart;
        state.morningEnd = document.getElementById('editMorningEnd')?.value || state.morningEnd;
        state.afternoonStart = document.getElementById('editAfternoonStart')?.value || state.afternoonStart;
        state.afternoonEnd = document.getElementById('editAfternoonEnd')?.value || state.afternoonEnd;
        state.slotStep = Number(document.getElementById('editSlotStep')?.value) || 30;
        state.scheduleText = buildAutoScheduleText();
        await persistScheduleSettings();
        if (id === 'toggleMorningSchedule') {
          showToast(state.morningEnabled ? 'Horario de mañana habilitado ☀️' : 'Horario de mañana cerrado (solo tardes) 🌆');
        } else if (id === 'toggleAfternoonSchedule') {
          showToast(state.afternoonEnabled ? 'Horario de tarde habilitado 🌆' : 'Horario de tarde cerrado');
        } else if (id === 'toggleSundaysClosed') {
          showToast(state.sundaysClosed ? 'Domingos cerrados automáticamente 🗓️' : 'Domingos habilitados para citas');
        } else {
          showToast('Horas actualizadas ✓');
        }
      });
    });

    document.getElementById('salonInfoForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      state.morningEnabled = document.getElementById('toggleMorningSchedule').checked;
      state.afternoonEnabled = document.getElementById('toggleAfternoonSchedule').checked;
      state.morningStart = document.getElementById('editMorningStart')?.value || state.morningStart;
      state.morningEnd = document.getElementById('editMorningEnd')?.value || state.morningEnd;
      state.afternoonStart = document.getElementById('editAfternoonStart')?.value || state.afternoonStart;
      state.afternoonEnd = document.getElementById('editAfternoonEnd')?.value || state.afternoonEnd;
      state.slotStep = Number(document.getElementById('editSlotStep')?.value) || 30;
      state.scheduleText = document.getElementById('editScheduleText').value.trim();
      state.locationText = document.getElementById('editLocationText').value.trim();
      state.mapsUrl = document.getElementById('editMapsUrl').value.trim();
      await persistScheduleSettings();
      showToast('Horario y ubicación guardados');
    });

    document.getElementById('changePinForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPin = document.getElementById('newOwnerPin').value.trim();
      if (newPin.length < 4) return;
      state.ownerPin = newPin;
      if (db) await db.from(T.settings).upsert({ id: 'main', owner_pin: newPin, schedule_text: state.scheduleText, location_text: state.locationText, maps_url: state.mapsUrl, updated_at: new Date().toISOString() });
      saveCache();
      e.target.reset();
      showToast('PIN actualizado 🔒');
    });

    document.getElementById('exportAllIcsBtn').addEventListener('click', () => {
      const activeApps = state.appointments.filter((a) => a.status !== 'Cancelada');
      if (!activeApps.length) return showToast('No hay citas activas para exportar');
      downloadICS(activeApps, `agenda-${toISODate(new Date())}.ics`);
    });

    const dateInput = document.getElementById('appointmentDate');
    dateInput.min = toISODate(new Date());
    dateInput.value = clientSelectedISO;
    dateInput.addEventListener('change', () => {
      clientSelectedISO = dateInput.value || clientSelectedISO;
      renderClientCalendar();
      renderAvailableTimeSlots();
    });

    document.getElementById('bookingForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const chosenDate = document.getElementById('appointmentDate').value;
      const chosenTime = document.getElementById('appointmentTime').value;

      if (!chosenTime) {
        return showToast('No hay horarios disponibles seleccionados. Elige otra fecha o escríbenos por WhatsApp.');
      }

      if (state.appointments.some((a) => a.date === chosenDate && a.time === chosenTime && a.status !== 'Cancelada')) {
        return showToast(`La hora ${chosenTime} del ${formatDateES(chosenDate)} ya está ocupada. Elige otra hora.`);
      }

      const serviceName = document.getElementById('serviceSelect').value;
      const srvObj = state.services.find((s) => s.name === serviceName);
      const reminderDays = Number(document.getElementById('reminderInterval').value);

      const newApp = {
        id: `app-${Date.now()}`,
        clientName: document.getElementById('clientName').value.trim(),
        clientPhone: document.getElementById('clientPhone').value.trim(),
        service: serviceName,
        price: srvObj ? srvObj.price : '',
        date: chosenDate,
        time: chosenTime,
        status: 'Pendiente',
        reminderDays,
        notes: document.getElementById('appointmentNotes').value.trim(),
      };

      if (db) {
        const { error } = await db.from(T.appointments).insert({
          id: newApp.id, client_name: newApp.clientName, client_phone: newApp.clientPhone, client_email: '',
          service: newApp.service, price: newApp.price, appointment_date: newApp.date, appointment_time: newApp.time,
          status: newApp.status, reminder_days: newApp.reminderDays, notes: newApp.notes,
        });
        if (error) return showToast('Error al guardar en la nube. Intenta de nuevo.');
      }

      state.appointments.push(newApp);

      if (reminderDays > 0) {
        const newRem = {
          id: `rem-${Date.now()}`, appointmentId: newApp.id, clientName: newApp.clientName,
          clientPhone: newApp.clientPhone, service: `Retoque de ${newApp.service}`,
          intervalDays: reminderDays, nextDate: addDays(newApp.date, reminderDays), sent: false,
          message: `Hola ${newApp.clientName} 💅✨ Soy ${SALON.owner} de ${SALON.name}. Han pasado ${reminderDays} días desde tu ${newApp.service} y ya toca tu retoque. ¿Reservamos tu nueva cita?`,
        };
        if (db) {
          await db.from(T.reminders).insert({
            id: newRem.id, appointment_id: newRem.appointmentId, client_name: newRem.clientName,
            client_phone: newRem.clientPhone, client_email: '', service: newRem.service,
            interval_days: newRem.intervalDays, next_date: newRem.nextDate, sent: false, message: newRem.message,
          });
        }
        state.reminders.push(newRem);
      }

      saveCache();
      clientSelectedISO = newApp.date;
      ownerSelectedISO = newApp.date;
      const [y, m] = newApp.date.split('-').map(Number);
      clientCalDate = new Date(y, m - 1, 1);
      ownerCalDate = new Date(y, m - 1, 1);
      renderClientCalendar();

      const ownerMsg = appointmentMessage(newApp);
      const clientReceipt = clientReceiptMessage(newApp);
      const code = newApp.id.slice(-6).toUpperCase();
      const ownerWaUrl = buildWhatsAppURL(SALON.phoneIntl, ownerMsg);

      document.getElementById('postBookingTitle').textContent = `¡Gracias de corazón, ${newApp.clientName}! 💖 Tu cita está reservada`;
      document.getElementById('postBookingWelcome').textContent =
        `Será un placer atenderte en ${SALON.name}. Ya guardamos tu cita y ahora te llevamos al WhatsApp de ${SALON.owner} para enviársela.`;
      document.getElementById('postBookingSummary').innerHTML = `
        <div><strong>Código de reserva:</strong> #${escapeHTML(code)}</div>
        <div><strong>Servicio:</strong> ${escapeHTML(newApp.service)} (${escapeHTML(newApp.price || '')})</div>
        <div><strong>Fecha y hora:</strong> ${escapeHTML(formatDateES(newApp.date))} a las <strong>${escapeHTML(newApp.time)}</strong></div>
        <div><strong>Atiende:</strong> ${escapeHTML(SALON.owner)} · WhatsApp ${escapeHTML(SALON.phoneDisplay)}</div>
      `;

      document.getElementById('pbWhatsappSalon').href = ownerWaUrl;
      document.getElementById('pbWhatsappClient').href = buildWhatsAppURL(newApp.clientPhone, clientReceipt);
      document.getElementById('pbGcal').href = buildGoogleCalendarURL(newApp);
      document.getElementById('pbIcsBtn').onclick = () => downloadICS(newApp, `cita-${newApp.date}.ics`);
      document.getElementById('pbCopyReceiptBtn').onclick = async () => {
        try { await navigator.clipboard.writeText(clientReceipt); showToast('Comprobante copiado 📋'); }
        catch { showToast('Copia el comprobante desde la pantalla'); }
      };

      const box = document.getElementById('postBookingBox');
      box.classList.remove('hidden');
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      e.target.reset();
      document.getElementById('appointmentDate').value = clientSelectedISO;
      document.getElementById('appointmentTime').value = '10:30';
      showToast(`¡Cita reservada! Abriendo WhatsApp de ${SALON.owner}... 💬💅`);

      setTimeout(() => {
        if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) window.location.href = ownerWaUrl;
        else { const w = window.open(ownerWaUrl, '_blank', 'noopener,noreferrer'); if (!w) window.location.href = ownerWaUrl; }
      }, 900);
    });

    document.getElementById('clientPrevMonthBtn').addEventListener('click', () => { clientCalDate.setMonth(clientCalDate.getMonth() - 1); renderClientCalendar(); });
    document.getElementById('clientNextMonthBtn').addEventListener('click', () => { clientCalDate.setMonth(clientCalDate.getMonth() + 1); renderClientCalendar(); });
    document.getElementById('clientTodayBtn').addEventListener('click', () => { clientCalDate = new Date(); clientSelectedISO = toISODate(new Date()); document.getElementById('appointmentDate').value = clientSelectedISO; renderClientCalendar(); });

    document.getElementById('ownerPrevMonthBtn').addEventListener('click', () => { ownerCalDate.setMonth(ownerCalDate.getMonth() - 1); renderOwnerCalendar(); });
    document.getElementById('ownerNextMonthBtn').addEventListener('click', () => { ownerCalDate.setMonth(ownerCalDate.getMonth() + 1); renderOwnerCalendar(); });
    document.getElementById('ownerTodayBtn').addEventListener('click', () => { ownerCalDate = new Date(); ownerSelectedISO = toISODate(new Date()); renderOwnerCalendar(); });

    document.querySelectorAll('.owner-tab-btn').forEach((btn) => btn.addEventListener('click', () => {
      document.querySelectorAll('.owner-tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.owner-tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.ownerTab).classList.add('active');
    }));

    document.getElementById('editAppointmentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const app = state.appointments.find((a) => a.id === document.getElementById('editAppId').value);
      if (!app) return;
      const serviceName = document.getElementById('editAppService').value;
      const srvObj = state.services.find((s) => s.name === serviceName);
      Object.assign(app, {
        clientName: document.getElementById('editAppName').value.trim(),
        clientPhone: document.getElementById('editAppPhone').value.trim(),
        service: serviceName,
        price: srvObj ? srvObj.price : app.price,
        date: document.getElementById('editAppDate').value,
        time: document.getElementById('editAppTime').value,
        status: document.getElementById('editAppStatus').value,
        notes: document.getElementById('editAppNotes').value.trim(),
      });
      if (db) await db.from(T.appointments).update({ client_name: app.clientName, client_phone: app.clientPhone, service: app.service, price: app.price, appointment_date: app.date, appointment_time: app.time, status: app.status, notes: app.notes }).eq('id', app.id);
      saveCache();
      closeModal('editAppointmentModal');
      refreshOwnerDashboard();
      showToast('Cita modificada');
    });

    document.getElementById('openNewReminderBtn').addEventListener('click', () => openReminderModal());
    document.getElementById('reminderForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('remId').value;
      const payload = {
        clientName: document.getElementById('remClientName').value.trim(),
        clientPhone: document.getElementById('remClientPhone').value.trim(),
        service: document.getElementById('remService').value.trim(),
        intervalDays: Number(document.getElementById('remInterval').value),
        nextDate: document.getElementById('remNextDate').value,
        message: document.getElementById('remMessage').value.trim(),
      };
      if (id) {
        const rem = state.reminders.find((r) => r.id === id);
        if (rem) Object.assign(rem, payload);
        if (db) await db.from(T.reminders).update({ client_name: payload.clientName, client_phone: payload.clientPhone, service: payload.service, interval_days: payload.intervalDays, next_date: payload.nextDate, message: payload.message }).eq('id', id);
      } else {
        const newRem = { id: `rem-${Date.now()}`, sent: false, ...payload };
        if (db) await db.from(T.reminders).insert({ id: newRem.id, client_name: newRem.clientName, client_phone: newRem.clientPhone, client_email: '', service: newRem.service, interval_days: newRem.intervalDays, next_date: newRem.nextDate, sent: false, message: newRem.message });
        state.reminders.push(newRem);
      }
      saveCache();
      closeModal('reminderModal');
      refreshOwnerDashboard();
      showToast('Recordatorio guardado');
    });

    document.getElementById('openUploadGalleryBtn').addEventListener('click', () => openModal('galleryUploadModal'));
    document.getElementById('galleryUploadForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('galImageFile').files[0];
      if (!file) return;
      try {
        const dataUrl = await readAndCompressImage(file);
        const newItem = { id: `gal-${Date.now()}`, clientName: document.getElementById('galClientName').value.trim(), service: document.getElementById('galService').value, caption: document.getElementById('galCaption').value.trim(), image: dataUrl };
        if (db) await db.from(T.gallery).insert({ id: newItem.id, client_name: newItem.clientName, service: newItem.service, caption: newItem.caption, image_url: newItem.image });
        state.gallery.unshift(newItem);
        saveCache();
        e.target.reset();
        closeModal('galleryUploadModal');
        refreshOwnerDashboard();
        renderPublicGallery();
        showToast('¡Foto publicada!');
      } catch { showToast('No se pudo procesar la imagen.'); }
    });

    document.getElementById('searchAppointments').addEventListener('input', renderOwnerAppointments);
    document.getElementById('filterStatus').addEventListener('change', renderOwnerAppointments);
    document.getElementById('searchReminders').addEventListener('input', renderOwnerReminders);

    document.getElementById('addFaqForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newFaq = { id: `faq-${Date.now()}`, keywords: document.getElementById('newFaqKeyword').value.trim(), question: document.getElementById('newFaqQuestion').value.trim(), answer: document.getElementById('newFaqAnswer').value.trim() };
      if (db) await db.from(T.faqs).insert(newFaq);
      state.faqs.push(newFaq);
      saveCache();
      e.target.reset();
      renderOwnerSettingsAndPrices();
      renderChatChips();
      showToast('Respuesta añadida');
    });

    document.getElementById('exportDataBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `respaldo-${TABLE_PREFIX}${toISODate(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Copia de seguridad descargada');
    });

    document.getElementById('syncCloudBtn').addEventListener('click', () => syncFromSupabase(false));

    document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', () => closeModal(btn.dataset.closeModal)));
    document.querySelectorAll('.modal-overlay').forEach((overlay) => overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.add('hidden'); }));

    const chatPanel = document.getElementById('chatPanel');
    document.getElementById('chatToggleBtn').addEventListener('click', () => chatPanel.classList.toggle('hidden'));
    document.getElementById('chatCloseBtn').addEventListener('click', () => chatPanel.classList.add('hidden'));
    document.getElementById('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;
      addChatMessage(text, 'user');
      input.value = '';
      setTimeout(() => addChatMessage(answerUserQuestion(text), 'bot'), 240);
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    applyBrandFromConfig();
    refreshClientView();
    initEvents();
    bind3DTilt(document);
    renderChatChips();
    addChatMessage(`¡Hola! 💅 Bienvenida a ${SALON.name} de ${SALON.owner}. Pregúntame por precios, horario, ubicación, citas o retoques.`, 'bot');
    await syncFromSupabase(true);
    subscribeRealtime();
    checkOwnerRoute();
  });
})();
