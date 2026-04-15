import { NextResponse } from 'next/server';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string };
};

export async function POST(_request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(_request, 'checklist:recalculate', 100, 60_000);
  if (guarded) {
    return guarded;
  }

  return NextResponse.json({ message: `Checklist recalculation for company ${params.id} scaffolded.` }, { status: 200 });
}