# 🚀 GuruBrahma Store

A modern, full-featured APK distribution platform with download tracking built using React, Tailwind CSS, and Supabase.

![Tech Stack](https://img.shields.io/badge/React-18.2-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-3.3-cyan)
![Supabase](https://img.shields.io/badge/Supabase-Latest-green)

## ✨ Features

- 📦 **APK Distribution** - Easy download and installation for users
- 📊 **Download Tracking** - Track every download with detailed analytics
- 📈 **Statistics Dashboard** - View download counts by version, time period
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS
- 🔐 **Secure Storage** - APK files stored securely in Supabase
- ⚡ **Fast Performance** - Built with Vite for lightning-fast dev and build
- 📱 **Mobile Responsive** - Works perfectly on all devices

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Storage)
- **Icons**: Lucide React
- **Routing**: React Router DOM

## 📸 Screenshots

### Home Page
- Clean, modern landing page
- One-click APK download
- Installation instructions

### Admin Panel
- Upload new APK versions
- Add version descriptions
- Track file sizes automatically

### Statistics Dashboard
- Total downloads counter
- Downloads by time period (today, week, month)
- Downloads by version breakdown
- Recent download activity

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Supabase
Follow the detailed instructions in [SETUP_GUIDE.md](./SETUP_GUIDE.md)

Quick summary:
- Create Supabase project
- Run SQL to create tables
- Create storage bucket
- Setup RLS policies

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env with your Supabase credentials
```

### 4. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:5173`

## 📖 Full Documentation

For complete setup instructions including:
- Detailed Supabase configuration
- Database schema and SQL queries
- Storage setup and policies
- Deployment instructions
- Troubleshooting guide

See [SETUP_GUIDE.md](./SETUP_GUIDE.md)

## 🗂️ Project Structure

```
gurubrahma-store/
├── src/
│   ├── lib/
│   │   └── supabase.js          # Supabase client config
│   ├── pages/
│   │   ├── Home.jsx             # Download page
│   │   ├── Admin.jsx            # Upload page
│   │   └── Stats.jsx            # Analytics page
│   ├── App.jsx                  # Main app with routing
│   ├── main.jsx                 # Entry point
│   └── index.css                # Tailwind imports
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── SETUP_GUIDE.md              # Detailed setup instructions
└── README.md                   # This file
```

## 🔑 Environment Variables

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📊 Database Tables

### `apk_versions`
Stores APK metadata:
- id, version, description
- file_path, file_size
- created_at

### `downloads`
Tracks every download:
- id, apk_version_id
- version, downloaded_at

## 🎯 Usage

### For Users:
1. Visit the home page
2. Click "Download APK"
3. Follow installation instructions

### For Admins:
1. Go to `/admin`
2. Fill in version details
3. Upload APK file
4. Track downloads in `/stats`

## 🌐 Deployment

### Vercel (Recommended)
```bash
vercel
```

### Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

### GitHub Pages
```bash
npm run deploy
```

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed deployment instructions.

## 🔒 Security Notes

For production:
- Add authentication to admin panel
- Restrict upload permissions
- Set file size limits
- Add rate limiting
- Enable CORS properly

## 🛣️ Roadmap

- [ ] User authentication
- [ ] Multiple APK support (different apps)
- [ ] Email notifications for new versions
- [ ] QR code for easy downloads
- [ ] Auto-update checker API
- [ ] Download analytics export
- [ ] Version comparison tool

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Built with [React](https://react.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Powered by [Supabase](https://supabase.com/)
- Icons by [Lucide](https://lucide.dev/)

---

Made with ❤️ for GuruBrahma users
