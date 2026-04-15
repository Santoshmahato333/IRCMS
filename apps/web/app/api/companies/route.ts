import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const companies = await prisma.company.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      sector: true,
      status: true,
      createdAt: true
    }
  });

  return NextResponse.json({ companies }, { status: 200 });
}

export async function POST(request: Request) {
  const guarded = enforceMutationSecurity(request, 'company:create', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as { name?: string; sector?: string } | null;

  if (!body?.name || !body.sector) {
    return NextResponse.json({ message: 'Name and sector are required.' }, { status: 400 });
  }

  const company = await prisma.company.create({
    data: {
      name: body.name,
      sector: body.sector
    }
  });

  await logAudit({
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'company.create',
    entityType: 'company',
    entityId: company.id,
    changes: {
      name: { before: null, after: company.name },
      sector: { before: null, after: company.sector }
    }
  });

  return NextResponse.json({ company }, { status: 201 });
}