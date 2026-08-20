import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { quizzes, questions, classes, classMembers, quizAttempts, answers } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

// GET - Get quiz detail with questions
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

    // Get quiz
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, id))
      .limit(1);

    if (!quiz) {
      return NextResponse.json({ error: 'Kuis tidak ditemukan' }, { status: 404 });
    }

    // Get class to check access
    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, quiz.classId))
      .limit(1);

    if (!kelas) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 });
    }

    // Check access
    const isOwner = user.role === 'guru' && kelas.guruId === user.id;
    
    if (user.role === 'siswa') {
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
        return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
      }
    } else if (!isOwner) {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    // Get questions
    let questionList = await db
      .select()
      .from(questions)
      .where(eq(questions.quizId, id))
      .orderBy(questions.urutan);

    // For students, hide correct answers
    if (user.role === 'siswa') {
      questionList = questionList.map(q => {
        const content = q.content as Record<string, unknown>;
        // Remove correct answer info for students
        const { jawabanBenar, pasanganBenar, ...safeContent } = content;
        return { ...q, content: safeContent };
      });
    }

    return NextResponse.json({
      quiz,
      questions: questionList,
      isOwner,
    });
  } catch (error) {
    console.error('Get quiz error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// PUT - Update quiz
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

    // Get quiz and check ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, id))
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
    const { judul, deskripsi, durasiMenit, isActive, acakSoal, tampilkanNilai, tanggalMulai, tanggalSelesai } = body;

    const [updated] = await db
      .update(quizzes)
      .set({
        judul: judul !== undefined ? judul : quiz.judul,
        deskripsi: deskripsi !== undefined ? deskripsi : quiz.deskripsi,
        durasiMenit: durasiMenit !== undefined ? durasiMenit : quiz.durasiMenit,
        isActive: isActive !== undefined ? isActive : quiz.isActive,
        acakSoal: acakSoal !== undefined ? acakSoal : quiz.acakSoal,
        tampilkanNilai: tampilkanNilai !== undefined ? tampilkanNilai : quiz.tampilkanNilai,
        tanggalMulai: tanggalMulai !== undefined ? (tanggalMulai ? new Date(tanggalMulai) : null) : quiz.tanggalMulai,
        tanggalSelesai: tanggalSelesai !== undefined ? (tanggalSelesai ? new Date(tanggalSelesai) : null) : quiz.tanggalSelesai,
      })
      .where(eq(quizzes.id, id))
      .returning();

    return NextResponse.json({ success: true, quiz: updated });
  } catch (error) {
    console.error('Update quiz error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// DELETE - Delete quiz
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

    // Get quiz and check ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, id))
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

    // Delete related data
    const attemptsList = await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.quizId, id));
    
    for (const attempt of attemptsList) {
      await db.delete(answers).where(eq(answers.attemptId, attempt.id));
    }
    
    await db.delete(quizAttempts).where(eq(quizAttempts.quizId, id));
    await db.delete(questions).where(eq(questions.quizId, id));
    await db.delete(quizzes).where(eq(quizzes.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete quiz error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
