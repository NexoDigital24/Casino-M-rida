/*
  # Corregir constraint de categorias de eventos

  1. Cambios
    - Elimina constraint viejo primero
    - Actualiza datos existentes
    - Crea nuevo constraint con categorias correctas

  2. Categorias nuevas
    - cultural, social, deportivo, gastronomico, formativo, otro
*/

ALTER TABLE events DROP CONSTRAINT IF EXISTS events_category_check;

UPDATE events SET category = 'social' WHERE category IN ('eventos', 'ocio');
UPDATE events SET category = 'cultural' WHERE category = 'cultura';

ALTER TABLE events ADD CONSTRAINT events_category_check 
  CHECK (category = ANY (ARRAY['cultural'::text, 'social'::text, 'deportivo'::text, 'gastronomico'::text, 'formativo'::text, 'otro'::text]));
