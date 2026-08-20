import { pgTable, text, timestamp, boolean, integer, jsonb, uuid } from 'drizzle-orm/pg-core';

// Users table - Guru dan Siswa
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  nama: text('nama').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role', { enum: ['guru', 'siswa'] }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Classes table - Kelas yang dibuat guru
export const classes = pgTable('classes', {
  id: uuid('id').primaryKey().defaultRandom(),
  nama: text('nama').notNull(),
  deskripsi: text('deskripsi'),
  guruId: uuid('guru_id').references(() => users.id).notNull(),
  kodeGabung: text('kode_gabung').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Class Members - Siswa yang bergabung ke kelas
export const classMembers = pgTable('class_members', {
  id: uuid('id').primaryKey().defaultRandom(),
  classId: uuid('class_id').references(() => classes.id).notNull(),
  siswaId: uuid('siswa_id').references(() => users.id).notNull(),
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
});

// Materials - Materi pembelajaran (link PDF)
export const materials = pgTable('materials', {
  id: uuid('id').primaryKey().defaultRandom(),
  classId: uuid('class_id').references(() => classes.id).notNull(),
  judul: text('judul').notNull(),
  deskripsi: text('deskripsi'),
  pdfUrl: text('pdf_url'),
  urutan: integer('urutan').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Quizzes - Kuis/Ujian
export const quizzes = pgTable('quizzes', {
  id: uuid('id').primaryKey().defaultRandom(),
  classId: uuid('class_id').references(() => classes.id).notNull(),
  judul: text('judul').notNull(),
  deskripsi: text('deskripsi'),
  durasiMenit: integer('durasi_menit').default(60),
  isActive: boolean('is_active').default(false),
  acakSoal: boolean('acak_soal').default(false),
  tampilkanNilai: boolean('tampilkan_nilai').default(true),
  tanggalMulai: timestamp('tanggal_mulai'),
  tanggalSelesai: timestamp('tanggal_selesai'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Questions - Soal dalam kuis
// type: pilihan_ganda, multiple_answer, isian_singkat, isian_matematika, drag_drop, true_false, essay
export const questions = pgTable('questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  quizId: uuid('quiz_id').references(() => quizzes.id).notNull(),
  tipe: text('tipe', { 
    enum: ['pilihan_ganda', 'multiple_answer', 'isian_singkat', 'isian_matematika', 'drag_drop', 'true_false', 'essay'] 
  }).notNull(),
  // content berisi: soal (bisa LaTeX), pilihan jawaban, jawaban benar, dll
  content: jsonb('content').notNull(),
  poin: integer('poin').default(10),
  urutan: integer('urutan').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Quiz Attempts - Percobaan mengerjakan kuis
export const quizAttempts = pgTable('quiz_attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  quizId: uuid('quiz_id').references(() => quizzes.id).notNull(),
  siswaId: uuid('siswa_id').references(() => users.id).notNull(),
  nilai: integer('nilai'),
  totalPoin: integer('total_poin'),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  finishedAt: timestamp('finished_at'),
  isSubmitted: boolean('is_submitted').default(false),
});

// Answers - Jawaban siswa
export const answers = pgTable('answers', {
  id: uuid('id').primaryKey().defaultRandom(),
  attemptId: uuid('attempt_id').references(() => quizAttempts.id).notNull(),
  questionId: uuid('question_id').references(() => questions.id).notNull(),
  jawaban: jsonb('jawaban'), // jawaban siswa dalam format JSON
  isCorrect: boolean('is_correct'),
  poinDiperoleh: integer('poin_diperoleh').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Types for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;
export type ClassMember = typeof classMembers.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type Answer = typeof answers.$inferSelect;

// Question Content Types
export interface PilihanGandaContent {
  soal: string; // bisa berisi LaTeX
  pilihan: { id: string; teks: string }[];
  jawabanBenar: string; // id pilihan yang benar
}

export interface MultipleAnswerContent {
  soal: string;
  pilihan: { id: string; teks: string }[];
  jawabanBenar: string[]; // array id pilihan yang benar
}

export interface IsianSingkatContent {
  soal: string;
  jawabanBenar: string[];
  caseSensitive?: boolean;
}

export interface IsianMatematikaContent {
  soal: string;
  jawabanBenar: string; // LaTeX format
}

export interface DragDropContent {
  soal: string;
  items: { id: string; teks: string }[];
  targets: { id: string; teks: string }[];
  pasanganBenar: { itemId: string; targetId: string }[];
}

export interface TrueFalseContent {
  soal: string;
  jawabanBenar: boolean;
}

export interface EssayContent {
  soal: string;
  pedomanPenilaian?: string;
}
