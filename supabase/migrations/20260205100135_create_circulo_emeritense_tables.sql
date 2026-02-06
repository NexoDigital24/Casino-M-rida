/*
  # Create Círculo Emeritense Landing Page Tables

  1. New Tables
    - `events`
      - `id` (uuid, primary key)
      - `title` (text) - Event title
      - `description` (text) - Event description
      - `date` (timestamptz) - Event date and time
      - `image_url` (text) - Event image URL
      - `created_at` (timestamptz) - Record creation timestamp
    
    - `newsletter_subscriptions`
      - `id` (uuid, primary key)
      - `email` (text, unique) - Subscriber email
      - `subscribed_at` (timestamptz) - Subscription timestamp
    
    - `contact_messages`
      - `id` (uuid, primary key)
      - `name` (text) - Sender name
      - `email` (text) - Sender email
      - `message` (text) - Message content
      - `created_at` (timestamptz) - Message timestamp
      - `read` (boolean) - Message read status

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access to events
    - Add policies for public insert access to newsletter subscriptions and contact messages
*/

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  date timestamptz NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now()
);

-- Create newsletter_subscriptions table
CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  subscribed_at timestamptz DEFAULT now()
);

-- Create contact_messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now(),
  read boolean DEFAULT false
);

-- Enable Row Level Security
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Policies for events (public read access)
CREATE POLICY "Anyone can view events"
  ON events
  FOR SELECT
  USING (true);

-- Policies for newsletter_subscriptions (public insert access)
CREATE POLICY "Anyone can subscribe to newsletter"
  ON newsletter_subscriptions
  FOR INSERT
  WITH CHECK (true);

-- Policies for contact_messages (public insert access)
CREATE POLICY "Anyone can send contact messages"
  ON contact_messages
  FOR INSERT
  WITH CHECK (true);