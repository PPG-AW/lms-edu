import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/db';
import { quizzes, quizAttempts, classes, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ArrowLeft, Download, Users, Trophy, Clock, CheckCircle, XCircle } from 'lucide-react';

export default async function QuizResultsPage({ 
  params 
}: { 
  params: Promise<{ id: string; quizId: string }> 
}) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== 'guru') {
    redirect('/login');
  }

  const { id: classId, quizId } = await params;

  // Get quiz
  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.id, quizId))
    .limit(1);

  if (!quiz) {
    notFound();
  }

  // Verify ownership
  const [kelas] = await db
    .select()
    .from(classes)
    .where(eq(classes.id, quiz.classId))
    .limit(1);

  if (!kelas || kelas.guruId !== user.id) {
    redirect('/dashboard');
  }

  // Get all attempts with student info
  const attempts = await db
    .select({
      id: quizAttempts.id,
      nilai: quizAttempts.nilai,
      totalPoin: quizAttempts.totalPoin,
      startedAt: quizAttempts.startedAt,
      finishedAt: quizAttempts.finishedAt,
      isSubmitted: quizAttempts.isSubmitted,
      siswaId: users.id,
      siswaNama: users.nama,
      siswaEmail: users.email,
    })
    .from(quizAttempts)
    .innerJoin(users, eq(quizAttempts.siswaId, users.id))
    .where(eq(quizAttempts.quizId, quizId))
    .orderBy(users.nama);

  // Calculate stats
  const submittedAttempts = attempts.filter(a => a.isSubmitted);
  const avgScore = submittedAttempts.length > 0
    ? Math.round(submittedAttempts.reduce((sum, a) => sum + (a.nilai || 0), 0) / submittedAttempts.length)
    : 0;
  const highestScore = Math.max(...submittedAttempts.map(a => a.nilai || 0), 0);
  const lowestScore = submittedAttempts.length > 0
    ? Math.min(...submittedAttempts.map(a => a.nilai || 0))
    : 0;

  return (
    <div>
      <Link href={`/dashboard/class/${classId}/quiz/${quizId}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={20} />
        Kembali ke Editor Kuis
      </Link>

      {/* Quiz Header */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{quiz.judul}</h1>
            <p className="text-gray-500">Hasil Kuis</p>
          </div>
          <a
            href={`/api/quizzes/${quizId}/export`}
            download
            className="btn btn-primary flex items-center gap-2"
          >
            <Download size={18} />
            Export Excel
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-4 gap-4 mb-6">
        <div className="card text-center">
          <Users className="mx-auto mb-2 text-blue-500" size={24} />
          <div className="text-2xl font-bold">{submittedAttempts.length}</div>
          <div className="text-sm text-gray-500">Mengumpulkan</div>
        </div>
        <div className="card text-center">
          <Trophy className="mx-auto mb-2 text-yellow-500" size={24} />
          <div className="text-2xl font-bold">{avgScore}</div>
          <div className="text-sm text-gray-500">Rata-rata</div>
        </div>
        <div className="card text-center">
          <CheckCircle className="mx-auto mb-2 text-green-500" size={24} />
          <div className="text-2xl font-bold">{highestScore}</div>
          <div className="text-sm text-gray-500">Tertinggi</div>
        </div>
        <div className="card text-center">
          <XCircle className="mx-auto mb-2 text-red-500" size={24} />
          <div className="text-2xl font-bold">{lowestScore}</div>
          <div className="text-sm text-gray-500">Terendah</div>
        </div>
      </div>

      {/* Results Table */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Daftar Nilai</h2>
        
        {attempts.length === 0 ? (
          <div className="empty-state py-8">
            <Users className="mx-auto mb-4 text-gray-400" size={48} />
            <p>Belum ada siswa yang mengerjakan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4">No</th>
                  <th className="text-left py-3 px-4">Nama</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-center py-3 px-4">Nilai</th>
                  <th className="text-center py-3 px-4">Status</th>
                  <th className="text-center py-3 px-4">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt, idx) => (
                  <tr key={attempt.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 px-4">{idx + 1}</td>
                    <td className="py-3 px-4 font-medium">{attempt.siswaNama}</td>
                    <td className="py-3 px-4 text-gray-500">{attempt.siswaEmail}</td>
                    <td className="py-3 px-4 text-center">
                      {attempt.isSubmitted ? (
                        <span className={`font-bold ${
                          (attempt.nilai ?? 0) >= 70 ? 'text-green-500' : 'text-red-500'
                        }`}>
                          {attempt.nilai}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {attempt.isSubmitted ? (
                        <span className="badge badge-success">Selesai</span>
                      ) : (
                        <span className="badge badge-warning">Mengerjakan</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center text-sm text-gray-500">
                      {attempt.finishedAt ? (
                        <div className="flex items-center justify-center gap-1">
                          <Clock size={14} />
                          {formatDuration(attempt.startedAt, attempt.finishedAt)}
                        </div>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function formatDuration(start: Date | null, end: Date | null): string {
  if (!start || !end) return '-';
  const diff = new Date(end).getTime() - new Date(start).getTime();
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${mins}m ${secs}s`;
}
