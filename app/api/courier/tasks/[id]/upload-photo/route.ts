import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import type { Prisma } from '@prisma/client';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);

    if (!payload || payload.role !== 'KURIR') {
      return NextResponse.json(
        { error: 'Akses ditolak. Hanya kurir yang dapat upload foto.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const formData = await request.formData();
    const file = formData.get('photo') as File;
    const type = formData.get('type') as string; // 'pickup' or 'delivery'

    if (!file) {
      return NextResponse.json(
        { error: 'File foto harus diupload' },
        { status: 400 }
      );
    }

    if (!type || !['pickup', 'delivery'].includes(type)) {
      return NextResponse.json(
        { error: 'Type harus pickup atau delivery' },
        { status: 400 }
      );
    }

    // Verify transaction exists and is assigned to this kurir
    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaksi tidak ditemukan' },
        { status: 404 }
      );
    }

    if (transaction.kurirId !== payload.userId) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses ke transaksi ini' },
        { status: 403 }
      );
    }

    // Create uploads directory if not exists
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'delivery-photos');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${id}-${type}-${Date.now()}.${file.name.split('.').pop()}`;
    const filepath = join(uploadsDir, filename);
    await writeFile(filepath, buffer);

    // Update transaction with photo path
    const photoPath = `/uploads/delivery-photos/${filename}`;
    const updateData: Prisma.TransactionUpdateInput = {};
    if (type === 'pickup') {
      updateData.pickupPhoto = photoPath;
    } else {
      updateData.deliveryPhoto = photoPath;
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      photoPath,
      transaction: updatedTransaction,
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
