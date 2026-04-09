-- Run this completely in your Supabase SQL Editor

CREATE TABLE campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  platform TEXT DEFAULT 'Instagram',
  creator_name TEXT DEFAULT 'Unknown',
  post_link TEXT UNIQUE NOT NULL,
  caption TEXT,
  likes NUMERIC DEFAULT 0,
  comments NUMERIC DEFAULT 0,
  views NUMERIC DEFAULT 0,
  engagement_rate NUMERIC DEFAULT 0,
  date_added TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS but since we use SERVICE_ROLE_KEY, we don't need highly restrictive policies, 
-- but it's good practice.
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
