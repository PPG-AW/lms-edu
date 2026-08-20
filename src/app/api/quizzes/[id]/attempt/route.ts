import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { quizzes, questions, quizAttempts, answers, classes, classMembers } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

// POST - Start or continue quiz attempt
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'siswa') {
      return NextResponse.json({ error: 'Hanya siswa yang bisa mengerjakan kuis' }, { status: 403 });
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

    // Check if quiz is active
    if (!quiz.isActive) {
      return NextResponse.json({ error: 'Kuis belum aktif' }, { status: 400 });
    }

    // Check time constraints
    const now = new Date();
    if (quiz.tanggalMulai && now < quiz.tanggalMulai) {
      return NextResponse.json({ error: 'Kuis belum dibuka' }, { status: 400 });
    }
    if (quiz.tanggalSelesai && now > quiz.tanggalSelesai) {
      return NextResponse.json({ error: 'Kuis sudah ditutup' }, { status: 400 });
    }

    // Check class membership
    const [member] = await db
      .select()
      .from(classMembers)
      .where(
        and(
          eq(classMembers.classId, quiz.classId),
          eq(classMembers.siswaId, user.id)
        )
      )
      .limit(1);

    if (!member) {
      return NextResponse.json({ error: 'Kamu tidak terdaftar di kelas ini' }, { status: 403 });
    }

    // Check for existing attempt
    const [existingAttempt] = await db
      .select()
      .from(quizAttempts)
      .where(
        and(
          eq(quizAttempts.quizId, quizId),
          eq(quizAttempts.siswaId, user.id)
        )
      )
      .limit(1);

    if (existingAttempt) {
      if (existingAttempt.isSubmitted) {
        return NextResponse.json({ error: 'Kamu sudah mengumpulkan kuis ini' }, { status: 400 });
      }
      // Return existing attempt
      return NextResponse.json({ attempt: existingAttempt, isNew: false });
    }

    // Create new attempt
    const [newAttempt] = await db.insert(quizAttempts).values({
      quizId,
      siswaId: user.id,
    }).returning();

    return NextResponse.json({ attempt: newAttempt, isNew: true });
  } catch (error) {
    console.error('Start attempt error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// PUT - Submit quiz attempt
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'siswa') {
      return NextResponse.json({ error: 'Hanya siswa yang bisa mengerjakan kuis' }, { status: 403 });
    }

    const { id: quizId } = await params;
    const body = await request.json();
    const { attemptId, jawaban } = body; // jawaban: [{ questionId, jawaban }]

    // Get attempt
    const [attempt] = await db
      .select()
      .from(quizAttempts)
      .where(
        and(
          eq(quizAttempts.id, attemptId),
          eq(quizAttempts.siswaId, user.id)
        )
      )
      .limit(1);

    if (!attempt) {
      return NextResponse.json({ error: 'Attempt tidak ditemukan' }, { status: 404 });
    }

    if (attempt.isSubmitted) {
      return NextResponse.json({ error: 'Kuis sudah dikumpulkan' }, { status: 400 });
    }

    // Get all questions
    const questionList = await db
      .select()
      .from(questions)
      .where(eq(questions.quizId, quizId));

    let totalPoin = 0;
    let nilaiDiperoleh = 0;

    // Process each answer
    for (const q of questionList) {
      totalPoin += q.poin || 10;
      const jawabanSiswa = jawaban.find((j: { questionId: string }) => j.questionId === q.id);
      
      if (jawabanSiswa) {
        const { isCorrect, poinDiperoleh } = evaluateAnswer(q, jawabanSiswa.jawaban);
        nilaiDiperoleh += poinDiperoleh;

        // Save answer
        await db.insert(answers).values({
          attemptId,
          questionId: q.id,
          jawaban: jawabanSiswa.jawaban,
          isCorrect,
          poinDiperoleh,
        });
      } else {
        // No answer provided
        await db.insert(answers).values({
          attemptId,
          questionId: q.id,
          jawaban: null,
          isCorrect: false,
          poinDiperoleh: 0,
        });
      }
    }

    // Calculate final score (0-100)
    const nilaiAkhir = totalPoin > 0 ? Math.round((nilaiDiperoleh / totalPoin) * 100) : 0;

    // Update attempt
    const [updatedAttempt] = await db
      .update(quizAttempts)
      .set({
        nilai: nilaiAkhir,
        totalPoin,
        finishedAt: new Date(),
        isSubmitted: true,
      })
      .where(eq(quizAttempts.id, attemptId))
      .returning();

    return NextResponse.json({ success: true, attempt: updatedAttempt });
  } catch (error) {
    console.error('Submit attempt error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

function evaluateAnswer(question: typeof questions.$inferSelect, jawabanSiswa: unknown): { isCorrect: boolean; poinDiperoleh: number } {
  const content = question.content as Record<string, unknown>;
  const poin = question.poin || 10;

  switch (question.tipe) {
    case 'pilihan_ganda': {
      const isCorrect = jawabanSiswa === content.jawabanBenar;
      return { isCorrect, poinDiperoleh: isCorrect ? poin : 0 };
    }

    case 'multiple_answer': {
      const jawabanBenar = content.jawabanBenar as string[];
      const jawaban = jawabanSiswa as string[];
      if (!Array.isArray(jawaban)) return { isCorrect: false, poinDiperoleh: 0 };
      
      const isCorrect = 
        jawaban.length === jawabanBenar.length &&
        jawaban.every(j => jawabanBenar.includes(j));
      return { isCorrect, poinDiperoleh: isCorrect ? poin : 0 };
    }

    case 'true_false': {
      const isCorrect = jawabanSiswa === content.jawabanBenar;
      return { isCorrect, poinDiperoleh: isCorrect ? poin : 0 };
    }

    case 'isian_singkat': {
      const jawabanBenar = content.jawabanBenar as string[];
      const caseSensitive = content.caseSensitive as boolean;
      const jawaban = String(jawabanSiswa).trim();
      
      const isCorrect = jawabanBenar.some(j => 
        caseSensitive 
          ? j.trim() === jawaban 
          : j.trim().toLowerCase() === jawaban.toLowerCase()
      );
      return { isCorrect, poinDiperoleh: isCorrect ? poin : 0 };
    }

    case 'isian_matematika': {
      // Compare LaTeX expressions (simplified - exact match)
      const jawabanBenar = String(content.jawabanBenar).trim();
      const jawaban = String(jawabanSiswa).trim();
      const isCorrect = jawabanBenar === jawaban;
      return { isCorrect, poinDiperoleh: isCorrect ? poin : 0 };
    }

    case 'drag_drop': {
      const pasanganBenar = content.pasanganBenar as { itemId: string; targetId: string }[];
      const jawaban = jawabanSiswa as { itemId: string; targetId: string }[];
      if (!Array.isArray(jawaban)) return { isCorrect: false, poinDiperoleh: 0 };
      
      const isCorrect = pasanganBenar.every(pb => 
        jawaban.some(j => j.itemId === pb.itemId && j.targetId === pb.targetId)
      ) && jawaban.length === pasanganBenar.length;
      return { isCorrect, poinDiperoleh: isCorrect ? poin : 0 };
    }

    case 'essay': {
      // Essay needs manual grading
      return { isCorrect: false, poinDiperoleh: 0 };
    }

    default:
      return { isCorrect: false, poinDiperoleh: 0 };
  }
}
