import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { questions, quizzes, classes } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';

// POST - Create new question
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'guru') {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const { id: quizId } = await params;

    // Check ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return NextResponse.json({ error: 'Kuis tidak ditemukan' }, { status: 404 });
    }

    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, quiz.classId))
      .limit(1);

    if (!kelas || kelas.guruId !== user.id) {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const body = await request.json();
    const { tipe, content, poin, urutan } = body;

    if (!tipe || !content) {
      return NextResponse.json({ error: 'Tipe dan konten harus diisi' }, { status: 400 });
    }

    const validTypes = ['pilihan_ganda', 'multiple_answer', 'isian_singkat', 'isian_matematika', 'drag_drop', 'true_false', 'essay'];
    if (!validTypes.includes(tipe)) {
      return NextResponse.json({ error: 'Tipe soal tidak valid' }, { status: 400 });
    }

    // Get current question count for ordering
    const existingQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.quizId, quizId));

    const [newQuestion] = await db.insert(questions).values({
      quizId,
      tipe,
      content,
      poin: poin || 10,
      urutan: urutan ?? existingQuestions.length,
    }).returning();

    return NextResponse.json({ success: true, question: newQuestion });
  } catch (error) {
    console.error('Create question error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// PUT - Bulk update questions (for reordering)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'guru') {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const { id: quizId } = await params;

    // Check ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return NextResponse.json({ error: 'Kuis tidak ditemukan' }, { status: 404 });
    }

    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, quiz.classId))
      .limit(1);

    if (!kelas || kelas.guruId !== user.id) {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const body = await request.json();
    const { questionsOrder } = body; // Array of { id, urutan }

    if (!Array.isArray(questionsOrder)) {
      return NextResponse.json({ error: 'Data tidak valid' }, { status: 400 });
    }

    // Update each question's order
    for (const item of questionsOrder) {
      await db
        .update(questions)
        .set({ urutan: item.urutan })
        .where(eq(questions.id, item.id));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update questions order error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
