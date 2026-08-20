import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { classes, classMembers, users } from '@/db/schema';
import { getCurrentUser, generateKodeGabung } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

// GET - Get all classes for current user
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    if (user.role === 'guru') {
      // Get classes created by this teacher
      const result = await db
        .select()
        .from(classes)
        .where(eq(classes.guruId, user.id))
        .orderBy(classes.createdAt);
      
      return NextResponse.json({ classes: result });
    } else {
      // Get classes joined by this student
      const result = await db
        .select({
          id: classes.id,
          nama: classes.nama,
          deskripsi: classes.deskripsi,
          kodeGabung: classes.kodeGabung,
          guruId: classes.guruId,
          guruNama: users.nama,
          createdAt: classes.createdAt,
          joinedAt: classMembers.joinedAt,
        })
        .from(classMembers)
        .innerJoin(classes, eq(classMembers.classId, classes.id))
        .innerJoin(users, eq(classes.guruId, users.id))
        .where(eq(classMembers.siswaId, user.id))
        .orderBy(classMembers.joinedAt);
      
      return NextResponse.json({ classes: result });
    }
  } catch (error) {
    console.error('Get classes error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// POST - Create new class (guru only) or join class (siswa)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const body = await request.json();

    if (user.role === 'guru') {
      // Create new class
      const { nama, deskripsi } = body;
      
      if (!nama) {
        return NextResponse.json({ error: 'Nama kelas harus diisi' }, { status: 400 });
      }

      const kodeGabung = generateKodeGabung();
      
      const [newClass] = await db.insert(classes).values({
        nama,
        deskripsi,
        guruId: user.id,
        kodeGabung,
      }).returning();

      return NextResponse.json({ success: true, class: newClass });
    } else {
      // Join class with code
      const { kodeGabung } = body;
      
      if (!kodeGabung) {
        return NextResponse.json({ error: 'Kode gabung harus diisi' }, { status: 400 });
      }

      // Find class
      const [kelas] = await db
        .select()
        .from(classes)
        .where(eq(classes.kodeGabung, kodeGabung.toUpperCase()))
        .limit(1);
      
      if (!kelas) {
        return NextResponse.json({ error: 'Kode kelas tidak ditemukan' }, { status: 404 });
      }

      // Check if already joined
      const [existing] = await db
        .select()
        .from(classMembers)
        .where(
          and(
            eq(classMembers.classId, kelas.id),
            eq(classMembers.siswaId, user.id)
          )
        )
        .limit(1);
      
      if (existing) {
        return NextResponse.json({ error: 'Kamu sudah bergabung di kelas ini' }, { status: 400 });
      }

      // Join class
      await db.insert(classMembers).values({
        classId: kelas.id,
        siswaId: user.id,
      });

      return NextResponse.json({ success: true, class: kelas });
    }
  } catch (error) {
    console.error('Create/Join class error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
