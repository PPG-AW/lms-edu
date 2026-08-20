import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/db';
import { classes, classMembers, quizzes, quizAttempts, users } from '@/db/schema';
import { eq, count, sql } from 'drizzle-orm';
import { BookOpen, Users, ClipboardList, Plus, ArrowRight } from 'lucide-react';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  if (user.role === 'guru') {
    // Get teacher stats
    const [classCount] = await db
      .select({ count: count() })
      .from(classes)
      .where(eq(classes.guruId, user.id));

    const teacherClasses = await db
      .select()
      .from(classes)
      .where(eq(classes.guruId, user.id));

    let studentCount = 0;
    let quizCount = 0;

    if (teacherClasses.length > 0) {
      const classIds = teacherClasses.map(c => c.id);
      
      const [sCount] = await db
        .select({ count: count() })
        .from(classMembers)
        .where(sql`${classMembers.classId} IN ${classIds}`);
      studentCount = sCount?.count || 0;

      const [qCount] = await db
        .select({ count: count() })
        .from(quizzes)
        .where(sql`${quizzes.classId} IN ${classIds}`);
      quizCount = qCount?.count || 0;
    }

    // Recent classes
    const recentClasses = await db
      .select()
      .from(classes)
      .where(eq(classes.guruId, user.id))
      .orderBy(sql`${classes.createdAt} DESC`)
      .limit(5);

    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Selamat datang, {user.nama}!</h1>
            <p className="text-gray-600 dark:text-gray-400">Dashboard Guru</p>
          </div>
          <Link href="/dashboard/class/new" className="btn btn-primary flex items-center gap-2">
            <Plus size={20} />
            Buat Kelas Baru
          </Link>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            icon={<BookOpen />}
            label="Total Kelas"
            value={classCount?.count || 0}
            color="blue"
          />
          <StatCard
            icon={<Users />}
            label="Total Siswa"
            value={studentCount}
            color="green"
          />
          <StatCard
            icon={<ClipboardList />}
            label="Total Kuis"
            value={quizCount}
            color="purple"
          />
        </div>

        {/* Recent Classes */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Kelas Terbaru</h2>
          {recentClasses.length === 0 ? (
            <div className="empty-state py-8">
              <BookOpen className="mx-auto mb-4 text-gray-400" size={48} />
              <p>Belum ada kelas</p>
              <Link href="/dashboard/class/new" className="btn btn-primary mt-4">
                Buat Kelas Pertama
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentClasses.map((kelas) => (
                <Link
                  key={kelas.id}
                  href={`/dashboard/class/${kelas.id}`}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <div>
                    <h3 className="font-medium">{kelas.nama}</h3>
                    <p className="text-sm text-gray-500">Kode: {kelas.kodeGabung}</p>
                  </div>
                  <ArrowRight className="text-gray-400" size={20} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  } else {
    // Student dashboard
    const joinedClasses = await db
      .select({
        id: classes.id,
        nama: classes.nama,
        guruNama: users.nama,
        joinedAt: classMembers.joinedAt,
      })
      .from(classMembers)
      .innerJoin(classes, eq(classMembers.classId, classes.id))
      .innerJoin(users, eq(classes.guruId, users.id))
      .where(eq(classMembers.siswaId, user.id))
      .orderBy(sql`${classMembers.joinedAt} DESC`);

    // Get recent quiz attempts
    const recentAttempts = await db
      .select({
        quizId: quizAttempts.quizId,
        quizJudul: quizzes.judul,
        nilai: quizAttempts.nilai,
        finishedAt: quizAttempts.finishedAt,
        classNama: classes.nama,
      })
      .from(quizAttempts)
      .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
      .innerJoin(classes, eq(quizzes.classId, classes.id))
      .where(eq(quizAttempts.siswaId, user.id))
      .orderBy(sql`${quizAttempts.finishedAt} DESC`)
      .limit(5);

    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Selamat datang, {user.nama}!</h1>
            <p className="text-gray-600 dark:text-gray-400">Dashboard Siswa</p>
          </div>
          <Link href="/dashboard/join" className="btn btn-primary flex items-center gap-2">
            <Plus size={20} />
            Gabung Kelas
          </Link>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <StatCard
            icon={<BookOpen />}
            label="Kelas Diikuti"
            value={joinedClasses.length}
            color="blue"
          />
          <StatCard
            icon={<ClipboardList />}
            label="Kuis Dikerjakan"
            value={recentAttempts.length}
            color="green"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Joined Classes */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Kelas Saya</h2>
            {joinedClasses.length === 0 ? (
              <div className="empty-state py-8">
                <BookOpen className="mx-auto mb-4 text-gray-400" size={48} />
                <p>Belum gabung kelas manapun</p>
                <Link href="/dashboard/join" className="btn btn-primary mt-4">
                  Gabung Kelas
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {joinedClasses.map((kelas) => (
                  <Link
                    key={kelas.id}
                    href={`/dashboard/class/${kelas.id}`}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    <div>
                      <h3 className="font-medium">{kelas.nama}</h3>
                      <p className="text-sm text-gray-500">Guru: {kelas.guruNama}</p>
                    </div>
                    <ArrowRight className="text-gray-400" size={20} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Quizzes */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Kuis Terakhir</h2>
            {recentAttempts.length === 0 ? (
              <div className="empty-state py-8">
                <ClipboardList className="mx-auto mb-4 text-gray-400" size={48} />
                <p>Belum ada kuis dikerjakan</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAttempts.map((attempt, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div>
                      <h3 className="font-medium">{attempt.quizJudul}</h3>
                      <p className="text-sm text-gray-500">{attempt.classNama}</p>
                    </div>
                    <div className={`font-bold text-lg ${
                      (attempt.nilai ?? 0) >= 70 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {attempt.nilai ?? '-'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
  };

  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-gray-500 text-sm">{label}</p>
      </div>
    </div>
  );
}
