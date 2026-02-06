/*
  # Add INSERT, UPDATE, and DELETE policies for events

  1. Changes
    - Add INSERT policy for events table (public access for now)
    - Add UPDATE policy for events table (public access for now)
    - Add DELETE policy for events table (public access for now)
  
  2. Security Notes
    - These policies allow public access for demonstration purposes
    - In production, these should be restricted to authenticated admin users
    - Consider adding authentication and role-based access control
*/

-- Add INSERT policy for events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'events' 
    AND policyname = 'Anyone can create events'
  ) THEN
    CREATE POLICY "Anyone can create events"
      ON events
      FOR INSERT
      WITH CHECK (true);
  END IF;
END $$;

-- Add UPDATE policy for events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'events' 
    AND policyname = 'Anyone can update events'
  ) THEN
    CREATE POLICY "Anyone can update events"
      ON events
      FOR UPDATE
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- Add DELETE policy for events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'events' 
    AND policyname = 'Anyone can delete events'
  ) THEN
    CREATE POLICY "Anyone can delete events"
      ON events
      FOR DELETE
      USING (true);
  END IF;
END $$;