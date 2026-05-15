import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, hashPassword } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createAuditLog, getClientInfo } from '@/lib/audit';
import type { Prisma } from '@prisma/client';

export async function GET(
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

    if (!payload || payload.role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        branch: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function PUT(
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

    if (!payload || payload.role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const data = await request.json();
    const { username, password, role, branchId, isActive } = data;

    // Get old user data for audit log
    const oldUser = await prisma.user.findUnique({
      where: { id },
      select: { username: true, role: true, branchId: true, isActive: true },
    });

    const updateData: Prisma.UserUncheckedUpdateInput = {};

    if (username !== undefined) {
      // Check if username is already taken by another user
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          NOT: { id },
        },
      });

      if (existingUser) {
        return NextResponse.json(
          { error: 'Username sudah digunakan' },
          { status: 400 }
        );
      }
      updateData.username = username;
    }

    if (password) {
      updateData.password = await hashPassword(password);
    }

    if (role !== undefined) updateData.role = role;
    if (branchId !== undefined) updateData.branchId = branchId || null;
    if (isActive !== undefined) updateData.isActive = isActive;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        branch: {
          select: {
            name: true,
          },
        },
      },
    });

    // Create audit log
    const clientInfo = getClientInfo(request);
    await createAuditLog({
      action: 'UPDATE_USER',
      entity: 'User',
      entityId: id,
      oldValue: oldUser,
      newValue: updateData,
      userId: payload.userId,
      ...clientInfo,
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    if (!payload || payload.role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Prevent deleting self
    if (id === payload.userId) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus akun sendiri' },
        { status: 400 }
      );
    }

    // Check if user has transactions
    const transactionCount = await prisma.transaction.count({
      where: {
        OR: [
          { kasirId: id },
          { kurirId: id },
        ],
      },
    });

    if (transactionCount > 0) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus user yang memiliki transaksi. Nonaktifkan user sebagai gantinya.' },
        { status: 400 }
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    // Create audit log
    const clientInfo = getClientInfo(request);
    await createAuditLog({
      action: 'DELETE_USER',
      entity: 'User',
      entityId: id,
      oldValue: { id },
      userId: payload.userId,
      ...clientInfo,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
