'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, Plus, Upload, Settings, Play, Pause, 
  Trash2, GripVertical, AlertCircle, CheckCircle, FileSpreadsheet
} from 'lucide-react';
import QuestionEditor from '@/components/QuestionEditor';
import { RichMathText } from '@/components/MathDisplay';

interface Question {
  id: string;
  tipe: string;
  content: {
    soal: string;
    pilihan?: { id: string; teks: string }[];
    jawabanBenar?: string | string[] | boolean;
    items?: { id: string; teks: string }[];
    targets?: { id: string; teks: string }[];
    pasanganBenar?: { itemId: string; targetId: string }[];
  };
  poin: number;
  urutan: number;
}

interface Quiz {
  id: string;
  judul: string;
  deskripsi: string | null;
  durasiMenit: number | null;
  isActive: boolean | null;
  acakSoal: boolean | null;
  tampilkanNilai: boolean | null;
}

export default function QuizEditorPage({ params }: { params: Promise<{ id: string; quizId: string }> }) {
  const { id: classId, quizId } = use(params);
  const router = useRouter();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [showImport, setShowImport] = useState(false);

  const fetchQuiz = useCallback(async () => {
    try {
      const res = await fetch(`/api/quizzes/${quizId}`);
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Gagal memuat kuis');
        return;
      }
      
      setQuiz(data.quiz);
      setQuestions(data.questions || []);
    } catch {
      setError('Terjadi kesalahan jaringan');
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const handleToggleActive = async () => {
    if (!quiz) return;
    
    try {
      const res = await fetch(`/api/quizzes/${quizId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !quiz.isActive }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Gagal mengubah status');
        return;
      }
      
      setQuiz(data.quiz);
      setSuccess(data.quiz.isActive ? 'Kuis telah diaktifkan!' : 'Kuis telah dinonaktifkan');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Terjadi kesalahan');
    }
  };

  const handleSaveQuestion = async (data: { tipe: unknown; content: unknown; poin: number }) => {
    setError('');
    
    try {
      if (editingQuestion?.id) {
        // Update
        const res = await fetch(`/api/questions/${editingQuestion.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          const result = await res.json();
          setError(result.error || 'Gagal menyimpan');
          return;
        }
      } else {
        // Create
        const res = await fetch(`/api/quizzes/${quizId}/questions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          const result = await res.json();
          setError(result.error || 'Gagal menyimpan');
          return;
        }
      }
      
      setIsEditing(false);
      setEditingQuestion(null);
      fetchQuiz();
      setSuccess('Soal berhasil disimpan!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Terjadi kesalahan');
    }
  };

  const handleDeleteQuestion = async () => {
    if (!editingQuestion?.id) return;
    
    if (!confirm('Yakin ingin menghapus soal ini?')) return;
    
    try {
      const res = await fetch(`/api/questions/${editingQuestion.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Gagal menghapus');
        return;
      }
      
      setIsEditing(false);
      setEditingQuestion(null);
      fetchQuiz();
      setSuccess('Soal berhasil dihapus!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Terjadi kesalahan');
    }
  };

  const handleImport = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    
    const formData = new FormData(e.currentTarget);
    
    try {
      const res = await fetch(`/api/quizzes/${quizId}/import`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Gagal import');
        return;
      }
      
      setShowImport(false);
      fetchQuiz();
      setSuccess(`Berhasil import ${data.imported} soal!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Terjadi kesalahan');
    }
  };

  const handleDeleteQuiz = async () => {
    if (!confirm('Yakin ingin menghapus kuis ini beserta semua soalnya?')) return;
    
    try {
      const res = await fetch(`/api/quizzes/${quizId}`, { method: 'DELETE' });
      
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Gagal menghapus');
        return;
      }
      
      router.push(`/dashboard/class/${classId}`);
    } catch {
      setError('Terjadi kesalahan');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="spinner" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error || 'Kuis tidak ditemukan'}</p>
        <Link href={`/dashboard/class/${classId}`} className="btn btn-primary mt-4">
          Kembali
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href={`/dashboard/class/${classId}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={20} />
        Kembali ke Kelas
      </Link>

      {/* Messages */}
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

      {/* Quiz Header */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{quiz.judul}</h1>
            {quiz.deskripsi && (
              <p className="text-gray-600 mt-1">{quiz.deskripsi}</p>
            )}
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span>{quiz.durasiMenit} menit</span>
              <span>{questions.length} soal</span>
              <span>
                {quiz.isActive ? (
                  <span className="badge badge-success">Aktif</span>
                ) : (
                  <span className="badge badge-warning">Draft</span>
                )}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleToggleActive}
              className={`btn ${quiz.isActive ? 'btn-warning' : 'btn-success'} flex items-center gap-2`}
            >
              {quiz.isActive ? <Pause size={18} /> : <Play size={18} />}
              {quiz.isActive ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
            <Link
              href={`/dashboard/class/${classId}/quiz/${quizId}/settings`}
              className="btn btn-secondary flex items-center gap-2"
            >
              <Settings size={18} />
              Pengaturan
            </Link>
            <button
              onClick={handleDeleteQuiz}
              className="btn btn-danger flex items-center gap-2"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Question Editor or List */}
      {isEditing ? (
        <QuestionEditor
          question={editingQuestion ? {
            id: editingQuestion.id,
            tipe: editingQuestion.tipe as 'pilihan_ganda' | 'multiple_answer' | 'isian_singkat' | 'isian_matematika' | 'drag_drop' | 'true_false' | 'essay',
            content: editingQuestion.content as {
              soal: string;
              pilihan?: { id: string; teks: string }[];
              jawabanBenar?: string | string[] | boolean;
              items?: { id: string; teks: string }[];
              targets?: { id: string; teks: string }[];
              pasanganBenar?: { itemId: string; targetId: string }[];
            },
            poin: editingQuestion.poin,
          } : undefined}
          onSave={handleSaveQuestion}
          onCancel={() => {
            setIsEditing(false);
            setEditingQuestion(null);
          }}
          onDelete={editingQuestion?.id ? handleDeleteQuestion : undefined}
        />
      ) : (
        <>
          {/* Actions */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setIsEditing(true)}
              className="btn btn-primary flex items-center gap-2"
            >
              <Plus size={18} />
              Tambah Soal
            </button>
            <button
              onClick={() => setShowImport(true)}
              className="btn btn-secondary flex items-center gap-2"
            >
              <Upload size={18} />
              Import dari Excel
            </button>
            <a
              href="/api/template"
              download="template-soal-lms.xlsx"
              className="btn btn-secondary flex items-center gap-2"
            >
              <FileSpreadsheet size={18} />
              Download Template
            </a>
          </div>

          {/* Import Modal */}
          {showImport && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full">
                <h3 className="text-lg font-semibold mb-4">Import Soal dari Excel</h3>
                <form onSubmit={handleImport}>
                  <p className="text-sm text-gray-500 mb-4">
                    Upload file Excel (.xlsx) dengan format yang sesuai template.
                    Gunakan notasi LaTeX ($...$) untuk rumus matematika.
                  </p>
                  <input
                    type="file"
                    name="file"
                    accept=".xlsx,.xls"
                    required
                    className="input mb-4"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowImport(false)}
                      className="btn btn-secondary flex-1"
                    >
                      Batal
                    </button>
                    <button type="submit" className="btn btn-primary flex-1">
                      Import
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Question List */}
          {questions.length === 0 ? (
            <div className="card empty-state py-12">
              <p className="text-lg mb-2">Belum ada soal</p>
              <p className="text-gray-500 mb-4">Mulai tambahkan soal untuk kuis ini</p>
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-primary"
              >
                Tambah Soal Pertama
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="card flex items-start gap-4 cursor-pointer hover:shadow-md transition"
                  onClick={() => {
                    setEditingQuestion(q);
                    setIsEditing(true);
                  }}
                >
                  <div className="flex items-center gap-2">
                    <GripVertical className="text-gray-400" size={20} />
                    <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded flex items-center justify-center font-medium">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="badge badge-info text-xs">
                        {q.tipe.replace('_', ' ')}
                      </span>
                      <span className="text-sm text-gray-500">{q.poin} poin</span>
                    </div>
                    <div className="text-gray-800 dark:text-gray-200 line-clamp-2">
                      <RichMathText text={q.content.soal} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
