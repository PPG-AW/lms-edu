import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/db';
import { classes, classMembers, materials, quizzes, users, quizAttempts } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { 
  ArrowLeft, Copy, BookOpen, ClipboardList, Users, Plus, 
  Play, CheckCircle, Clock, Settings
} from 'lucide-react';
import MaterialList from '@/components/MaterialList';

export default async function ClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  const { id } = await params;

  // Get class
  const [kelas] = await db
    .select({
      id: classes.id,
      nama: classes.nama,
      deskripsi: classes.deskripsi,
      kodeGabung: classes.kodeGabung,
      guruId: classes.guruId,
      guruNama: users.nama,
      createdAt: classes.createdAt,
    })
    .from(classes)
    .innerJoin(users, eq(classes.guruId, users.id))
    .where(eq(classes.id, id))
    .limit(1);

  if (!kelas) {
    notFound();
  }

  // Check access
  const isOwner = user.role === 'guru' && kelas.guruId === user.id;

  if (user.role === 'siswa') {
    const [member] = await db
      .select()
      .from(classMembers)
      .where(
        and(
          eq(classMembers.classId, id),
          eq(classMembers.siswaId, user.id)
        )
      )
      .limit(1);
    
    if (!member) {
      redirect('/dashboard');
    }
  } else if (!isOwner) {
    redirect('/dashboard');
  }

  // Get materials
  const materiList = await db
    .select()
    .from(materials)
    .where(eq(materials.classId, id))
    .orderBy(materials.urutan);

  // Get quizzes with attempt status for students
  const quizList = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.classId, id))
    .orderBy(quizzes.createdAt);

  // For students, get their attempts
  let attemptMap: Record<string, { nilai: number | null; isSubmitted: boolean | null }> = {};
  if (user.role === 'siswa') {
    const attempts = await db
      .select({
        quizId: quizAttempts.quizId,
        nilai: quizAttempts.nilai,
        isSubmitted: quizAttempts.isSubmitted,
      })
      .from(quizAttempts)
      .where(eq(quizAttempts.siswaId, user.id));
    
    attemptMap = attempts.reduce((acc, a) => {
      acc[a.quizId] = { nilai: a.nilai, isSubmitted: a.isSubmitted };
      return acc;
    }, {} as Record<string, { nilai: number | null; isSubmitted: boolean | null }>);
  }

  // Get members count
  const membersList = await db
    .select({
      id: users.id,
      nama: users.nama,
      email: users.email,
    })
    .from(classMembers)
    .innerJoin(users, eq(classMembers.siswaId, users.id))
    .where(eq(classMembers.classId, id));

  return (
    <div>
      <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={20} />
        Kembali ke Dashboard
      </Link>

      {/* Class Header */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{kelas.nama}</h1>
            {kelas.deskripsi && (
              <p className="text-gray-600 dark:text-gray-400 mt-1">{kelas.deskripsi}</p>
            )}
            <p className="text-sm text-gray-500 mt-2">
              Guru: {kelas.guruNama}
            </p>
          </div>
          
          {isOwner && (
            <div className="flex flex-col items-start md:items-end gap-2">
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg">
                <span className="text-sm text-gray-500">Kode Kelas:</span>
                <span className="font-mono font-bold text-lg">{kelas.kodeGabung}</span>
                <button 
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                  title="Salin kode"
                >
                  <Copy size={16} />
                </button>
              </div>
              <Link href={`/dashboard/class/${id}/settings`} className="text-sm text-blue-600 flex items-center gap-1">
                <Settings size={14} />
                Pengaturan Kelas
              </Link>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-6 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <Users size={18} />
            <span>{membersList.length} siswa</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <BookOpen size={18} />
            <span>{materiList.length} materi</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <ClipboardList size={18} />
            <span>{quizList.length} kuis</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Materials Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen size={20} />
              Materi
            </h2>
            {isOwner && (
              <Link href={`/dashboard/class/${id}/material/new`} className="btn btn-primary btn-sm flex items-center gap-1">
                <Plus size={16} />
                Tambah Materi
              </Link>
            )}
          </div>

<MaterialList 
            materials={materiList} 
            classId={id} 
            isOwner={isOwner} 
          />
        </div>

        {/* Quizzes Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ClipboardList size={20} />
              Kuis
            </h2>
            {isOwner && (
              <Link href={`/dashboard/class/${id}/quiz/new`} className="btn btn-primary btn-sm flex items-center gap-1">
                <Plus size={16} />
                Buat Kuis
              </Link>
            )}
          </div>

          {quizList.length === 0 ? (
            <div className="empty-state py-8">
              <ClipboardList className="mx-auto mb-4 text-gray-400" size={48} />
              <p>Belum ada kuis</p>
            </div>
          ) : (
            <div className="space-y-3">
              {quizList.map((quiz) => {
                const attempt = attemptMap[quiz.id];
                const canTake = quiz.isActive && !attempt?.isSubmitted;
                
                return (
                  <div
                    key={quiz.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{quiz.judul}</h3>
                        {quiz.isActive ? (
                          <span className="badge badge-success">Aktif</span>
                        ) : (
                          <span className="badge badge-warning">Draft</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {quiz.durasiMenit} menit • {quiz.deskripsi || 'Tidak ada deskripsi'}
                      </p>
                    </div>

                    {isOwner ? (
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/class/${id}/quiz/${quiz.id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/dashboard/class/${id}/quiz/${quiz.id}/results`}
                          className="text-blue-600 text-sm hover:underline"
                        >
                          Hasil
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {attempt?.isSubmitted ? (
                          <div className="flex items-center gap-2">
                            <CheckCircle className="text-green-500" size={18} />
                            <span className="font-medium">
                              Nilai: {attempt.nilai ?? '-'}
                            </span>
                          </div>
                        ) : canTake ? (
                          <Link
                            href={`/dashboard/quiz/${quiz.id}/take`}
                            className="btn btn-primary btn-sm flex items-center gap-1"
                          >
                            <Play size={16} />
                            Kerjakan
                          </Link>
                        ) : (
                          <span className="flex items-center gap-1 text-gray-500">
                            <Clock size={16} />
                            Belum dibuka
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Members Section (for teachers) */}
        {isOwner && (
          <div className="card lg:col-span-2">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Users size={20} />
              Daftar Siswa ({membersList.length})
            </h2>

            {membersList.length === 0 ? (
              <div className="empty-state py-8">
                <Users className="mx-auto mb-4 text-gray-400" size={48} />
                <p>Belum ada siswa bergabung</p>
                <p className="text-sm text-gray-500 mt-2">
                  Bagikan kode kelas <strong>{kelas.kodeGabung}</strong> kepada siswa
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                {membersList.map((siswa) => (
                  <div
                    key={siswa.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <span className="font-medium">{siswa.nama.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="font-medium">{siswa.nama}</p>
                      <p className="text-sm text-gray-500">{siswa.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
