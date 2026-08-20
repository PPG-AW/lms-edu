# 🚀 Panduan Deployment LMS Edu

Panduan lengkap untuk deploy LMS Edu ke GitHub dan Vercel.

---

## 📋 Langkah 1: Download Project

### Cara A: Download ZIP dari Sandbox (Jika menggunakan e2b)
Jika Anda menggunakan sandbox, download semua file project.

### Cara B: Clone/Copy Files
Copy semua file dari project ini ke folder lokal Anda.

---

## 📁 Langkah 2: Persiapan Lokal

### 2.1 Buka Terminal/Command Prompt

```bash
# Masuk ke folder project
cd lms-edu

# Install dependencies
npm install
```

### 2.2 Test di Lokal (Opsional)

Jika ingin test di komputer lokal:

1. Install PostgreSQL di komputer Anda
2. Buat database baru:
```sql
CREATE DATABASE lms_db;
```

3. Copy environment file:
```bash
cp .env.example .env
```

4. Edit `.env`:
```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/lms_db
JWT_SECRET=your-random-secret-key-32-characters
```

5. Push schema ke database:
```bash
npx drizzle-kit push
```

6. Jalankan development server:
```bash
npm run dev
```

7. Buka http://localhost:3000

---

## 🐙 Langkah 3: Upload ke GitHub

### 3.1 Buat Repository di GitHub

1. Buka https://github.com
2. Klik tombol **"+"** → **"New repository"**
3. Isi nama repository (contoh: `lms-edu`)
4. Pilih **Public** atau **Private**
5. **JANGAN** centang "Add a README" (kita sudah punya)
6. Klik **"Create repository"**

### 3.2 Push ke GitHub

Buka terminal di folder project:

```bash
# Inisialisasi Git
git init

# Tambahkan semua file
git add .

# Commit
git commit -m "Initial commit - LMS Edu"

# Set branch utama
git branch -M main

# Hubungkan ke repository GitHub (ganti URL dengan milik Anda)
git remote add origin https://github.com/USERNAME/lms-edu.git

# Push
git push -u origin main
```

### 3.3 Verifikasi

Buka repository Anda di GitHub, pastikan semua file sudah terupload.

---

## 🗄️ Langkah 4: Setup Database Cloud (GRATIS)

Pilih salah satu provider database gratis:

### Option A: Neon (Recommended) ⭐

1. Buka https://neon.tech
2. Sign up dengan GitHub
3. Klik **"Create a project"**
4. Pilih region terdekat (Singapore)
5. Klik **"Create project"**
6. Copy **Connection string** yang terlihat seperti:
   ```
   postgresql://username:password@ep-xxx-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
7. **Simpan connection string ini!**

### Option B: Supabase

1. Buka https://supabase.com
2. Sign up dengan GitHub
3. Klik **"New project"**
4. Isi nama project, password database, pilih region
5. Tunggu project dibuat
6. Pergi ke **Settings** → **Database**
7. Copy **Connection string (URI)**
8. Ganti `[YOUR-PASSWORD]` dengan password yang Anda buat

### Option C: Railway

1. Buka https://railway.app
2. Sign up dengan GitHub
3. Klik **"New Project"** → **"Provision PostgreSQL"**
4. Klik database yang dibuat → **"Connect"** → **"Postgres Connection URL"**
5. Copy connection string

---

## 🌐 Langkah 5: Deploy ke Vercel

### 5.1 Connect Repository

1. Buka https://vercel.com
2. Sign up/Login dengan GitHub
3. Klik **"Add New..."** → **"Project"**
4. Pilih repository **lms-edu** dari daftar
5. Klik **"Import"**

### 5.2 Configure Environment Variables

Di halaman konfigurasi, klik **"Environment Variables"** dan tambahkan:

| Name | Value |
|------|-------|
| `DATABASE_URL` | Connection string dari Neon/Supabase/Railway |
| `JWT_SECRET` | Random string 32+ karakter (bisa generate di https://generate-secret.vercel.app/32) |

### 5.3 Deploy

1. Klik **"Deploy"**
2. Tunggu build selesai (sekitar 1-2 menit)
3. Jika sukses, Anda akan mendapat URL seperti `https://lms-edu-xxx.vercel.app`

---

## 🔧 Langkah 6: Setup Database Schema

Setelah deploy, Anda perlu push schema ke database production:

### Cara 1: Via Terminal Lokal

```bash
# Set DATABASE_URL ke production
DATABASE_URL="postgresql://...your-production-url..." npx drizzle-kit push
```

### Cara 2: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Pull environment variables
vercel env pull

# Push schema
npx drizzle-kit push
```

---

## 👥 Langkah 7: Buat Akun Demo (Opsional)

Untuk membuat akun demo, jalankan SQL ini di database:

### Via Neon Console / Supabase SQL Editor:

```sql
-- Insert demo users (password: password123)
INSERT INTO users (id, nama, email, password, role, created_at) VALUES 
  (gen_random_uuid(), 'Guru Demo', 'guru@demo.com', '$2b$12$SEnY4tGx0twIfWbBtkI1OuWskrjnkeOtfDzEssM2DcrAywd/uCMWK', 'guru', NOW()),
  (gen_random_uuid(), 'Siswa Demo', 'siswa@demo.com', '$2b$12$SEnY4tGx0twIfWbBtkI1OuWskrjnkeOtfDzEssM2DcrAywd/uCMWK', 'siswa', NOW());
```

---

## ✅ Langkah 8: Test Production

1. Buka URL Vercel Anda: `https://lms-edu-xxx.vercel.app`
2. Coba register akun baru
3. Atau login dengan akun demo (jika sudah dibuat)
4. Test semua fitur

---

## 🔄 Update / Perubahan

Setiap kali Anda push perubahan ke GitHub, Vercel akan otomatis re-deploy:

```bash
# Edit file...
git add .
git commit -m "Update fitur xyz"
git push
```

Vercel akan otomatis build dan deploy dalam 1-2 menit.

---

## 🔧 Troubleshooting

### Error: "Database connection failed"
- Pastikan DATABASE_URL benar di Vercel Environment Variables
- Pastikan database sudah aktif (cek dashboard Neon/Supabase)
- Untuk Neon, pastikan ada `?sslmode=require` di akhir URL

### Error: "Table does not exist"
- Jalankan `npx drizzle-kit push` dengan DATABASE_URL production

### Error: "JWT_SECRET required"
- Tambahkan JWT_SECRET di Vercel Environment Variables

### Build Failed
- Cek log di Vercel dashboard
- Pastikan tidak ada error TypeScript (`npm run build` lokal)

---

## 📱 Custom Domain (Opsional)

1. Di Vercel dashboard, buka project Anda
2. Pergi ke **Settings** → **Domains**
3. Tambahkan domain Anda (contoh: `lms.sekolah.com`)
4. Update DNS di domain registrar Anda sesuai instruksi Vercel

---

## 🎉 Selesai!

LMS Edu Anda sekarang online dan bisa diakses dari mana saja.

**Tips:**
- Bookmark URL Vercel Anda
- Share link ke guru dan siswa
- Monitor usage di Vercel dashboard

---

## 📧 Butuh Bantuan?

Jika ada kendala, buat Issue di repository GitHub Anda dengan detail:
- Error message
- Screenshot
- Langkah yang sudah dilakukan
