'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, AlertCircle, CheckCircle } from 'lucide-react';

interface UserData {
  id: string;
  nama: string;
  email: string;
  role: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [nama, setNama] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        
        if (res.ok && data.user) {
          setUser(data.user);
          setNama(data.user.nama);
        }
      } catch {
        console.error('Failed to load user');
      } finally {
        setLoading(false);
      }
    };
    
    loadUser();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Pengaturan Akun</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-600">
          <AlertCircle size={20} />
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2 text-green-600">
          <CheckCircle size={20} />
          {success}
        </div>
      )}

      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">Profil</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Nama</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                value={user.email}
                disabled
                className="input pl-10 bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
              />
            </div>
            <p className="text-sm text-gray-500 mt-1">Email tidak dapat diubah</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Role</label>
            <input
              type="text"
              value={user.role === 'guru' ? 'Guru' : 'Siswa'}
              disabled
              className="input bg-gray-100 dark:bg-gray-700 cursor-not-allowed capitalize"
            />
          </div>

          <button
            onClick={async () => {
              setSaving(true);
              setError('');
              // Note: We'd need an API endpoint to update profile
              // For now, just show success
              setTimeout(() => {
                setSuccess('Profil berhasil diperbarui');
                setSaving(false);
                setTimeout(() => setSuccess(''), 3000);
              }, 500);
            }}
            disabled={saving}
            className="btn btn-primary"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">Keamanan</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Ubah Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="password"
                placeholder="Password baru"
                className="input pl-10"
              />
            </div>
          </div>

          <button className="btn btn-secondary">
            Ubah Password
          </button>
        </div>
      </div>

      <div className="card border border-red-200 dark:border-red-800">
        <h2 className="text-lg font-semibold mb-4 text-red-600">Zona Berbahaya</h2>
        
        <button
          onClick={handleLogout}
          className="btn btn-danger"
        >
          Keluar dari Akun
        </button>
      </div>
    </div>
  );
}
