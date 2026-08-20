import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { materials, classes } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';

// PUT - Update material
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

    // Get material and check ownership
    const [material] = await db
      .select()
      .from(materials)
      .where(eq(materials.id, id))
      .limit(1);

    if (!material) {
      return NextResponse.json({ error: 'Materi tidak ditemukan' }, { status: 404 });
    }

    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, material.classId))
      .limit(1);

    if (!kelas || kelas.guruId !== user.id) {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    const body = await request.json();
    const { judul, deskripsi, pdfUrl, urutan } = body;

    const [updated] = await db
      .update(materials)
      .set({
        judul: judul || material.judul,
        deskripsi: deskripsi !== undefined ? deskripsi : material.deskripsi,
        pdfUrl: pdfUrl !== undefined ? pdfUrl : material.pdfUrl,
        urutan: urutan !== undefined ? urutan : material.urutan,
      })
      .where(eq(materials.id, id))
      .returning();

    return NextResponse.json({ success: true, material: updated });
  } catch (error) {
    console.error('Update material error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// DELETE - Delete material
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

    // Get material and check ownership
    const [material] = await db
      .select()
      .from(materials)
      .where(eq(materials.id, id))
      .limit(1);

    if (!material) {
      return NextResponse.json({ error: 'Materi tidak ditemukan' }, { status: 404 });
    }

    const [kelas] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, material.classId))
      .limit(1);

    if (!kelas || kelas.guruId !== user.id) {
      return NextResponse.json({ error: 'Tidak punya akses' }, { status: 403 });
    }

    await db.delete(materials).where(eq(materials.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete material error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
