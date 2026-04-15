import { logAudit } from '@/lib/audit';
import { getDocumentById, updateDocumentStatus } from '@/lib/document-store';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string; documentId: string };
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const guarded = enforceMutationSecurity(request, 'documents:verify', 60, 60_000);
  if (guarded) {
    return guarded;
  }

  const existing = await getDocumentById(params.id, params.documentId);
  if (!existing) {
    return Response.json({ message: 'Document not found.' }, { status: 404 });
  }

  const updated = await updateDocumentStatus({
    companyId: params.id,
    documentId: params.documentId,
    status: 'verified',
    verifiedBy: 'demo-user'
  });

  if (!updated) {
    return Response.json({ message: 'Failed to update document status.' }, { status: 500 });
  }

  await logAudit({
    companyId: params.id,
    userId: 'demo-user',
    userEmail: 'manager@example.com',
    action: 'document.verify',
    entityType: 'document',
    entityId: updated.id,
    changes: {
      status: { before: existing.verificationStatus, after: updated.verificationStatus }
    }
  });

  return Response.json({ companyId: params.id, document: updated }, { status: 200 });
}