# GuruBrahma Store - Complete Setup Guide

## 🚀 Overview
A complete APK distribution platform with download tracking, built with React, Tailwind CSS, and Supabase.

---

## 📋 Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works fine)
- Git (optional)

---

## 🗄️ STEP 1: Setup Supabase Database

### 1.1 Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Project Name**: gurubrahma-store
   - **Database Password**: (create a strong password)
   - **Region**: Choose closest to your users
5. Click "Create New Project" (wait 2-3 minutes for setup)

### 1.2 Create Database Tables

Go to **SQL Editor** in Supabase dashboard and run these queries:

#### Table 1: apk_versions (stores APK metadata)
```sql
CREATE TABLE apk_versions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  version VARCHAR(50) NOT NULL,
  description TEXT,
  file_path TEXT NOT NULL,
  file_size VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add index for faster queries
CREATE INDEX idx_apk_versions_created_at ON apk_versions(created_at DESC);
```

#### Table 2: downloads (tracks every download)
```sql
CREATE TABLE downloads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  apk_version_id UUID REFERENCES apk_versions(id),
  version VARCHAR(50) NOT NULL,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add indexes for statistics queries
CREATE INDEX idx_downloads_version ON downloads(version);
CREATE INDEX idx_downloads_downloaded_at ON downloads(downloaded_at DESC);
CREATE INDEX idx_downloads_apk_version_id ON downloads(apk_version_id);
```

### 1.3 Create Storage Bucket

1. Go to **Storage** in Supabase dashboard
2. Click **"New Bucket"**
3. Name it: `apk-files`
4. Set it to **Public** (so users can download)
5. Click **Create Bucket**

### 1.4 Set Storage Policies

In the **Storage** section, click on `apk-files` bucket, then click **"Policies"** tab:

#### Policy 1: Allow Public Downloads
```sql
CREATE POLICY "Allow public downloads"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'apk-files');
```

#### Policy 2: Allow Authenticated Uploads (optional - for admin)
```sql
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'apk-files');
```

**OR** if you want anyone to upload (for testing):
```sql
CREATE POLICY "Allow public uploads"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'apk-files');
```

### 1.5 Set Row Level Security (RLS) Policies

Go to **Database** → **Tables** → Select each table → **RLS**

#### For `apk_versions` table:
```sql
-- Enable RLS
ALTER TABLE apk_versions ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read APK versions
CREATE POLICY "Allow public read access"
ON apk_versions FOR SELECT
TO public
USING (true);

-- Allow public insert (or change to 'authenticated' for admin only)
CREATE POLICY "Allow public insert"
ON apk_versions FOR INSERT
TO public
WITH CHECK (true);
```

#### For `downloads` table:
```sql
-- Enable RLS
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;

-- Allow everyone to insert download records
CREATE POLICY "Allow public insert downloads"
ON downloads FOR INSERT
TO public
WITH CHECK (true);

-- Allow everyone to read download stats
CREATE POLICY "Allow public read downloads"
ON downloads FOR SELECT
TO public
USING (true);
```

### 1.6 Get Your Supabase Credentials

1. Go to **Project Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (a long string starting with `eyJ...`)

---

## 💻 STEP 2: Setup React Application

### 2.1 Navigate to Project Directory
```bash
cd gurubrahma-store
```

### 2.2 Install Dependencies
```bash
npm install
```

### 2.3 Configure Environment Variables

1. Copy the example env file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 🏃 STEP 3: Run the Application

### Development Mode
```bash
npm run dev
```

Visit: `http://localhost:5173`

### Build for Production
```bash
npm run build
```

The build files will be in the `dist` folder.

---

## 📱 STEP 4: Using the Application

### For Users (Download APK):
1. Go to Home page
2. Click "Download APK" button
3. APK will be downloaded with tracking

### For Admins (Upload APK):
1. Go to Admin page (`/admin`)
2. Enter version number (e.g., 1.0.0)
3. Enter description (optional)
4. Select APK file
5. Click "Upload APK"

### View Statistics:
1. Go to Stats page (`/stats`)
2. See download counts, version stats, recent downloads

---

## 🌐 STEP 5: Deploy to Production

### Option 1: Deploy to Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. Add environment variables in Vercel dashboard:
   - Go to Project Settings → Environment Variables
   - Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

### Option 2: Deploy to Netlify

1. Build the project:
```bash
npm run build
```

2. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

3. Deploy:
```bash
netlify deploy --prod --dir=dist
```

4. Add environment variables in Netlify dashboard

### Option 3: Deploy to GitHub Pages

1. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Add to `package.json`:
```json
"homepage": "https://yourusername.github.io/gurubrahma-store",
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}
```

3. Deploy:
```bash
npm run deploy
```

---

## 🔒 Security Recommendations

### For Production:

1. **Disable Public Uploads**:
   - Remove the public insert policy on storage
   - Add authentication for admin panel
   - Only allow authenticated users to upload

2. **Add Authentication** (Optional but recommended):
```bash
npm install @supabase/auth-ui-react @supabase/auth-ui-shared
```

Then protect the Admin route with authentication.

3. **Set File Size Limits** in Supabase Storage:
   - Go to Storage → Settings
   - Set maximum file size (e.g., 100MB)

4. **Add Rate Limiting** for download tracking to prevent abuse

---

## 📊 Database Schema Overview

```
apk_versions
├── id (UUID, Primary Key)
├── version (VARCHAR)
├── description (TEXT)
├── file_path (TEXT)
├── file_size (VARCHAR)
└── created_at (TIMESTAMP)

downloads
├── id (UUID, Primary Key)
├── apk_version_id (UUID, Foreign Key)
├── version (VARCHAR)
└── downloaded_at (TIMESTAMP)

Storage Bucket: apk-files
└── APK files stored here
```

---

## 🎨 Customization

### Change Colors:
Edit `tailwind.config.js` to change the color scheme:
```js
theme: {
  extend: {
    colors: {
      primary: '#your-color',
    },
  },
}
```

### Change App Name:
- Update in `src/App.jsx` (navbar)
- Update in `index.html` (title)
- Update in `src/pages/Home.jsx` (hero section)

---

## 🐛 Troubleshooting

### Downloads not tracking?
- Check Supabase RLS policies
- Verify environment variables are correct
- Check browser console for errors

### Upload not working?
- Verify storage bucket is created
- Check storage policies
- Ensure file is .apk format

### Stats not showing?
- Ensure downloads table has data
- Check RLS policies on downloads table
- Verify Supabase connection

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Verify Supabase dashboard for data
3. Check network tab for failed requests
4. Ensure all environment variables are set

---

## 🎉 You're Done!

Your GuruBrahma Store is now ready. Users can download APKs and you can track all downloads with detailed statistics!

**Next Steps:**
- Add authentication for admin panel
- Set up custom domain
- Add more features (notifications, update checker, etc.)
- Monitor your download statistics

Happy coding! 🚀
