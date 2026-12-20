-- ============================================================================
-- PLANTILLA MAESTRA ESTÉTICA PRO — SCRIPT SUPABASE
-- Antes de ejecutar: si compartes un mismo proyecto de Supabase para varias
-- clientas, usa Buscar y Reemplazar para cambiar "jennifer_" por el prefijo
-- de la nueva clienta (ej. "sofia_", "maria_", "glam_") y pon el mismo prefijo
-- en config.js -> supabase.tablePrefix.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.jennifer_services (
  id text PRIMARY KEY,
  name text NOT NULL,
  price text NOT NULL,
  duration text NOT NULL DEFAULT '45 min',
  icon text NOT NULL DEFAULT '💅',
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.jennifer_appointments (
  id text PRIMARY KEY,
  client_name text NOT NULL,
  client_phone text NOT NULL,
  client_email text NOT NULL DEFAULT '',
  service text NOT NULL,
  price text NOT NULL DEFAULT '',
  appointment_date date NOT NULL,
  appointment_time text NOT NULL,
  status text NOT NULL DEFAULT 'Pendiente',
  reminder_days integer NOT NULL DEFAULT 21,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.jennifer_reminders (
  id text PRIMARY KEY,
  appointment_id text,
  client_name text NOT NULL,
  client_phone text NOT NULL,
  client_email text NOT NULL DEFAULT '',
  service text NOT NULL,
  interval_days integer NOT NULL DEFAULT 21,
  next_date date NOT NULL,
  sent boolean NOT NULL DEFAULT false,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.jennifer_gallery (
  id text PRIMARY KEY,
  client_name text NOT NULL,
  service text NOT NULL,
  caption text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.jennifer_faqs (
  id text PRIMARY KEY,
  keywords text NOT NULL,
  question text NOT NULL,
  answer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.jennifer_settings (
  id text PRIMARY KEY DEFAULT 'main',
  owner_pin text NOT NULL DEFAULT '1234',
  schedule_text text NOT NULL DEFAULT 'Lunes a Sábado · Solo tardes: 15:00 – 20:00 (con cita previa)',
  morning_enabled boolean NOT NULL DEFAULT false,
  afternoon_enabled boolean NOT NULL DEFAULT true,
  schedule_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  location_text text NOT NULL DEFAULT 'Solicita la ubicación exacta por WhatsApp',
  maps_url text NOT NULL DEFAULT 'https://www.google.com/maps',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_jennifer_appointments_date_time
  ON public.jennifer_appointments (appointment_date, appointment_time);

CREATE INDEX IF NOT EXISTS idx_jennifer_reminders_next_date
  ON public.jennifer_reminders (next_date);

ALTER TABLE public.jennifer_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jennifer_appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jennifer_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jennifer_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jennifer_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jennifer_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "jennifer_services_all" ON public.jennifer_services;
CREATE POLICY "jennifer_services_all" ON public.jennifer_services FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "jennifer_appointments_all" ON public.jennifer_appointments;
CREATE POLICY "jennifer_appointments_all" ON public.jennifer_appointments FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "jennifer_reminders_all" ON public.jennifer_reminders;
CREATE POLICY "jennifer_reminders_all" ON public.jennifer_reminders FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "jennifer_gallery_all" ON public.jennifer_gallery;
CREATE POLICY "jennifer_gallery_all" ON public.jennifer_gallery FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "jennifer_faqs_all" ON public.jennifer_faqs;
CREATE POLICY "jennifer_faqs_all" ON public.jennifer_faqs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "jennifer_settings_select" ON public.jennifer_settings;
CREATE POLICY "jennifer_settings_select" ON public.jennifer_settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "jennifer_settings_insert" ON public.jennifer_settings;
CREATE POLICY "jennifer_settings_insert" ON public.jennifer_settings FOR INSERT TO anon, authenticated WITH CHECK (id = 'main');

DROP POLICY IF EXISTS "jennifer_settings_update" ON public.jennifer_settings;
CREATE POLICY "jennifer_settings_update" ON public.jennifer_settings FOR UPDATE TO anon, authenticated USING (id = 'main') WITH CHECK (id = 'main');

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'jennifer_appointments') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.jennifer_appointments;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'jennifer_reminders') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.jennifer_reminders;
  END IF;
END $$;

INSERT INTO public.jennifer_settings (id, owner_pin) VALUES ('main', '1234') ON CONFLICT (id) DO NOTHING;
