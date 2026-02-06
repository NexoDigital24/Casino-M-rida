/*
  # Añadir visibilidad a eventos

  1. Modificaciones
    - Añadir columna `visibility` a eventos ('private' o 'public')
    - Eventos públicos se muestran en la web
    - Eventos privados solo en el dashboard

  2. Datos existentes
    - Actualizar eventos existentes a públicos
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'visibility'
  ) THEN
    ALTER TABLE events ADD COLUMN visibility text DEFAULT 'private' CHECK (visibility IN ('private', 'public'));
  END IF;
END $$;

UPDATE events SET visibility = 'public' WHERE visibility IS NULL;
