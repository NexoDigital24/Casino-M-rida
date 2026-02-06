/*
  # Add Announcements and User Roles

  1. New Tables
    - `announcements`
      - `id` (uuid, primary key)
      - `title` (text) - Title of the announcement
      - `content` (text) - Content of the announcement
      - `author_id` (uuid, foreign key to auth.users)
      - `status` (text) - Status: 'pending', 'approved', 'rejected'
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `published_at` (timestamptz) - When it was approved/published

  2. Changes to existing tables
    - Add `author_id` to events table (uuid, foreign key to auth.users)
    - Add `status` to events table (text) - Status: 'pending', 'approved', 'rejected'
    - Add `role` to auth.users metadata via function

  3. Security
    - Enable RLS on `announcements` table
    - Add policies for authenticated users to create pending announcements
    - Add policies for admins to manage all announcements
    - Update events policies for new status workflow
*/

-- Create announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  published_at timestamptz
);

-- Add columns to events table if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'author_id'
  ) THEN
    ALTER TABLE events ADD COLUMN author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'status'
  ) THEN
    ALTER TABLE events ADD COLUMN status text NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected'));
  END IF;
END $$;

-- Update existing events to have approved status
UPDATE events SET status = 'approved' WHERE status IS NULL;

-- Enable RLS on announcements
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Policies for announcements

-- Anyone can view approved announcements
CREATE POLICY "Anyone can view approved announcements"
  ON announcements
  FOR SELECT
  USING (status = 'approved');

-- Authenticated users can view their own announcements
CREATE POLICY "Users can view own announcements"
  ON announcements
  FOR SELECT
  TO authenticated
  USING (auth.uid() = author_id);

-- Authenticated users can create pending announcements
CREATE POLICY "Authenticated users can create announcements"
  ON announcements
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = author_id AND
    status = 'pending'
  );

-- Users can update their own pending announcements
CREATE POLICY "Users can update own pending announcements"
  ON announcements
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id AND status = 'pending')
  WITH CHECK (auth.uid() = author_id AND status = 'pending');

-- Users can delete their own pending announcements
CREATE POLICY "Users can delete own pending announcements"
  ON announcements
  FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id AND status = 'pending');

-- Update events policies for status workflow

-- Drop existing policies to recreate them with new logic
DROP POLICY IF EXISTS "Authenticated users can insert events" ON events;
DROP POLICY IF EXISTS "Authenticated users can update events" ON events;
DROP POLICY IF EXISTS "Authenticated users can delete events" ON events;

-- Anyone can view approved events
DROP POLICY IF EXISTS "Anyone can view events" ON events;
CREATE POLICY "Anyone can view approved events"
  ON events
  FOR SELECT
  USING (status = 'approved');

-- Authenticated users can view their own events
CREATE POLICY "Users can view own events"
  ON events
  FOR SELECT
  TO authenticated
  USING (auth.uid() = author_id);

-- Authenticated users can create pending events
CREATE POLICY "Authenticated users can create events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = author_id AND
    status = 'pending'
  );

-- Users can update their own pending events
CREATE POLICY "Users can update own pending events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id AND status = 'pending')
  WITH CHECK (auth.uid() = author_id AND status = 'pending');

-- Users can delete their own pending events
CREATE POLICY "Users can delete own pending events"
  ON events
  FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id AND status = 'pending');

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN (
    SELECT COALESCE(
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin',
      false
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin policies for announcements

-- Admins can view all announcements
CREATE POLICY "Admins can view all announcements"
  ON announcements
  FOR SELECT
  TO authenticated
  USING (is_admin());

-- Admins can update any announcement
CREATE POLICY "Admins can update any announcement"
  ON announcements
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Admins can delete any announcement
CREATE POLICY "Admins can delete any announcement"
  ON announcements
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- Admin policies for events

-- Admins can view all events
CREATE POLICY "Admins can view all events"
  ON events
  FOR SELECT
  TO authenticated
  USING (is_admin());

-- Admins can update any event
CREATE POLICY "Admins can update any event"
  ON events
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Admins can delete any event
CREATE POLICY "Admins can delete any event"
  ON events
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- Admins can insert approved events directly
CREATE POLICY "Admins can insert approved events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_announcements_status ON announcements(status);
CREATE INDEX IF NOT EXISTS idx_announcements_author ON announcements(author_id);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_author ON events(author_id);
