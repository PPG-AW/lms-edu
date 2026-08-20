import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/db';
import { quizzes, quizAttempts, answers, questions, classes } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { ArrowLeft, CheckCircle, XCircle, Trophy, Clock } from 'lucide-react';
import { RichMathText } from '@/components/MathDisplay';

export default async function QuizResultPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== 'siswa') {
    redirect('/login');
  }

  const { id: quizId } = await params;

  // Get quiz
  const [quiz] = await db
    .select({
      id: quizzes.id,
      judul: quizzes.judul,
      tampilkanNilai: quizzes.tampilkanNilai,
      classId: quizzes.classId,
      className: classes.nama,
    })
    .from(quizzes)
    .innerJoin(classes, eq(quizzes.classId, classes.id))
    .where(eq(quizzes.id, quizId))
    .limit(1);

  if (!quiz) {
    notFound();
  }

  // Get attempt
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
    redirect(`/dashboard/quiz/${quizId}/take`);
  }

  // Get answers with questions
  const answerList = await db
    .select({
      id: answers.id,
      questionId: answers.questionId,
      jawaban: answers.jawaban,
      isCorrect: answers.isCorrect,
      poinDiperoleh: answers.poinDiperoleh,
      questionTipe: questions.tipe,
      questionContent: questions.content,
      questionPoin: questions.poin,
      questionUrutan: questions.urutan,
    })
    .from(answers)
    .innerJoin(questions, eq(answers.questionId, questions.id))
    .where(eq(answers.attemptId, attempt.id))
    .orderBy(questions.urutan);

  const correctCount = answerList.filter(a => a.isCorrect).length;

  // Calculate duration
  let duration = '';
  if (attempt.startedAt && attempt.finishedAt) {
    const diff = new Date(attempt.finishedAt).getTime() - new Date(attempt.startedAt).getTime();
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    duration = `${mins} menit ${secs} detik`;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link href={`/dashboard/class/${quiz.classId}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={20} />
        Kembali ke Kelas
      </Link>

      {/* Result Header */}
      <div className="card text-center mb-6">
        <Trophy className="mx-auto mb-4 text-yellow-500" size={64} />
        <h1 className="text-2xl font-bold mb-2">{quiz.judul}</h1>
        <p className="text-gray-500 mb-4">{quiz.className}</p>
        
        {quiz.tampilkanNilai ? (
          <>
            <div className={`text-6xl font-bold mb-4 ${
              (attempt.nilai ?? 0) >= 70 ? 'text-green-500' : 'text-red-500'
            }`}>
              {attempt.nilai}
            </div>
            <p className="text-gray-600">
              {correctCount} dari {answerList.length} soal benar
            </p>
          </>
        ) : (
          <div className="bg-yellow-50 dark:bg-yellow-900/30 p-4 rounded-lg">
            <p className="text-yellow-700 dark:text-yellow-300">
              Nilai belum ditampilkan oleh guru
            </p>
          </div>
        )}
        
        <div className="flex justify-center gap-6 mt-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Clock size={16} />
            Waktu: {duration}
          </div>
        </div>
      </div>

      {/* Answer Review (if tampilkanNilai) */}
      {quiz.tampilkanNilai && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Pembahasan Jawaban</h2>
          
          {answerList.map((answer, idx) => {
            const content = answer.questionContent as {
              soal: string;
              pilihan?: { id: string; teks: string }[];
              jawabanBenar?: unknown;
            };
            
            return (
              <div
                key={answer.id}
                className={`card border-l-4 ${
                  answer.isCorrect ? 'border-green-500' : 'border-red-500'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    answer.isCorrect
                      ? 'bg-green-100 text-green-600'
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {answer.isCorrect ? <CheckCircle size={18} /> : <XCircle size={18} />}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium">Soal {idx + 1}</span>
                      <span className="badge badge-info text-xs">
                        {answer.questionTipe?.replace('_', ' ')}
                      </span>
                      <span className="text-sm text-gray-500">
                        {answer.poinDiperoleh}/{answer.questionPoin} poin
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <RichMathText text={content.soal} />
                    </div>

                    {/* Show choices for multiple choice */}
                    {content.pilihan && (
                      <div className="space-y-1 mb-3">
                        {content.pilihan.map((p) => {
                          const isSelected = answer.jawaban === p.id;
                          const isCorrectChoice = content.jawabanBenar === p.id;
                          
                          return (
                            <div
                              key={p.id}
                              className={`p-2 rounded ${
                                isCorrectChoice
                                  ? 'bg-green-50 dark:bg-green-900/30 border border-green-300'
                                  : isSelected
                                    ? 'bg-red-50 dark:bg-red-900/30 border border-red-300'
                                    : 'bg-gray-50 dark:bg-gray-800'
                              }`}
                            >
                              <span className="font-medium mr-2">{p.id.toUpperCase()}.</span>
                              <RichMathText text={p.teks} />
                              {isCorrectChoice && (
                                <span className="ml-2 text-green-600">✓ Jawaban benar</span>
                              )}
                              {isSelected && !isCorrectChoice && (
                                <span className="ml-2 text-red-600">✗ Jawabanmu</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Show answer for other types */}
                    {!content.pilihan && (
                      <div className="text-sm">
                        <p className="text-gray-500">
                          Jawabanmu: <span className="font-medium">{String(answer.jawaban || '-')}</span>
                        </p>
                        {content.jawabanBenar !== undefined && (
                          <p className="text-green-600">
                            Jawaban benar: <span className="font-medium">{String(content.jawabanBenar)}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
