import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

export async function GET() {
  // Create sample data for template
  const sampleData = [
    {
      tipe: 'pilihan_ganda',
      soal: 'Berapakah hasil dari $2 + 2$?',
      pilihan_a: '3',
      pilihan_b: '4',
      pilihan_c: '5',
      pilihan_d: '6',
      pilihan_e: '',
      jawaban: 'b',
      poin: 10,
    },
    {
      tipe: 'pilihan_ganda',
      soal: 'Hitunglah $\\frac{1}{2} + \\frac{1}{4}$',
      pilihan_a: '$\\frac{1}{4}$',
      pilihan_b: '$\\frac{2}{4}$',
      pilihan_c: '$\\frac{3}{4}$',
      pilihan_d: '$\\frac{4}{4}$',
      pilihan_e: '',
      jawaban: 'c',
      poin: 10,
    },
    {
      tipe: 'multiple_answer',
      soal: 'Pilih bilangan prima di bawah ini:',
      pilihan_a: '2',
      pilihan_b: '4',
      pilihan_c: '5',
      pilihan_d: '7',
      pilihan_e: '9',
      jawaban_multiple: 'a,c,d',
      poin: 15,
    },
    {
      tipe: 'isian_singkat',
      soal: 'Ibu kota Indonesia adalah...',
      jawaban: 'Jakarta|DKI Jakarta',
      poin: 5,
    },
    {
      tipe: 'isian_matematika',
      soal: 'Selesaikan: $x^2 = 9$, maka $x = $',
      jawaban: '3',
      poin: 10,
    },
    {
      tipe: 'true_false',
      soal: '$\\pi$ adalah bilangan rasional',
      jawaban: 'false',
      poin: 5,
    },
    {
      tipe: 'essay',
      soal: 'Jelaskan perbedaan antara bilangan rasional dan irasional!',
      pedoman: 'Jawaban harus mencakup definisi dan contoh',
      poin: 20,
    },
  ];

  // Create workbook
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(sampleData);
  
  // Set column widths
  ws['!cols'] = [
    { wch: 15 },  // tipe
    { wch: 50 },  // soal
    { wch: 20 },  // pilihan_a
    { wch: 20 },  // pilihan_b
    { wch: 20 },  // pilihan_c
    { wch: 20 },  // pilihan_d
    { wch: 20 },  // pilihan_e
    { wch: 15 },  // jawaban
    { wch: 10 },  // poin
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Soal');

  // Add instructions sheet
  const instructions = [
    { Kolom: 'tipe', Keterangan: 'Tipe soal: pilihan_ganda, multiple_answer, isian_singkat, isian_matematika, true_false, essay' },
    { Kolom: 'soal', Keterangan: 'Teks soal. Gunakan $...$ untuk rumus matematika inline' },
    { Kolom: 'pilihan_a - pilihan_e', Keterangan: 'Pilihan jawaban (untuk pilihan ganda)' },
    { Kolom: 'jawaban', Keterangan: 'Jawaban benar. Untuk pilihan ganda: a/b/c/d/e' },
    { Kolom: 'jawaban_multiple', Keterangan: 'Untuk multiple answer: a,b,c (dipisah koma)' },
    { Kolom: 'poin', Keterangan: 'Nilai poin untuk soal' },
    { Kolom: '', Keterangan: '' },
    { Kolom: 'RUMUS LATEX', Keterangan: '' },
    { Kolom: '$\\frac{a}{b}$', Keterangan: 'Pecahan' },
    { Kolom: '$x^{2}$', Keterangan: 'Pangkat' },
    { Kolom: '$\\sqrt{x}$', Keterangan: 'Akar kuadrat' },
    { Kolom: '$\\pi$', Keterangan: 'Pi' },
    { Kolom: '$\\alpha$, $\\beta$', Keterangan: 'Huruf Yunani' },
  ];
  const wsInstructions = XLSX.utils.json_to_sheet(instructions);
  wsInstructions['!cols'] = [{ wch: 25 }, { wch: 60 }];
  XLSX.utils.book_append_sheet(wb, wsInstructions, 'Petunjuk');

  // Generate buffer
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="template-soal-lms.xlsx"',
    },
  });
}
