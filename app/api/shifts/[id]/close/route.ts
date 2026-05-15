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
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { endBalance } = await request.json();

    if (endBalance === undefined || endBalance < 0) {
      return NextResponse.json(
        { error: 'Saldo akhir harus diisi dan tidak boleh negatif' },
        { status: 400 }
      );
    }

    const shift = await prisma.shift.findUnique({
      where: { id },
    });

    if (!shift) {
      return NextResponse.json(
        { error: 'Shift tidak ditemukan' },
        { status: 404 }
      );
    }

    if (shift.status === 'CLOSED') {
      return NextResponse.json(
        { error: 'Shift sudah ditutup' },
        { status: 400 }
      );
    }

    const updatedShift = await prisma.shift.update({
      where: { id },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
        closedById: payload.userId,
        endBalance,
      },
      include: {
        openedBy: {
          select: {
            username: true,
          },
        },
        closedBy: {
          select: {
            username: true,
          },
        },
      },
    });

    return NextResponse.json({ shift: updatedShift });
  } catch (error) {
    console.error('Close shift error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
