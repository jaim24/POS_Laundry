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

    // Get all active kurir
    const kurir = await prisma.user.findMany({
      where: {
        role: 'KURIR',
        isActive: true,
        ...(payload.branchId && payload.role !== 'OWNER' ? { branchId: payload.branchId } : {}),
      },
      select: {
        id: true,
        username: true,
        branchId: true,
      },
      orderBy: {
        username: 'asc',
      },
    });

    return NextResponse.json({ kurir });
  } catch (error) {
    console.error('Get kurir error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
