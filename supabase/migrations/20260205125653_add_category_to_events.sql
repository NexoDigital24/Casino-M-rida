/*
  # Add Category Field to Events Table

  1. Changes
    - Add `category` column to `events` table
      - Type: text with check constraint
      - Allowed values: 'ocio', 'cultura', 'eventos'
      - Default value: 'eventos'
      - Not null constraint
    
  2. Notes
    - Existing events will be assigned default category 'eventos'
    - Category field enables organizing events into themed sections
    - The check constraint ensures data integrity
*/

-- Add category column to events table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'category'
  ) THEN
    ALTER TABLE events ADD COLUMN category text NOT NULL DEFAULT 'eventos';
    
    -- Add check constraint for valid categories
    ALTER TABLE events ADD CONSTRAINT events_category_check 
      CHECK (category IN ('ocio', 'cultura', 'eventos'));
  END IF;
END $$;