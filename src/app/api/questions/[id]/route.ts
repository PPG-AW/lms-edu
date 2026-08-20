import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { questions, quizzes, classes, answers } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';

// PUT - Update question
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'guru') {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const { id } = await params;

    // Get question
    const [question] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, id))
      .limit(1);

    if (!question) {
      return NextResponse.json({ error: 'Soal tidak ditemukan' }, { status: 404 });
    }

    // Check ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, question.quizId))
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

    const [updated] = await db
      .update(questions)
      .set({
        tipe: tipe !== undefined ? tipe : question.tipe,
        content: content !== undefined ? content : question.content,
        poin: poin !== undefined ? poin : question.poin,
        urutan: urutan !== undefined ? urutan : question.urutan,
      })
      .where(eq(questions.id, id))
      .returning();

    return NextResponse.json({ success: true, question: updated });
  } catch (error) {
    console.error('Update question error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// DELETE - Delete question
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

    // Get question
    const [question] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, id))
      .limit(1);

    if (!question) {
      return NextResponse.json({ error: 'Soal tidak ditemukan' }, { status: 404 });
    }

    // Check ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, question.quizId))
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

    // Delete related answers
    await db.delete(answers).where(eq(answers.questionId, id));
    await db.delete(questions).where(eq(questions.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete question error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
