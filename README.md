# 🎓 LMS Edu - Platform Pembelajaran Online

Platform Learning Management System (LMS) dengan fitur kuis matematika interaktif menggunakan MathQuill.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC)

## ✨ Fitur Utama

### 👨‍🏫 Untuk Guru
- ✅ Buat dan kelola kelas dengan kode gabung unik
- ✅ Tambah materi pembelajaran (PDF dengan preview)
- ✅ Buat kuis dengan 7 tipe soal berbeda
- ✅ Editor matematika visual (MathQuill)
- ✅ Import soal dari Excel
- ✅ Lihat hasil dan export nilai ke Excel
- ✅ Auto-grading untuk soal objektif

### 👨‍🎓 Untuk Siswa
- ✅ Gabung kelas dengan kode
- ✅ Lihat materi PDF langsung di halaman
- ✅ Kerjakan kuis dengan timer
- ✅ Virtual keyboard matematika
- ✅ Lihat nilai dan pembahasan

### 🔢 Tipe Soal
1. **Pilihan Ganda** - Satu jawaban benar
2. **Multiple Answer** - Lebih dari satu jawaban benar
3. **Isian Singkat** - Jawaban teks pendek
4. **Isian Matematika** - Jawaban berupa rumus (dengan MathQuill)
5. **Drag & Drop** - Cocokkan/urutkan item
6. **Benar/Salah** - True or False
7. **Essay** - Jawaban panjang (dinilai manual)

### 🔢 Editor Matematika (MathQuill)
- Pecahan visual (navigasi atas/bawah)
- Pangkat dan subscript
- Akar kuadrat dan akar pangkat n
- Simbol matematika (π, α, β, θ, ∞, dll)
- Operator perbandingan (≤, ≥, ≠)
- Fungsi trigonometri (sin, cos, tan)
- Virtual keyboard untuk mobile

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm atau yarn

### Installation

1. **Clone repository**
```bash
git clone https://github.com/USERNAME/lms-edu.git
cd lms-edu
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
```

Edit `.env` dengan konfigurasi database Anda:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/lms_db
JWT_SECRET=your-secret-key-min-32-characters
```

4. **Push database schema**
```bash
npx drizzle-kit push
```

5. **Run development server**
```bash
npm run dev
```

6. **Buka browser**
```
http://localhost:3000
```

## 🌐 Deploy ke Vercel

### 1. Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/USERNAME/lms-edu.git
git push -u origin main
```

### 2. Setup Database (Pilih salah satu)

#### Option A: Neon (Recommended - Free)
1. Buat akun di [neon.tech](https://neon.tech)
2. Buat project baru
3. Copy connection string

#### Option B: Supabase (Free)
1. Buat akun di [supabase.com](https://supabase.com)
2. Buat project baru
3. Pergi ke Settings > Database
4. Copy connection string (URI)

#### Option C: Railway
1. Buat akun di [railway.app](https://railway.app)
2. New Project > Provision PostgreSQL
3. Copy connection string

### 3. Deploy ke Vercel
1. Buka [vercel.com](https://vercel.com)
2. Import repository dari GitHub
3. Tambahkan Environment Variables:
   - `DATABASE_URL` = connection string dari database
   - `JWT_SECRET` = random string minimal 32 karakter
4. Deploy!

### 4. Push Schema ke Production Database
```bash
DATABASE_URL=your-production-url npx drizzle-kit push
```

## 📁 Struktur Project

```
lms-edu/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API Routes
│   │   ├── dashboard/         # Dashboard pages
│   │   ├── demo/              # Demo login page
│   │   ├── login/             # Login page
│   │   ├── register/          # Register page
│   │   └── panduan/           # Guide page
│   ├── components/            # React components
│   │   ├── MathQuillInput.tsx # Math editor with keyboard
│   │   ├── MathQuillDisplay.tsx
│   │   ├── QuestionEditor.tsx
│   │   ├── QuestionRenderer.tsx
│   │   ├── PDFViewer.tsx
│   │   └── Sidebar.tsx
│   ├── db/                    # Database
│   │   ├── index.ts          # DB connection
│   │   └── schema.ts         # Drizzle schema
│   └── lib/                   # Utilities
│       └── auth.ts           # Authentication
├── public/                    # Static files
├── .env.example              # Environment template
├── drizzle.config.json       # Drizzle config
└── package.json
```

## 🔧 Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 📊 Database Schema

```
users
├── id (UUID)
├── nama
├── email (unique)
├── password (hashed)
├── role (guru/siswa)
└── created_at

classes
├── id (UUID)
├── nama
├── deskripsi
├── guru_id (FK)
├── kode_gabung (unique)
└── created_at

class_members
├── id (UUID)
├── class_id (FK)
├── siswa_id (FK)
└── joined_at

materials
├── id (UUID)
├── class_id (FK)
├── judul
├── deskripsi
├── pdf_url
├── urutan
└── created_at

quizzes
├── id (UUID)
├── class_id (FK)
├── judul
├── deskripsi
├── durasi_menit
├── is_active
├── acak_soal
├── tampilkan_nilai
└── created_at

questions
├── id (UUID)
├── quiz_id (FK)
├── tipe
├── content (JSONB)
├── poin
├── urutan
└── created_at

quiz_attempts
├── id (UUID)
├── quiz_id (FK)
├── siswa_id (FK)
├── nilai
├── total_poin
├── started_at
├── finished_at
└── is_submitted

answers
├── id (UUID)
├── attempt_id (FK)
├── question_id (FK)
├── jawaban (JSONB)
├── is_correct
├── poin_diperoleh
└── created_at
```

## 🔐 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Guru | guru@demo.com | password123 |
| Siswa | siswa@demo.com | password123 |

## 📝 License

MIT License - feel free to use for personal or commercial projects.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Support

Jika ada pertanyaan atau butuh bantuan, silakan buat Issue di repository ini.

---

Made with ❤️ for Indonesian educators
