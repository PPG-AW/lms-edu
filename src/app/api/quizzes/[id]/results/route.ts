import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { quizzes, quizAttempts, answers, questions, classes, users } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

// GET - Get quiz results (for guru: all students, for siswa: own result)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const { id: quizId } = await params;

    // Get quiz
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return NextResponse.json({ error: 'Kuis tidak ditemukan' }, { status: 404 });
    }

    // Get class
    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, quiz.classId))
      .limit(1);

    if (!kelas) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 });
    }

    const isOwner = user.role === 'guru' && kelas.guruId === user.id;

    if (user.role === 'guru') {
      if (!isOwner) {
        return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
      }

      // Get all attempts with student info
      const attemptsList = await db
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
        .orderBy(quizAttempts.finishedAt);

      return NextResponse.json({ quiz, attempts: attemptsList });
    } else {
      // Siswa: get own attempt
      const [attempt] = await db
        .select()
        .from(quizAttempts)
        .where(
          and(
            eq(quizAttempts.quizId, quizId),
            eq(quizAttempts.siswaId, user.id)
          )
        )
        .limit(1);

      if (!attempt || !attempt.isSubmitted) {
        return NextResponse.json({ error: 'Belum ada hasil' }, { status: 404 });
      }

      if (!quiz.tampilkanNilai) {
        return NextResponse.json({ 
          quiz, 
          attempt: { ...attempt, nilai: null }, 
          message: 'Nilai belum ditampilkan oleh guru' 
        });
      }

      // Get answers with questions
      const answersList = await db
        .select({
          id: answers.id,
          questionId: answers.questionId,
          jawaban: answers.jawaban,
          isCorrect: answers.isCorrect,
          poinDiperoleh: answers.poinDiperoleh,
          questionTipe: questions.tipe,
          questionContent: questions.content,
          questionPoin: questions.poin,
        })
        .from(answers)
        .innerJoin(questions, eq(answers.questionId, questions.id))
        .where(eq(answers.attemptId, attempt.id));

      return NextResponse.json({ quiz, attempt, answers: answersList });
    }
  } catch (error) {
    console.error('Get results error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// PUT - Grade essay questions (guru only)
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
    const body = await request.json();
    const { attemptId, grades } = body; // grades: [{ answerId, poin, isCorrect }]

    // Get quiz and verify ownership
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

    // Update grades
    for (const grade of grades) {
      await db
        .update(answers)
        .set({
          poinDiperoleh: grade.poin,
          isCorrect: grade.isCorrect,
        })
        .where(eq(answers.id, grade.answerId));
    }

    // Recalculate total score
    const answersList = await db
      .select()
      .from(answers)
      .where(eq(answers.attemptId, attemptId));

    const totalPoinDiperoleh = answersList.reduce((sum, a) => sum + (a.poinDiperoleh || 0), 0);

    const [attempt] = await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.id, attemptId))
      .limit(1);

    const nilaiAkhir = attempt?.totalPoin 
      ? Math.round((totalPoinDiperoleh / attempt.totalPoin) * 100) 
      : 0;

    await db
      .update(quizAttempts)
      .set({ nilai: nilaiAkhir })
      .where(eq(quizAttempts.id, attemptId));

    return NextResponse.json({ success: true, nilai: nilaiAkhir });
  } catch (error) {
    console.error('Grade error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
