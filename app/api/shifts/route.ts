import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);

    if (!payload) {
      return NextResponse.json(
        { error: 'Token tidak valid' },
        { status: 401 }
      );
    }

    // Only KEPALA_SHIFT, MANAGER, and OWNER can view shifts
    if (!['KEPALA_SHIFT', 'MANAGER', 'OWNER'].includes(payload.role)) {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    // Get current open shift
    const currentShift = await prisma.shift.findFirst({
      where: {
        status: 'OPEN',
        ...(payload.branchId && payload.role !== 'OWNER' ? { branchId: payload.branchId } : {}),
      },
      include: {
        openedBy: {
          select: {
            username: true,
          },
        },
      },
    });

    // Get shift history (last 10 shifts)
    const shifts = await prisma.shift.findMany({
      where: {
        ...(payload.branchId && payload.role !== 'OWNER' ? { branchId: payload.branchId } : {}),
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
      orderBy: {
        openedAt: 'desc',
      },
      take: 10,
    });

    return NextResponse.json({ currentShift, shifts });
  } catch (error) {
    console.error('Get shifts error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const { startBalance } = await request.json();

    if (startBalance === undefined || startBalance < 0) {
      return NextResponse.json(
        { error: 'Saldo awal harus diisi dan tidak boleh negatif' },
        { status: 400 }
      );
    }

    // Check if there's already an open shift
    const existingShift = await prisma.shift.findFirst({
      where: {
        status: 'OPEN',
        ...(payload.branchId ? { branchId: payload.branchId } : {}),
      },
    });

    if (existingShift) {
      return NextResponse.json(
        { error: 'Sudah ada shift yang aktif. Tutup shift sebelumnya terlebih dahulu.' },
        { status: 400 }
      );
    }

    // Get or create default branch if user doesn't have branchId
    let branchId = payload.branchId;
    if (!branchId) {
      let defaultBranch = await prisma.branch.findFirst({
        where: { name: 'Cabang Utama' },
      });

      if (!defaultBranch) {
        defaultBranch = await prisma.branch.create({
          data: {
            name: 'Cabang Utama',
            isActive: true,
          },
        });
      }

      branchId = defaultBranch.id;
    }

    const shift = await prisma.shift.create({
      data: {
        branchId,
        openedById: payload.userId,
        startBalance,
        status: 'OPEN',
      },
      include: {
        openedBy: {
          select: {
            username: true,
          },
        },
      },
    });

    return NextResponse.json({ shift });
  } catch (error) {
    console.error('Create shift error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
