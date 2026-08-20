'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function JoinClassPage() {
  const router = useRouter();
  const [kodeGabung, setKodeGabung] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kodeGabung: kodeGabung.toUpperCase() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Terjadi kesalahan');
        return;
      }

      setSuccess(`Berhasil bergabung ke kelas "${data.class.nama}"!`);
      setTimeout(() => {
        router.push(`/dashboard/class/${data.class.id}`);
      }, 1500);
    } catch {
      setError('Terjadi kesalahan jaringan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={20} />
        Kembali ke Dashboard
      </Link>

      <div className="card">
        <h1 className="text-2xl font-bold mb-6">Gabung Kelas</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2 text-green-600 dark:text-green-400">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Kode Kelas</label>
            <input
              type="text"
              value={kodeGabung}
              onChange={(e) => setKodeGabung(e.target.value.toUpperCase())}
              className="input text-center text-2xl font-mono tracking-widest"
              placeholder="XXXXXX"
              maxLength={6}
              required
            />
            <p className="text-sm text-gray-500 mt-2">
              Minta kode kelas dari guru Anda
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-secondary flex-1"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || kodeGabung.length < 6}
              className="btn btn-primary flex-1"
            >
              {loading ? 'Bergabung...' : 'Gabung Kelas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
