import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { quizzes, classes } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';

// POST - Create new quiz
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'guru') {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const { id: classId } = await params;

    // Check ownership
    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, classId))
      .limit(1);

    if (!kelas || kelas.guruId !== user.id) {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const body = await request.json();
    const { judul, deskripsi, durasiMenit, acakSoal, tampilkanNilai, tanggalMulai, tanggalSelesai } = body;

    if (!judul) {
      return NextResponse.json({ error: 'Judul harus diisi' }, { status: 400 });
    }

    const [newQuiz] = await db.insert(quizzes).values({
      classId,
      judul,
      deskripsi,
      durasiMenit: durasiMenit || 60,
      acakSoal: acakSoal || false,
      tampilkanNilai: tampilkanNilai !== false,
      tanggalMulai: tanggalMulai ? new Date(tanggalMulai) : null,
      tanggalSelesai: tanggalSelesai ? new Date(tanggalSelesai) : null,
      isActive: false,
    }).returning();

    return NextResponse.json({ success: true, quiz: newQuiz });
  } catch (error) {
    console.error('Create quiz error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
