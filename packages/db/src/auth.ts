import { prisma } from './prisma-client';
import { randomUUID } from 'crypto';

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email }
  });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({
    where: { id }
  });
}

export async function createAuthSession(data: {
  userId: string;
  refreshTokenHash: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
}) {
  return prisma.authSession.create({ data });
}

export async function revokeAuthSessionByRefreshTokenHash(refreshTokenHash: string) {
  return prisma.authSession.updateMany({
    where: { refreshTokenHash },
    data: { isRevoked: true }
  });
}

export async function findActiveAuthSessionByRefreshTokenHash(refreshTokenHash: string) {
  return prisma.authSession.findFirst({
    where: {
      refreshTokenHash,
      isRevoked: false,
      expiresAt: { gt: new Date() }
    }
  });
}

export async function revokeAuthSessionsByUserId(userId: string) {
  return prisma.authSession.updateMany({
    where: { userId, isRevoked: false },
    data: { isRevoked: true }
  });
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { passwordHash }
  });
}

export async function createPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date) {
  return prisma.passwordResetToken.create({
    data: {
      id: randomUUID(),
      userId,
      tokenHash,
      expiresAt
    }
  });
}

export async function findValidPasswordResetToken(tokenHash: string) {
  return prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: new Date() }
    },
    include: { user: true }
  });
}

export async function markPasswordResetTokenUsed(tokenId: string) {
  return prisma.passwordResetToken.update({
    where: { id: tokenId },
    data: { usedAt: new Date() }
  });
}