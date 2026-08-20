import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/db';
import { classes, classMembers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import Sidebar from '@/components/Sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  // Get user's classes
  let userClasses: { id: string; nama: string }[] = [];
  
  if (user.role === 'guru') {
    userClasses = await db
      .select({ id: classes.id, nama: classes.nama })
      .from(classes)
      .where(eq(classes.guruId, user.id))
      .orderBy(classes.createdAt);
  } else {
    userClasses = await db
      .select({ id: classes.id, nama: classes.nama })
      .from(classMembers)
      .innerJoin(classes, eq(classMembers.classId, classes.id))
      .where(eq(classMembers.siswaId, user.id))
      .orderBy(classMembers.joinedAt);
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar user={user} classes={userClasses} />
      <main className="main-content p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
