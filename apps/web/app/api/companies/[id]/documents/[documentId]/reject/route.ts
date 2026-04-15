import { logAudit } from '@/lib/audit';
import { getDocumentById, updateDocumentStatus } from '@/lib/document-store';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; documentId: string };
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'documents:reject', 60, 60_000);
  if (guarded) {
    return guarded;
  }

  const body = (await request.json().catch(() => null)) as { rejectionReason?: string } | null;
  const rejectionReason = body?.rejectionReason?.trim();

  if (!rejectionReason) {
    return Response.json({ message: 'rejectionReason is required.' }, { status: 400 });
  }

  const existing = await getDocumentById(params.id, params.documentId);
  if (!existing) {
    return Response.json({ message: 'Document not found.' }, { status: 404 });
  }

  const updated = await updateDocumentStatus({
    companyId: params.id,
    documentId: params.documentId,
    status: 'rejected',
    rejectionReason
  });

  if (!updated) {
    return Response.json({ message: 'Failed to update document status.' }, { status: 500 });
  }

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'document.reject',
    entityType: 'document',
    entityId: updated.id,
    changes: {
      status: { before: existing.verificationStatus, after: updated.verificationStatus },
      rejectionReason: { before: existing.rejectionReason, after: updated.rejectionReason }
    }
  });

  return Response.json({ companyId: params.id, document: updated }, { status: 200 });
}