import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { questions, quizzes, classes } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import * as XLSX from 'xlsx';

// POST - Import questions from Excel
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

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
    }

    // Read Excel file
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet) as ExcelRow[];

    // Get current question count
    const existingQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.quizId, quizId));
    
    let urutan = existingQuestions.length;
    const importedQuestions = [];

    // Process each row
    for (const row of data) {
      const tipe = mapTipe(row.tipe);
      if (!tipe) continue;

      const content = parseContent(tipe, row);
      if (!content) continue;

      const validTipe = tipe as 'pilihan_ganda' | 'multiple_answer' | 'isian_singkat' | 'isian_matematika' | 'drag_drop' | 'true_false' | 'essay';

      const [newQuestion] = await db.insert(questions).values({
        quizId,
        tipe: validTipe,
        content,
        poin: row.poin ? Number(row.poin) : 10,
        urutan: urutan++,
      }).returning();

      importedQuestions.push(newQuestion);
    }

    return NextResponse.json({ 
      success: true, 
      imported: importedQuestions.length,
      questions: importedQuestions 
    });
  } catch (error) {
    console.error('Import questions error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

interface ExcelRow {
  tipe: string;
  soal: string;
  pilihan_a?: string;
  pilihan_b?: string;
  pilihan_c?: string;
  pilihan_d?: string;
  pilihan_e?: string;
  jawaban?: string;
  jawaban_benar?: string;
  poin?: number;
  // For drag drop
  items?: string;
  targets?: string;
  pasangan?: string;
  // For multiple answer
  jawaban_multiple?: string;
  // For essay
  pedoman?: string;
}

function mapTipe(tipe: string): string | null {
  const mapping: Record<string, string> = {
    'pilihan_ganda': 'pilihan_ganda',
    'pg': 'pilihan_ganda',
    'multiple_choice': 'pilihan_ganda',
    'multiple_answer': 'multiple_answer',
    'ma': 'multiple_answer',
    'isian_singkat': 'isian_singkat',
    'isian': 'isian_singkat',
    'short_answer': 'isian_singkat',
    'isian_matematika': 'isian_matematika',
    'math': 'isian_matematika',
    'matematika': 'isian_matematika',
    'drag_drop': 'drag_drop',
    'dd': 'drag_drop',
    'true_false': 'true_false',
    'tf': 'true_false',
    'benar_salah': 'true_false',
    'essay': 'essay',
    'uraian': 'essay',
  };
  return mapping[tipe?.toLowerCase()] || null;
}

function parseContent(tipe: string, row: ExcelRow): Record<string, unknown> | null {
  // Support LaTeX in soal using $...$ or \(...\) notation
  const soal = row.soal || '';

  switch (tipe) {
    case 'pilihan_ganda': {
      const pilihan = [];
      if (row.pilihan_a) pilihan.push({ id: 'a', teks: row.pilihan_a });
      if (row.pilihan_b) pilihan.push({ id: 'b', teks: row.pilihan_b });
      if (row.pilihan_c) pilihan.push({ id: 'c', teks: row.pilihan_c });
      if (row.pilihan_d) pilihan.push({ id: 'd', teks: row.pilihan_d });
      if (row.pilihan_e) pilihan.push({ id: 'e', teks: row.pilihan_e });
      
      if (pilihan.length < 2) return null;
      
      return {
        soal,
        pilihan,
        jawabanBenar: row.jawaban?.toLowerCase() || row.jawaban_benar?.toLowerCase() || 'a',
      };
    }

    case 'multiple_answer': {
      const pilihan = [];
      if (row.pilihan_a) pilihan.push({ id: 'a', teks: row.pilihan_a });
      if (row.pilihan_b) pilihan.push({ id: 'b', teks: row.pilihan_b });
      if (row.pilihan_c) pilihan.push({ id: 'c', teks: row.pilihan_c });
      if (row.pilihan_d) pilihan.push({ id: 'd', teks: row.pilihan_d });
      if (row.pilihan_e) pilihan.push({ id: 'e', teks: row.pilihan_e });
      
      if (pilihan.length < 2) return null;
      
      // jawaban_multiple format: "a,b,c"
      const jawabanBenar = (row.jawaban_multiple || row.jawaban || 'a')
        .toLowerCase()
        .split(',')
        .map((s: string) => s.trim());
      
      return {
        soal,
        pilihan,
        jawabanBenar,
      };
    }

    case 'isian_singkat': {
      // Multiple correct answers separated by |
      const jawabanBenar = (row.jawaban || row.jawaban_benar || '')
        .split('|')
        .map((s: string) => s.trim())
        .filter((s: string) => s);
      
      return {
        soal,
        jawabanBenar,
        caseSensitive: false,
      };
    }

    case 'isian_matematika': {
      return {
        soal,
        jawabanBenar: row.jawaban || row.jawaban_benar || '',
      };
    }

    case 'true_false': {
      const jawaban = (row.jawaban || row.jawaban_benar || 'true').toLowerCase();
      return {
        soal,
        jawabanBenar: jawaban === 'true' || jawaban === 'benar' || jawaban === '1',
      };
    }

    case 'drag_drop': {
      // items format: "item1|item2|item3"
      // targets format: "target1|target2|target3"
      // pasangan format: "0:0|1:1|2:2" (itemIndex:targetIndex)
      const items = (row.items || '').split('|').map((s: string, i: number) => ({ id: `item_${i}`, teks: s.trim() }));
      const targets = (row.targets || '').split('|').map((s: string, i: number) => ({ id: `target_${i}`, teks: s.trim() }));
      const pasangan = (row.pasangan || '').split('|').map((s: string) => {
        const [itemIdx, targetIdx] = s.split(':').map(Number);
        return { itemId: `item_${itemIdx}`, targetId: `target_${targetIdx}` };
      });
      
      return {
        soal,
        items,
        targets,
        pasanganBenar: pasangan,
      };
    }

    case 'essay': {
      return {
        soal,
        pedomanPenilaian: row.pedoman || '',
      };
    }

    default:
      return null;
  }
}
