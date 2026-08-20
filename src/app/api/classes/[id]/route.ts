import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { classes, classMembers, materials, quizzes, users } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

// GET - Get class detail
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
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
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 });
    }

    // Check access
    if (user.role === 'guru' && kelas.guruId !== user.id) {
      return NextResponse.json({ error: 'Tidak punya akses ke kelas ini' }, { status: 403 });
    }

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
        return NextResponse.json({ error: 'Tidak punya akses ke kelas ini' }, { status: 403 });
      }
    }

    // Get materials
    const materiList = await db
      .select()
      .from(materials)
      .where(eq(materials.classId, id))
      .orderBy(materials.urutan);

    // Get quizzes
    const quizList = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.classId, id))
      .orderBy(quizzes.createdAt);

    // Get members count
    const members = await db
      .select({
        id: users.id,
        nama: users.nama,
        email: users.email,
        joinedAt: classMembers.joinedAt,
      })
      .from(classMembers)
      .innerJoin(users, eq(classMembers.siswaId, users.id))
      .where(eq(classMembers.classId, id));

    return NextResponse.json({
      class: kelas,
      materials: materiList,
      quizzes: quizList,
      members,
      isOwner: user.role === 'guru' && kelas.guruId === user.id,
    });
  } catch (error) {
    console.error('Get class detail error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// DELETE - Delete class (guru only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'guru') {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const { id } = await params;

    // Check ownership
    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, id))
      .limit(1);

    if (!kelas || kelas.guruId !== user.id) {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    // Delete in order (due to foreign keys)
    await db.delete(classMembers).where(eq(classMembers.classId, id));
    await db.delete(materials).where(eq(materials.classId, id));
    // Note: Should also delete quizzes, questions, attempts, answers
    await db.delete(quizzes).where(eq(quizzes.classId, id));
    await db.delete(classes).where(eq(classes.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete class error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
