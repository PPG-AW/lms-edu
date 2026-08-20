'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Clock, AlertCircle, CheckCircle, ArrowLeft, ArrowRight, Send } from 'lucide-react';
import QuestionRenderer from '@/components/QuestionRenderer';

interface Question {
  id: string;
  tipe: 'pilihan_ganda' | 'multiple_answer' | 'isian_singkat' | 'isian_matematika' | 'drag_drop' | 'true_false' | 'essay';
  content: {
    soal: string;
    pilihan?: { id: string; teks: string }[];
    items?: { id: string; teks: string }[];
    targets?: { id: string; teks: string }[];
  };
  poin: number | null;
  urutan: number | null;
}

interface Quiz {
  id: string;
  judul: string;
  deskripsi: string | null;
  durasiMenit: number | null;
  classId: string;
}

export default function TakeQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: quizId } = use(params);
  const router = useRouter();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [started, setStarted] = useState(false);

  // Load quiz data
  useEffect(() => {
    const loadQuiz = async () => {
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
    };
    
    loadQuiz();
  }, [quizId]);

  // Start attempt
  const startAttempt = async () => {
    try {
      const res = await fetch(`/api/quizzes/${quizId}/attempt`, {
        method: 'POST',
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Gagal memulai kuis');
        return;
      }
      
      setAttemptId(data.attempt.id);
      setStarted(true);
      
      // Set timer
      if (quiz?.durasiMenit) {
        const startTime = new Date(data.attempt.startedAt).getTime();
        const endTime = startTime + (quiz.durasiMenit * 60 * 1000);
        const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        setTimeLeft(remaining);
      }
    } catch {
      setError('Terjadi kesalahan');
    }
  };

  // Timer countdown
  useEffect(() => {
    if (!started || timeLeft === null || timeLeft <= 0) return;
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          // Auto submit when time's up
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [started, timeLeft]);

  const handleAnswerChange = useCallback((questionId: string, answer: unknown) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }, []);

  const handleSubmit = async () => {
    if (!attemptId) return;
    if (!confirm('Yakin ingin mengumpulkan jawaban? Kamu tidak bisa mengubahnya lagi.')) return;
    
    setSubmitting(true);
    
    try {
      const jawabanArray = Object.entries(answers).map(([questionId, jawaban]) => ({
        questionId,
        jawaban,
      }));
      
      const res = await fetch(`/api/quizzes/${quizId}/attempt`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptId,
          jawaban: jawabanArray,
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Gagal mengumpulkan');
        return;
      }
      
      // Redirect to result page
      router.push(`/dashboard/quiz/${quizId}/result`);
    } catch {
      setError('Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="spinner" />
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
        <p className="text-red-500 mb-4">{error}</p>
        <Link href="/dashboard" className="btn btn-primary">
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  if (!quiz) return null;

  // Start screen
  if (!started) {
    return (
      <div className="max-w-xl mx-auto">
        <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft size={20} />
          Kembali
        </Link>

        <div className="card text-center">
          <h1 className="text-2xl font-bold mb-4">{quiz.judul}</h1>
          
          {quiz.deskripsi && (
            <p className="text-gray-600 mb-6">{quiz.deskripsi}</p>
          )}
          
          <div className="flex justify-center gap-6 mb-6 text-gray-500">
            <div className="flex items-center gap-2">
              <Clock size={20} />
              <span>{quiz.durasiMenit} menit</span>
            </div>
            <div>
              <span>{questions.length} soal</span>
            </div>
          </div>
          
          <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">⚠️ Perhatian</h3>
            <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
              <li>• Waktu akan mulai setelah kamu menekan tombol &quot;Mulai&quot;</li>
              <li>• Jawaban akan otomatis dikumpulkan saat waktu habis</li>
              <li>• Pastikan koneksi internet stabil</li>
            </ul>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}
          
          <button
            onClick={startAttempt}
            className="btn btn-primary text-lg px-8 py-3"
          >
            Mulai Kuis
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header with timer */}
      <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 py-3 px-4 mb-6 -mx-4 md:-mx-8 z-10">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <h1 className="font-semibold truncate">{quiz.judul}</h1>
          
          {timeLeft !== null && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
              timeLeft < 60 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
            }`}>
              <Clock size={18} />
              <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Question navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        {questions.map((q, idx) => {
          const hasAnswer = answers[q.id] !== undefined && answers[q.id] !== '' && 
            (Array.isArray(answers[q.id]) ? (answers[q.id] as unknown[]).length > 0 : true);
          
          return (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(idx)}
              className={`w-10 h-10 rounded-lg font-medium transition ${
                idx === currentIndex
                  ? 'bg-blue-500 text-white'
                  : hasAnswer
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 rounded-lg text-red-600 flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Current question */}
      {currentQuestion && (
        <QuestionRenderer
          question={currentQuestion}
          answer={answers[currentQuestion.id]}
          onAnswerChange={handleAnswerChange}
        />
      )}

      {/* Navigation buttons */}
      <div className="flex items-center justify-between mt-6">
        <button
          onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
          disabled={currentIndex === 0}
          className="btn btn-secondary flex items-center gap-2"
        >
          <ArrowLeft size={18} />
          Sebelumnya
        </button>
        
        <span className="text-gray-500">
          {currentIndex + 1} / {questions.length}
        </span>

        {currentIndex === questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn btn-success flex items-center gap-2"
          >
            {submitting ? (
              <>
                <span className="spinner" />
                Mengirim...
              </>
            ) : (
              <>
                <Send size={18} />
                Kumpulkan
              </>
            )}
          </button>
        ) : (
          <button
            onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
            className="btn btn-primary flex items-center gap-2"
          >
            Selanjutnya
            <ArrowRight size={18} />
          </button>
        )}
      </div>

      {/* Submit summary */}
      <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-gray-500">Soal terjawab: </span>
            <span className="font-medium">
              {Object.keys(answers).filter(k => {
                const val = answers[k];
                return val !== undefined && val !== '' && 
                  (Array.isArray(val) ? val.length > 0 : true);
              }).length}
            </span>
            <span className="text-gray-500"> / {questions.length}</span>
          </div>
          
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn btn-success flex items-center gap-2"
          >
            <CheckCircle size={18} />
            Kumpulkan Semua
          </button>
        </div>
      </div>
    </div>
  );
}
