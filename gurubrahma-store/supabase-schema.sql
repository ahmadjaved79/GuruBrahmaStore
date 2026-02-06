-- ==========================================
-- GURUBRAHMA STORE - SUPABASE SQL SCHEMA
-- ==========================================
-- Copy and paste these commands into Supabase SQL Editor
-- Run them in order (top to bottom)

-- ==========================================
-- 1. CREATE TABLES
-- ==========================================

-- Table: apk_versions
-- Stores metadata about each APK version
CREATE TABLE apk_versions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  version VARCHAR(50) NOT NULL,
  description TEXT,
  file_path TEXT NOT NULL,
  file_size VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add index for faster queries on created_at
CREATE INDEX idx_apk_versions_created_at ON apk_versions(created_at DESC);

-- Table: downloads
-- Tracks every download event
CREATE TABLE downloads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  apk_version_id UUID REFERENCES apk_versions(id) ON DELETE CASCADE,
  version VARCHAR(50) NOT NULL,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add indexes for faster statistics queries
CREATE INDEX idx_downloads_version ON downloads(version);
CREATE INDEX idx_downloads_downloaded_at ON downloads(downloaded_at DESC);
CREATE INDEX idx_downloads_apk_version_id ON downloads(apk_version_id);

-- ==========================================
-- 2. ENABLE ROW LEVEL SECURITY (RLS)
-- ==========================================

ALTER TABLE apk_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 3. CREATE RLS POLICIES FOR apk_versions
-- ==========================================

-- Allow everyone to read APK versions
CREATE POLICY "Allow public read access to apk_versions"
ON apk_versions FOR SELECT
TO public
USING (true);

-- Allow everyone to insert new versions (change to 'authenticated' in production)
CREATE POLICY "Allow public insert to apk_versions"
ON apk_versions FOR INSERT
TO public
WITH CHECK (true);

-- If you want only authenticated users to insert (for production):
-- DROP POLICY "Allow public insert to apk_versions" ON apk_versions;
-- CREATE POLICY "Allow authenticated insert to apk_versions"
-- ON apk_versions FOR INSERT
-- TO authenticated
-- WITH CHECK (true);

-- ==========================================
-- 4. CREATE RLS POLICIES FOR downloads
-- ==========================================

-- Allow everyone to insert download records
CREATE POLICY "Allow public insert to downloads"
ON downloads FOR INSERT
TO public
WITH CHECK (true);

-- Allow everyone to read download statistics
CREATE POLICY "Allow public read from downloads"
ON downloads FOR SELECT
TO public
USING (true);

-- ==========================================
-- 5. STORAGE BUCKET POLICIES
-- ==========================================
-- Note: You must create the 'apk-files' bucket in Supabase Storage UI first
-- Then run these policies in the SQL Editor

-- Allow public to download files
CREATE POLICY "Allow public downloads from apk-files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'apk-files');

-- Allow public to upload files (for testing - change to 'authenticated' in production)
CREATE POLICY "Allow public uploads to apk-files"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'apk-files');

-- For production (only authenticated users can upload):
-- DROP POLICY "Allow public uploads to apk-files" ON storage.objects;
-- CREATE POLICY "Allow authenticated uploads to apk-files"
-- ON storage.objects FOR INSERT
-- TO authenticated
-- WITH CHECK (bucket_id = 'apk-files');

-- ==========================================
-- 6. OPTIONAL: INSERT SAMPLE DATA (for testing)
-- ==========================================

-- Uncomment to insert sample APK version
-- INSERT INTO apk_versions (version, description, file_path, file_size)
-- VALUES ('1.0.0', 'Initial release with core features', 'sample-app.apk', '5.2 MB');

-- ==========================================
-- VERIFICATION QUERIES
-- ==========================================
-- Run these to verify everything is set up correctly

-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('apk_versions', 'downloads');

-- Check RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('apk_versions', 'downloads');

-- Check storage policies
SELECT * 
FROM storage.policies 
WHERE bucket_id = 'apk-files';

-- ==========================================
-- USEFUL QUERIES FOR MONITORING
-- ==========================================

-- Get total downloads
SELECT COUNT(*) as total_downloads FROM downloads;

-- Get downloads by version
SELECT version, COUNT(*) as download_count 
FROM downloads 
GROUP BY version 
ORDER BY download_count DESC;

-- Get downloads in last 24 hours
SELECT COUNT(*) as downloads_today 
FROM downloads 
WHERE downloaded_at >= NOW() - INTERVAL '24 hours';

-- Get all APK versions
SELECT * FROM apk_versions ORDER BY created_at DESC;

-- Get recent downloads with version info
SELECT 
  d.id,
  d.version,
  d.downloaded_at,
  a.description
FROM downloads d
LEFT JOIN apk_versions a ON d.apk_version_id = a.id
ORDER BY d.downloaded_at DESC
LIMIT 20;

-- ==========================================
-- CLEANUP (if needed - BE CAREFUL!)
-- ==========================================
-- Uncomment these ONLY if you want to delete everything and start over

-- DROP TABLE IF EXISTS downloads CASCADE;
-- DROP TABLE IF EXISTS apk_versions CASCADE;
-- DELETE FROM storage.objects WHERE bucket_id = 'apk-files';
