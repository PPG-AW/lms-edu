'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, Link as LinkIcon } from 'lucide-react';

export default function NewMaterialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: classId } = use(params);
  const router = useRouter();
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`/api/classes/${classId}/materials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul, deskripsi, pdfUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Terjadi kesalahan');
        return;
      }

      router.push(`/dashboard/class/${classId}`);
    } catch {
      setError('Terjadi kesalahan jaringan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <Link href={`/dashboard/class/${classId}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={20} />
        Kembali ke Kelas
      </Link>

      <div className="card">
        <h1 className="text-2xl font-bold mb-6">Tambah Materi Baru</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Judul Materi</label>
            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="input"
              placeholder="Contoh: Bab 1 - Persamaan Linear"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Deskripsi (opsional)</label>
            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="input min-h-[80px]"
              placeholder="Deskripsi singkat tentang materi ini..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <span className="flex items-center gap-2">
                <LinkIcon size={16} />
                Link PDF/Dokumen
              </span>
            </label>
            <input
              type="url"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
              className="input"
              placeholder="https://drive.google.com/... atau link PDF lainnya"
            />
            <p className="text-sm text-gray-500 mt-1">
              Bisa gunakan link dari Google Drive, Dropbox, atau hosting lainnya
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
              disabled={loading}
              className="btn btn-primary flex-1"
            >
              {loading ? 'Menyimpan...' : 'Simpan Materi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
