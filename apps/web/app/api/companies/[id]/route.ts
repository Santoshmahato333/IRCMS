import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import { logAudit } from '@/lib/audit';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: RouteContext) {
  const company = await prisma.company.findUnique({
    where: { id: params.id },
    include: {
      users: true
    }
  });

  if (!company) {
    return NextResponse.json({ message: 'Company not found.' }, { status: 404 });
  }

  return NextResponse.json({ company }, { status: 200 });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'company:update', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as {
    name?: string;
    sector?: string;
    status?: string;
  } | null;

  const company = await prisma.company.update({
    where: { id: params.id },
    data: {
      ...(body?.name ? { name: body.name } : {}),
      ...(body?.sector ? { sector: body.sector } : {}),
      ...(body?.status ? { status: body.status as never } : {})
    }
  });

  await logAudit({
    companyId: company.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'company.update',
    entityType: 'company',
    entityId: company.id,
    changes: {
      name: { before: null, after: company.name },
      sector: { before: null, after: company.sector },
      status: { before: null, after: company.status }
    }
  });

  return NextResponse.json({ company }, { status: 200 });
}