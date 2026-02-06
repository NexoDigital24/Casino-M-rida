/*
  # Crear tabla de socios y actualizar anuncios

  1. Nueva Tabla: `members` (socios)
    - `id` (uuid, primary key)
    - `code` (text, unique) - codigo de acceso del socio
    - `name` (text) - nombre del socio
    - `email` (text) - email del socio
    - `phone` (text) - telefono
    - `role` (text) - 'admin' o 'socio'
    - `is_active` (boolean) - si el socio esta activo
    - `created_at` (timestamp)
    - `updated_at` (timestamp)

  2. Actualizar Tabla: `announcements`
    - Añadir `author_id` - referencia al socio que creo el anuncio
    - Añadir `author_name` - nombre del autor para mostrar
    - Añadir `visibility` - 'private' (solo socios) o 'public' (web)
    - Añadir `status` - 'draft', 'pending', 'published'

  3. Seguridad
    - RLS en members (solo admin puede gestionar)
    - Actualizar RLS de announcements
*/

-- Crear tabla de socios
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  email text,
  phone text,
  role text NOT NULL DEFAULT 'socio' CHECK (role IN ('admin', 'socio')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Insertar socios por defecto (admin y socio de prueba)
INSERT INTO members (code, name, email, role) VALUES
  ('CIRCULO2024', 'Administrador', 'admin@circuloemertiense.es', 'admin'),
  ('SOCIO2024', 'Socio Demo', 'socio@circuloemertiense.es', 'socio')
ON CONFLICT (code) DO NOTHING;

-- Añadir columnas a announcements si no existen
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'announcements' AND column_name = 'author_id'
  ) THEN
    ALTER TABLE announcements ADD COLUMN author_id uuid REFERENCES members(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'announcements' AND column_name = 'author_name'
  ) THEN
    ALTER TABLE announcements ADD COLUMN author_name text DEFAULT 'Sistema';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'announcements' AND column_name = 'visibility'
  ) THEN
    ALTER TABLE announcements ADD COLUMN visibility text DEFAULT 'private' CHECK (visibility IN ('private', 'public'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'announcements' AND column_name = 'status'
  ) THEN
    ALTER TABLE announcements ADD COLUMN status text DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'published'));
  END IF;
END $$;

-- Actualizar anuncios existentes a publicados
UPDATE announcements SET status = 'published', visibility = 'public' WHERE status IS NULL OR status = 'draft';

-- Habilitar RLS en members
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- Politica: cualquiera puede leer socios (para mostrar nombres de autores)
CREATE POLICY "Anyone can read members"
  ON members FOR SELECT
  USING (true);

-- Politica: solo se puede insertar/actualizar/eliminar via service role (admin)
-- No creamos politicas de INSERT/UPDATE/DELETE para que solo funcione con service role
