import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/db';
import { quizAttempts, quizzes, classes } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Trophy, Clock, BookOpen } from 'lucide-react';

export default async function MyGradesPage() {
  const user = await getCurrentUser();
  
  if (!user || user.role !== 'siswa') {
    redirect('/login');
  }

  // Get all quiz attempts
  const attempts = await db
    .select({
      id: quizAttempts.id,
      quizId: quizAttempts.quizId,
      quizJudul: quizzes.judul,
      nilai: quizAttempts.nilai,
      totalPoin: quizAttempts.totalPoin,
      startedAt: quizAttempts.startedAt,
      finishedAt: quizAttempts.finishedAt,
      isSubmitted: quizAttempts.isSubmitted,
      classId: classes.id,
      classNama: classes.nama,
      tampilkanNilai: quizzes.tampilkanNilai,
    })
    .from(quizAttempts)
    .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
    .innerJoin(classes, eq(quizzes.classId, classes.id))
    .where(eq(quizAttempts.siswaId, user.id))
    .orderBy(desc(quizAttempts.finishedAt));

  // Calculate stats
  const completedAttempts = attempts.filter(a => a.isSubmitted && a.tampilkanNilai);
  const avgScore = completedAttempts.length > 0
    ? Math.round(completedAttempts.reduce((sum, a) => sum + (a.nilai || 0), 0) / completedAttempts.length)
    : 0;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Nilai Saya</h1>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold">{attempts.length}</p>
            <p className="text-gray-500 text-sm">Kuis Dikerjakan</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center text-green-600">
            <Trophy size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold">{avgScore}</p>
            <p className="text-gray-500 text-sm">Rata-rata Nilai</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center text-purple-600">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold">{completedAttempts.filter(a => (a.nilai ?? 0) >= 70).length}</p>
            <p className="text-gray-500 text-sm">Lulus (≥70)</p>
          </div>
        </div>
      </div>

      {/* Grades Table */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Riwayat Kuis</h2>
        
        {attempts.length === 0 ? (
          <div className="empty-state py-8">
            <BookOpen className="mx-auto mb-4 text-gray-400" size={48} />
            <p>Belum ada kuis yang dikerjakan</p>
            <Link href="/dashboard" className="btn btn-primary mt-4">
              Lihat Kelas Saya
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4">Kuis</th>
                  <th className="text-left py-3 px-4">Kelas</th>
                  <th className="text-center py-3 px-4">Nilai</th>
                  <th className="text-center py-3 px-4">Status</th>
                  <th className="text-center py-3 px-4">Tanggal</th>
                  <th className="text-center py-3 px-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 px-4 font-medium">{attempt.quizJudul}</td>
                    <td className="py-3 px-4 text-gray-500">{attempt.classNama}</td>
                    <td className="py-3 px-4 text-center">
                      {attempt.isSubmitted ? (
                        attempt.tampilkanNilai ? (
                          <span className={`font-bold text-lg ${
                            (attempt.nilai ?? 0) >= 70 ? 'text-green-500' : 'text-red-500'
                          }`}>
                            {attempt.nilai}
                          </span>
                        ) : (
                          <span className="text-gray-400">Tersembunyi</span>
                        )
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {attempt.isSubmitted ? (
                        (attempt.nilai ?? 0) >= 70 ? (
                          <span className="badge badge-success">Lulus</span>
                        ) : (
                          <span className="badge badge-danger">Tidak Lulus</span>
                        )
                      ) : (
                        <span className="badge badge-warning">Belum Selesai</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center text-sm text-gray-500">
                      {attempt.finishedAt 
                        ? new Date(attempt.finishedAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '-'
                      }
                    </td>
                    <td className="py-3 px-4 text-center">
                      {attempt.isSubmitted && attempt.tampilkanNilai ? (
                        <Link
                          href={`/dashboard/quiz/${attempt.quizId}/result`}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Lihat Detail
                        </Link>
                      ) : attempt.isSubmitted ? (
                        <span className="text-gray-400 text-sm">-</span>
                      ) : (
                        <Link
                          href={`/dashboard/quiz/${attempt.quizId}/take`}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Lanjutkan
                        </Link>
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
