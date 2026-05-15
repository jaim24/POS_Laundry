import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    if (!payload) {
      return NextResponse.json(
        { error: 'Token tidak valid' },
        { status: 401 }
      );
    }

    const { transactionId, type, notes } = await request.json();

    if (!transactionId || !type) {
      return NextResponse.json(
        { error: 'Transaction ID dan type harus diisi' },
        { status: 400 }
      );
    }

    // Verify transaction exists
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaksi tidak ditemukan' },
        { status: 404 }
      );
    }

    // Check if there's already a pending approval for this transaction and type
    const existingApproval = await prisma.approvalRequest.findFirst({
      where: {
        transactionId,
        type,
        status: 'PENDING',
      },
    });

    if (existingApproval) {
      return NextResponse.json(
        { error: 'Sudah ada request approval yang pending untuk transaksi ini' },
        { status: 400 }
      );
    }

    const approvalRequest = await prisma.approvalRequest.create({
      data: {
        transactionId,
        requestedById: payload.userId,
        type,
        status: 'PENDING',
        notes,
      },
      include: {
        requestedBy: {
          select: {
            username: true,
            role: true,
          },
        },
        transaction: {
          select: {
            transactionNumber: true,
            totalAmount: true,
            discountPercentage: true,
          },
        },
      },
    });

    return NextResponse.json({ approvalRequest });
  } catch (error) {
    console.error('Create approval request error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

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

    // Only KEPALA_SHIFT, MANAGER, and OWNER can view approval requests
    if (!['KEPALA_SHIFT', 'MANAGER', 'OWNER'].includes(payload.role)) {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    const approvalRequests = await prisma.approvalRequest.findMany({
      where: {
        status: 'PENDING',
      },
      include: {
        requestedBy: {
          select: {
            username: true,
            role: true,
          },
        },
        transaction: {
          select: {
            transactionNumber: true,
            totalAmount: true,
            discountPercentage: true,
            customer: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ approvalRequests });
  } catch (error) {
    console.error('Get approval requests error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
