/* ==========================================================================
   CONFIGURACIÓN — COQUETTE NAILS BY JENNIFER PAZ
   Edita este archivo para actualizar datos, colores, servicios o Supabase.
   ========================================================================== */

window.SALON_CONFIG = {
  // 1. DATOS DEL NEGOCIO
  businessName: 'Coquette Nails',
  ownerName: 'Jennifer Paz',
  tagline: 'Estética de Uñas · Diseños a Gusto del Cliente',
  heroTitleStart: 'Elegancia coquette en cada',
  heroTitleHighlight: 'detalle',
  heroTitleEnd: 'de tus uñas',
  heroSubtitle:
    'Especialistas en Manicure, Pedicure, Mantenimiento, Recubrimiento, Gel y Polygel totalmente personalizados a gusto del cliente. Reserva tu cita en segundos y confirma directo por WhatsApp.',

  // 2. CONTACTO (SOLO WHATSAPP Y TELÉFONO)
  phoneDisplay: '692 994 400',     // Como se ve en pantalla
  phoneIntl: '34692994400',        // Prefijo país + número sin espacios ni "+"

  // 3. HORARIO Y UBICACIÓN INICIAL (EDITABLE LUEGO POR LA DUEÑA)
  scheduleText: 'Lunes a Sábado · Solo tardes: 15:00 – 20:00 (con cita previa)',
  scheduleConfig: {
    morningEnabled: false,         // false = mañana cerrada (solo citas por la tarde)
    morningStart: '10:00',
    morningEnd: '13:30',
    afternoonEnabled: true,        // true = tarde habilitada
    afternoonStart: '15:00',
    afternoonEnd: '20:00',
    sundaysClosed: true,           // true = domingos cerrados automáticamente
  },
  locationText: 'Solicita la ubicación exacta por WhatsApp',
  mapsUrl: 'https://www.google.com/maps',

  // 4. ACCESO PRIVADO DE LA DUEÑA (SIN BOTÓN PÚBLICO)
  // Enlace privado: https://tu-web.github.io/Coquette-Nails-by-Jennifer-paz/#jennifer
  ownerHash: '#jennifer',          // Enlace privado de Jennifer Paz
  defaultOwnerPin: '1234',         // PIN inicial (la dueña lo cambia en su panel)

  // 5. LOGO E IMÁGENES
  logoImage: 'public/images/logo.jpg',
  heroImage: 'public/images/hero-nails.jpg',

  // 6. COLORES DE LA MARCA — GRIS, ROSADO Y BLANCO (ESTÉTICA COQUETTE)
  theme: {
    bg: '#faf7f9',                 // Blanco porcelana suave con toque rosado
    bgSoft: '#f2edf0',             // Gris perla muy suave
    primaryDark: '#3a3842',        // Gris antracita elegante para títulos y texto
    primary: '#6e6a75',            // Gris elegante principal
    accent: '#d96b96',             // Rosado coquette principal
    gold: '#b87a93',               // Detalle rosa empolvado / perlado
  },

  // 7. SERVICIOS Y PRECIOS INICIALES (EDITABLES DESDE EL PANEL DUEÑA)
  currency: '€',
  services: [
    {
      id: 'srv-1',
      name: 'Manicure',
      price: 'Consultar',
      duration: '45 min',
      icon: '💅',
      description: 'Limpieza profunda de cutículas, limado perfecto, hidratación y esmaltado profesional a gusto del cliente.',
    },
    {
      id: 'srv-2',
      name: 'Pedicure',
      price: 'Consultar',
      duration: '50 min',
      icon: '🌸',
      description: 'Cuidado estético completo para tus pies, suavizado, hidratación y esmaltado impecable.',
    },
    {
      id: 'srv-3',
      name: 'Mantenimiento',
      price: 'Consultar',
      duration: '45 min',
      icon: '💎',
      description: 'Mantenimiento periódico, nivelación, recorte y renovación del diseño para mantener tus uñas perfectas.',
    },
    {
      id: 'srv-4',
      name: 'Recubrimiento',
      price: 'Consultar',
      duration: '60 min',
      icon: '✨',
      description: 'Refuerzo protector sobre tu uña natural para aportar resistencia, uniformidad y brillo duradero.',
    },
    {
      id: 'srv-5',
      name: 'Gel',
      price: 'Consultar',
      duration: '70 min',
      icon: '🎀',
      description: 'Uñas en gel con acabado ligero, estilizado y personalizable en forma, largo y diseño.',
    },
    {
      id: 'srv-6',
      name: 'Polygel',
      price: 'Consultar',
      duration: '75 min',
      icon: '👑',
      description: 'Extensión y escultura en polygel ultra resistente, flexible y ligera con acabado profesional.',
    },
    {
      id: 'srv-7',
      name: 'Diseño a Gusto del Cliente',
      price: 'Consultar',
      duration: '30 min',
      icon: '🤍',
      description: 'Arte y decoración 100% personalizada: francesa, coquette, brillo, relieves o el estilo que imagines.',
    },
  ],

  // 8. GALERÍA INICIAL DE MUESTRA
  gallery: [
    {
      id: 'gal-1',
      clientName: 'Clienta Coquette',
      service: 'Manicure',
      caption: 'Manicure delicada con acabado brillo espejo a gusto del cliente.',
      image: 'public/images/gallery-manicure.jpg',
    },
    {
      id: 'gal-2',
      clientName: 'Clienta Coquette',
      service: 'Recubrimiento',
      caption: 'Recubrimiento natural, resistente y súper femenino.',
      image: 'public/images/gallery-rubber.jpg',
    },
    {
      id: 'gal-3',
      clientName: 'Clienta Coquette',
      service: 'Polygel',
      caption: 'Polygel esculpido con detalle elegante personalizado.',
      image: 'public/images/gallery-acrigel.jpg',
    },
    {
      id: 'gal-4',
      clientName: 'Clienta Coquette',
      service: 'Gel',
      caption: 'Diseño en Gel y mantenimiento impecable.',
      image: 'public/images/hero-nails.jpg',
    },
  ],

  // 9. CONEXIÓN A SUPABASE (OPCIONAL: DEJA VACÍO "" PARA MODO LOCAL)
  supabase: {
    url: '',                       // Ej: 'https://xxxxxxxx.supabase.co'
    publishableKey: '',            // Ej: 'sb_publishable_...'
    tablePrefix: 'jennifer_',      // Prefijo único de tablas (coincide con supabase-setup.sql)
  },
};
