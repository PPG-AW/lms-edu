import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { quizzes, quizAttempts, classes, users } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import * as XLSX from 'xlsx';

// GET - Export quiz results to Excel
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'guru') {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const { id: quizId } = await params;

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

    // Get all attempts with student info
    const attempts = await db
      .select({
        siswaNama: users.nama,
        siswaEmail: users.email,
        nilai: quizAttempts.nilai,
        startedAt: quizAttempts.startedAt,
        finishedAt: quizAttempts.finishedAt,
        isSubmitted: quizAttempts.isSubmitted,
      })
      .from(quizAttempts)
      .innerJoin(users, eq(quizAttempts.siswaId, users.id))
      .where(eq(quizAttempts.quizId, quizId))
      .orderBy(users.nama);

    // Create Excel data
    const excelData = attempts.map((a, idx) => ({
      'No': idx + 1,
      'Nama Siswa': a.siswaNama,
      'Email': a.siswaEmail,
      'Nilai': a.nilai ?? '-',
      'Status': a.isSubmitted ? 'Sudah Dikumpulkan' : 'Belum Selesai',
      'Waktu Mulai': a.startedAt ? new Date(a.startedAt).toLocaleString('id-ID') : '-',
      'Waktu Selesai': a.finishedAt ? new Date(a.finishedAt).toLocaleString('id-ID') : '-',
    }));

    // Create workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 5 },  // No
      { wch: 25 }, // Nama
      { wch: 30 }, // Email
      { wch: 10 }, // Nilai
      { wch: 20 }, // Status
      { wch: 20 }, // Waktu Mulai
      { wch: 20 }, // Waktu Selesai
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Hasil Kuis');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Return as downloadable file
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="hasil-${quiz.judul.replace(/[^a-z0-9]/gi, '-')}.xlsx"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
