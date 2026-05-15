import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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
        { error: 'Akses ditolak. Hanya kurir yang dapat update status delivery.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { deliveryStatus } = await request.json();

    if (!deliveryStatus) {
      return NextResponse.json(
        { error: 'Status delivery harus diisi' },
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

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        deliveryStatus,
      },
      include: {
        customer: true,
        kasir: true,
        kurir: true,
      },
    });

    return NextResponse.json({ transaction: updatedTransaction });
  } catch (error) {
    console.error('Update delivery status error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
