import { prisma } from './prisma';
import { Prisma } from '@prisma/client';

interface AuditLogData {
  action: string;
  entity: string;
  entityId: string;
  oldValue?: unknown;
  newValue?: unknown;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(data: AuditLogData) {
  try {
    await prisma.auditLog.create({
      data: {
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        oldValue: data.oldValue == null ? Prisma.JsonNull : (data.oldValue as Prisma.InputJsonValue),
        newValue: data.newValue == null ? Prisma.JsonNull : (data.newValue as Prisma.InputJsonValue),
        userId: data.userId,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
      },
    });
  } catch (error) {
    console.error('Create audit log error:', error);
    // Don't throw error, just log it
  }
}

export function getClientInfo(request: Request) {
  const ipAddress = request.headers.get('x-forwarded-for') ||
                    request.headers.get('x-real-ip') ||
                    'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';

  return { ipAddress, userAgent };
}
