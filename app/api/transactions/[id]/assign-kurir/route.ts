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

    if (!payload || !['KEPALA_SHIFT', 'MANAGER', 'OWNER'].includes(payload.role)) {
      return NextResponse.json(
        { error: 'Akses ditolak. Hanya Kepala Shift, Manager, dan Owner yang dapat assign kurir.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { kurirId, deliveryStatus } = await request.json();

    if (!kurirId) {
      return NextResponse.json(
        { error: 'Kurir harus dipilih' },
        { status: 400 }
      );
    }

    // Verify kurir exists and has KURIR role
    const kurir = await prisma.user.findUnique({
      where: { id: kurirId },
    });

    if (!kurir || kurir.role !== 'KURIR') {
      return NextResponse.json(
        { error: 'Kurir tidak valid' },
        { status: 400 }
      );
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaksi tidak ditemukan' },
        { status: 404 }
      );
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        kurirId,
        deliveryStatus: deliveryStatus || 'MENUNGGU_PICKUP',
      },
      include: {
        customer: true,
        kasir: true,
        kurir: true,
        items: {
          include: {
            service: true,
          },
        },
      },
    });

    return NextResponse.json({ transaction: updatedTransaction });
  } catch (error) {
    console.error('Assign kurir error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
