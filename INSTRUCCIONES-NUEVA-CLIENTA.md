# Guía Rápida: Cómo crear una web nueva en 5 minutos con esta plantilla

Esta carpeta (`plantilla-estetica-pro/`) contiene la **plantilla maestra completa** (diseño 3D para PC y móvil, reserva con confirmación automática al WhatsApp de la dueña, calendario de disponibilidad, panel privado por enlace + PIN, recordatorios de retoque, galería, chat automático y conexión a Supabase).

---

## Paso 1: Duplica la carpeta para la nueva clienta
1. Copia la carpeta `plantilla-estetica-pro` y cámbiale el nombre por el de tu nueva clienta (por ejemplo `studio-sofia-nails`).

## Paso 2: Edita únicamente `config.js`
Abre `config.js` y cambia estos datos:
- `businessName`: Nombre del salón (ej. `'SOFIA NAILS'`).
- `ownerName`: Nombre de la dueña (ej. `'Sofía Martínez'`).
- `phoneDisplay` y `phoneIntl`: Teléfono y WhatsApp con prefijo de país (ej. `'34612345678'`).
- `ownerHash`: Enlace privado de la dueña (ej. `'#sofia'`).
- `theme`: Los 6 colores de marca (puedes hacerla rosa/morado, beige/dorado, negro/fucsia, verde/crema, etc.).
- `services`: Sus servicios, precios y duraciones.

## Paso 3: Cambia las fotos (opcional)
Reemplaza las imágenes dentro de `public/images/`:
- `logo.jpg` (logo circular del negocio)
- `hero-nails.jpg` (foto principal grande)
- `gallery-manicure.jpg`, `gallery-rubber.jpg`, `gallery-acrigel.jpg` (fotos de muestra)

## Paso 4: Conecta Supabase (para reservas en la nube desde cualquier móvil)
1. En `supabase-setup.sql`, reemplaza la palabra `cliente_` por el prefijo corto de esa clienta (por ejemplo `sofia_`) si compartes un mismo proyecto de Supabase, o déjalo tal cual si creas un proyecto nuevo.
2. Pégalo en **Supabase → SQL Editor → Run**.
3. En `config.js`, rellena `supabase.url`, `supabase.publishableKey` y `supabase.tablePrefix` (ej. `'sofia_'`).

## Paso 5: Publícala GRATIS en GitHub Pages (0 € y sin créditos)
1. Crea un repositorio **público** en GitHub con el nombre del salón (ej. `SOFIA_NAILS`).
2. Sube los archivos de la carpeta a la rama `main`.
3. Ve a **Settings → Pages → Branch: `main` → Save**.
4. Entrega a tu clienta sus 2 enlaces:
   - **Web pública (clientas):** `https://TU-USUARIO.github.io/SOFIA_NAILS/`
   - **Panel privado (dueña):** `https://TU-USUARIO.github.io/SOFIA_NAILS/#sofia` (PIN inicial: `1234`)
