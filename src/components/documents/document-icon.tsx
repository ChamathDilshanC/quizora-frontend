/**
 * @file document-icon.tsx
 * @description File-type icon and short type label for a document.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/documents
 */
import { FileFormatPdf, FileText } from "@tailgrids/icons";
import { cn } from "@/utils/cn";

const TYPE_LABELS: Record<string, string> = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "text/plain": "TXT",
  "text/markdown": "Markdown",
};

/** Short label for a content type, e.g. "PDF". */
export function documentTypeLabel(contentType: string): string {
  return TYPE_LABELS[contentType] ?? "File";
}

/** Decorative icon tile for a document; hidden from assistive technology. */
export function DocumentIcon({ contentType, className }: { contentType: string; className?: string }) {
  const Icon = contentType === "application/pdf" ? FileFormatPdf : FileText;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-title",
        className,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}
