'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { GraduationCap, User, Users } from 'lucide-react';

export default function DemoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const loginAs = async (role: 'guru' | 'siswa') => {
    setLoading(role);
    
    const credentials = {
      guru: { email: 'guru@demo.com', password: 'password123' },
      siswa: { email: 'siswa@demo.com', password: 'password123' },
    };

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials[role]),
      });

      if (res.ok) {
        router.push('/dashboard');
      } else {
        alert('Login gagal');
      }
    } catch {
      alert('Terjadi kesalahan');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold mb-2">Demo LMS Edu</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Pilih akun demo untuk masuk
          </p>
        </div>

        <div className="space-y-4">
          {/* Login as Guru */}
          <button
            onClick={() => loginAs('guru')}
            disabled={loading !== null}
            className="w-full bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition flex items-center gap-4 border-2 border-transparent hover:border-blue-500"
          >
            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <User className="text-blue-600" size={28} />
            </div>
            <div className="text-left flex-1">
              <h2 className="text-xl font-semibold">Masuk sebagai Guru</h2>
              <p className="text-gray-500 text-sm">Budi Santoso (guru@demo.com)</p>
            </div>
            {loading === 'guru' && <div className="spinner" />}
          </button>

          {/* Login as Siswa */}
          <button
            onClick={() => loginAs('siswa')}
            disabled={loading !== null}
            className="w-full bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition flex items-center gap-4 border-2 border-transparent hover:border-green-500"
          >
            <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
              <Users className="text-green-600" size={28} />
            </div>
            <div className="text-left flex-1">
              <h2 className="text-xl font-semibold">Masuk sebagai Siswa</h2>
              <p className="text-gray-500 text-sm">Ani Putri (siswa@demo.com)</p>
            </div>
            {loading === 'siswa' && <div className="spinner" />}
          </button>
        </div>

        <div className="mt-8 p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
          <h3 className="font-medium mb-2">📚 Data Demo Tersedia:</h3>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>• Kelas: <strong>Matematika Kelas 10A</strong></li>
            <li>• Kode Gabung: <strong>MATH10</strong></li>
            <li>• 1 Materi PDF</li>
            <li>• 1 Kuis dengan 5 soal (sudah aktif)</li>
          </ul>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Password semua akun demo: <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">password123</code>
        </p>

        <div className="mt-6 text-center">
          <Link href="/panduan" className="text-blue-600 hover:underline flex items-center justify-center gap-2">
            📚 Baca Panduan Lengkap
          </Link>
        </div>
      </div>
    </div>
  );
}
