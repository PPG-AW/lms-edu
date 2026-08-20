'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export default function NewQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: classId } = use(params);
  const router = useRouter();
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [durasiMenit, setDurasiMenit] = useState(60);
  const [acakSoal, setAcakSoal] = useState(false);
  const [tampilkanNilai, setTampilkanNilai] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`/api/classes/${classId}/quizzes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul,
          deskripsi,
          durasiMenit,
          acakSoal,
          tampilkanNilai,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Terjadi kesalahan');
        return;
      }

      // Redirect to quiz editor
      router.push(`/dashboard/class/${classId}/quiz/${data.quiz.id}`);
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
        <h1 className="text-2xl font-bold mb-6">Buat Kuis Baru</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Judul Kuis</label>
            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="input"
              placeholder="Contoh: Ulangan Harian Bab 1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Deskripsi (opsional)</label>
            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="input min-h-[80px]"
              placeholder="Instruksi atau catatan untuk siswa..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Durasi (menit)</label>
            <input
              type="number"
              value={durasiMenit}
              onChange={(e) => setDurasiMenit(Number(e.target.value))}
              className="input w-32"
              min={1}
              required
            />
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={acakSoal}
                onChange={(e) => setAcakSoal(e.target.checked)}
                className="w-5 h-5 rounded"
              />
              <span>Acak urutan soal untuk setiap siswa</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={tampilkanNilai}
                onChange={(e) => setTampilkanNilai(e.target.checked)}
                className="w-5 h-5 rounded"
              />
              <span>Tampilkan nilai langsung setelah selesai</span>
            </label>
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
              {loading ? 'Membuat...' : 'Buat Kuis & Tambah Soal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
