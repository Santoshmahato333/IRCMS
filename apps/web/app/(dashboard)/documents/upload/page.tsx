export default function DocumentUploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Upload document</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Upload, scan, and verification flow scaffold.
        </p>
      </div>

      <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="flex min-h-56 items-center justify-center rounded-xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-sm text-[hsl(var(--muted-foreground))]">
          Drag-and-drop upload zone placeholder
        </div>
      </section>
    </div>
  );
}