# 📋 Langkah-Langkah Lengkap Deploy LMS Edu

Panduan ini akan membantu Anda meng-upload project LMS Edu ke GitHub dan deploy ke Vercel secara **GRATIS**.

---

## 📑 Daftar Isi

1. [Persiapan](#-step-1-persiapan)
2. [Download Project](#-step-2-download-project)
3. [Buat Akun GitHub](#-step-3-buat-akun-github)
4. [Upload ke GitHub](#-step-4-upload-ke-github)
5. [Buat Database Gratis](#-step-5-buat-database-gratis)
6. [Deploy ke Vercel](#-step-6-deploy-ke-vercel)
7. [Setup Database Schema](#-step-7-setup-database-schema)
8. [Buat Akun Demo](#-step-8-buat-akun-demo-opsional)
9. [Test & Selesai](#-step-9-test--selesai)

---

## 🔧 Step 1: Persiapan

### Yang Anda Butuhkan:
- ✅ Komputer dengan koneksi internet
- ✅ Browser (Chrome, Firefox, Edge, dll)
- ✅ Email aktif

### Software yang Perlu Diinstall:
1. **Git** - Download di: https://git-scm.com/downloads
2. **Node.js** - Download di: https://nodejs.org (pilih versi LTS)
3. **Text Editor** - Rekomendasi: VS Code (https://code.visualstudio.com)

### Cara Cek Instalasi:
Buka Terminal/Command Prompt, ketik:
```bash
git --version
# Output: git version 2.x.x

node --version
# Output: v18.x.x atau lebih tinggi

npm --version
# Output: 9.x.x atau lebih tinggi
```

---

## 📦 Step 2: Download Project

### 2.1 Download ZIP

Download file project dari link berikut:
```
https://3000-ieco0hu7vhaa1f0yhbdco.e2b.app/lms-edu.zip
```

### 2.2 Extract ZIP

1. Temukan file `lms-edu.zip` di folder Downloads
2. Klik kanan → **Extract All** (Windows) atau double-click (Mac)
3. Extract ke lokasi yang mudah diakses, misalnya:
   - Windows: `C:\Projects\lms-edu`
   - Mac/Linux: `~/Projects/lms-edu`

### 2.3 Verifikasi File

Buka folder hasil extract, pastikan ada file-file berikut:
```
lms-edu/
├── src/
├── public/
├── package.json
├── README.md
├── .env.example
├── .gitignore
└── ... file lainnya
```

---

## 🐙 Step 3: Buat Akun GitHub

> Lewati step ini jika sudah punya akun GitHub.

### 3.1 Daftar GitHub

1. Buka https://github.com
2. Klik **Sign up**
3. Masukkan:
   - Email Anda
   - Password (min. 8 karakter)
   - Username (akan jadi bagian dari URL)
4. Verifikasi email

### 3.2 Buat Repository Baru

1. Login ke GitHub
2. Klik tombol **+** di pojok kanan atas → **New repository**
3. Isi form:
   - **Repository name**: `lms-edu`
   - **Description**: `Platform LMS dengan fitur kuis matematika`
   - **Visibility**: Pilih **Public** (gratis) atau **Private**
   - ⚠️ **JANGAN centang** "Add a README file"
   - ⚠️ **JANGAN centang** "Add .gitignore"
4. Klik **Create repository**
5. **Simpan URL repository** yang muncul, formatnya:
   ```
   https://github.com/USERNAME/lms-edu.git
   ```

---

## 📤 Step 4: Upload ke GitHub

### 4.1 Buka Terminal

- **Windows**: Buka **Command Prompt** atau **PowerShell**
- **Mac**: Buka **Terminal**
- **VS Code**: Tekan `Ctrl+`` (backtick)

### 4.2 Masuk ke Folder Project

```bash
# Windows
cd C:\Projects\lms-edu

# Mac/Linux
cd ~/Projects/lms-edu
```

### 4.3 Install Dependencies (Test Lokal)

```bash
npm install
```
Tunggu sampai selesai (sekitar 1-2 menit).

### 4.4 Inisialisasi Git

```bash
# Inisialisasi repository Git
git init

# Tambahkan semua file
git add .

# Buat commit pertama
git commit -m "Initial commit - LMS Edu"
```

### 4.5 Hubungkan ke GitHub

```bash
# Set branch utama
git branch -M main

# Hubungkan ke repository (GANTI dengan URL repository Anda!)
git remote add origin https://github.com/USERNAME/lms-edu.git

# Upload ke GitHub
git push -u origin main
```

> 💡 **Pertama kali push?** GitHub mungkin minta login. Masukkan username dan password/token Anda.

### 4.6 Verifikasi Upload

1. Buka repository di GitHub: `https://github.com/USERNAME/lms-edu`
2. Pastikan semua file sudah muncul

---

## 🗄️ Step 5: Buat Database Gratis

LMS Edu membutuhkan database PostgreSQL. Pilih salah satu provider gratis:

### Option A: Neon (Rekomendasi) ⭐

1. Buka https://neon.tech
2. Klik **Sign Up** → pilih **Continue with GitHub**
3. Authorize Neon
4. Klik **Create a project**
5. Isi:
   - **Project name**: `lms-edu`
   - **Region**: Pilih **Singapore** (terdekat ke Indonesia)
6. Klik **Create project**
7. Di halaman dashboard, cari **Connection string**
8. Klik **Copy** pada connection string yang terlihat seperti:
   ```
   postgresql://username:password@ep-xxx-xxx-123.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
9. **SIMPAN connection string ini!** (paste di Notepad)

### Option B: Supabase

1. Buka https://supabase.com
2. Klik **Start your project** → **Sign in with GitHub**
3. Klik **New project**
4. Isi:
   - **Organization**: Pilih atau buat baru
   - **Project name**: `lms-edu`
   - **Database Password**: Buat password (SIMPAN!)
   - **Region**: Singapore
5. Klik **Create new project** (tunggu 1-2 menit)
6. Setelah ready, pergi ke **Settings** (icon gear) → **Database**
7. Scroll ke **Connection string** → pilih tab **URI**
8. Copy connection string
9. **GANTI** `[YOUR-PASSWORD]` dengan password yang Anda buat tadi

### Option C: Railway

1. Buka https://railway.app
2. Klik **Login** → **Login with GitHub**
3. Klik **New Project**
4. Pilih **Provision PostgreSQL**
5. Tunggu database dibuat
6. Klik pada database → tab **Connect**
7. Copy **Postgres Connection URL**

---

## 🌐 Step 6: Deploy ke Vercel

### 6.1 Buat Akun Vercel

1. Buka https://vercel.com
2. Klik **Sign Up** → **Continue with GitHub**
3. Authorize Vercel

### 6.2 Import Project

1. Di dashboard Vercel, klik **Add New...** → **Project**
2. Cari repository **lms-edu** dari daftar
3. Klik **Import**

### 6.3 Configure Project

Di halaman konfigurasi:

1. **Framework Preset**: Otomatis terdeteksi Next.js ✓
2. **Root Directory**: Biarkan kosong (default)
3. **Build Command**: Biarkan default
4. **Output Directory**: Biarkan default

### 6.4 Tambahkan Environment Variables

Klik **Environment Variables** dan tambahkan:

| NAME | VALUE |
|------|-------|
| `DATABASE_URL` | *(paste connection string dari Step 5)* |
| `JWT_SECRET` | *(lihat cara generate di bawah)* |

**Cara Generate JWT_SECRET:**
1. Buka https://generate-secret.vercel.app/32
2. Copy string yang muncul
3. Paste sebagai value JWT_SECRET

Contoh:
```
DATABASE_URL = postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
JWT_SECRET = a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

### 6.5 Deploy

1. Klik **Deploy**
2. Tunggu build selesai (sekitar 1-2 menit)
3. Jika berhasil, Anda akan melihat:
   - ✓ Congratulations! Your project is now live!
   - URL seperti: `https://lms-edu-xxx.vercel.app`

### 6.6 Simpan URL

Copy dan simpan URL Vercel Anda. Ini adalah alamat website LMS Anda!

---

## 🔧 Step 7: Setup Database Schema

Database sudah ada, tapi belum ada tabel. Kita perlu membuat tabelnya.

### 7.1 Buka Terminal Lokal

Kembali ke terminal di folder project:
```bash
cd C:\Projects\lms-edu  # atau lokasi Anda
```

### 7.2 Push Schema ke Database

Jalankan command berikut (GANTI dengan connection string Anda):

**Windows (PowerShell):**
```powershell
$env:DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require"
npx drizzle-kit push
```

**Windows (Command Prompt):**
```cmd
set DATABASE_URL=postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
npx drizzle-kit push
```

**Mac/Linux:**
```bash
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require" npx drizzle-kit push
```

### 7.3 Konfirmasi

Ketika muncul pertanyaan, ketik `yes` dan Enter.

Output sukses:
```
[✓] Changes applied
```

---

## 👥 Step 8: Buat Akun Demo (Opsional)

Untuk membuat akun demo agar mudah testing:

### 8.1 Buka SQL Editor

**Neon:**
1. Login ke https://console.neon.tech
2. Pilih project Anda
3. Klik **SQL Editor** di sidebar

**Supabase:**
1. Login ke https://app.supabase.com
2. Pilih project Anda
3. Klik **SQL Editor** di sidebar

### 8.2 Jalankan SQL

Copy dan paste SQL berikut, lalu klik **Run**:

```sql
-- Buat akun demo (password: password123)
INSERT INTO users (id, nama, email, password, role, created_at) VALUES 
  (gen_random_uuid(), 'Guru Demo', 'guru@demo.com', '$2b$12$SEnY4tGx0twIfWbBtkI1OuWskrjnkeOtfDzEssM2DcrAywd/uCMWK', 'guru', NOW()),
  (gen_random_uuid(), 'Siswa Demo', 'siswa@demo.com', '$2b$12$SEnY4tGx0twIfWbBtkI1OuWskrjnkeOtfDzEssM2DcrAywd/uCMWK', 'siswa', NOW());
```

### 8.3 Akun Demo Tersedia

| Role | Email | Password |
|------|-------|----------|
| Guru | guru@demo.com | password123 |
| Siswa | siswa@demo.com | password123 |

---

## ✅ Step 9: Test & Selesai

### 9.1 Buka Website

Buka URL Vercel Anda di browser:
```
https://lms-edu-xxx.vercel.app
```

### 9.2 Test Fitur

1. **Register akun baru** atau login dengan akun demo
2. **Sebagai Guru:**
   - Buat kelas baru
   - Tambah materi
   - Buat kuis dengan soal matematika
3. **Sebagai Siswa:**
   - Gabung kelas dengan kode
   - Kerjakan kuis

### 9.3 Selesai! 🎉

Website LMS Anda sekarang online dan bisa diakses dari mana saja!

---

## 🔄 Cara Update Website

Setiap kali Anda ingin mengubah kode:

```bash
# Di folder project
git add .
git commit -m "Update: deskripsi perubahan"
git push
```

Vercel akan **otomatis** build dan deploy ulang dalam 1-2 menit.

---

## ❓ Troubleshooting

### Error: "Database connection failed"
- ✅ Pastikan DATABASE_URL benar di Vercel
- ✅ Pastikan ada `?sslmode=require` di akhir URL (untuk Neon)
- ✅ Cek database aktif di dashboard provider

### Error: "Table does not exist"
- ✅ Jalankan `npx drizzle-kit push` dengan DATABASE_URL yang benar

### Error: Build failed
- ✅ Cek log error di Vercel dashboard
- ✅ Test build lokal: `npm run build`

### Tidak bisa login
- ✅ Pastikan sudah menjalankan SQL untuk buat akun demo
- ✅ Atau register akun baru di halaman /register

---

## 📱 Custom Domain (Opsional)

Jika punya domain sendiri (misal: lms.sekolahku.com):

1. Di Vercel dashboard → **Settings** → **Domains**
2. Tambahkan domain Anda
3. Update DNS di domain registrar sesuai instruksi

---

## 📞 Butuh Bantuan?

Jika ada kendala:
1. Baca ulang langkah-langkah di atas
2. Cek error message dengan teliti
3. Google error message tersebut
4. Buat Issue di repository GitHub Anda

---

## 📊 Ringkasan Biaya

| Service | Biaya |
|---------|-------|
| GitHub | GRATIS |
| Neon/Supabase | GRATIS (tier gratis) |
| Vercel | GRATIS (hobby plan) |
| **Total** | **GRATIS** |

---

**Selamat! 🎉 Website LMS Anda sudah online!**

```
URL: https://lms-edu-xxx.vercel.app
```

Made with ❤️ for Indonesian educators
