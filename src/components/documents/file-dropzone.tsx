/**
 * @file file-dropzone.tsx
 * @description Drag-and-drop area with a "Choose file" button for picking one study document.
 * Built on React Aria's DropZone and FileTrigger (the primitives TailGrids components use).
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/documents
 */
"use client";

import { UploadCloud } from "@tailgrids/icons";
import { DropZone, FileTrigger, Text, type FileDropItem } from "react-aria-components";
import { Button } from "@/components/tailgrids/button";
import { MAX_UPLOAD_BYTES, SUPPORTED_TYPES } from "@/lib/upload";
import { cn } from "@/utils/cn";

const ACCEPTED = [...Object.keys(SUPPORTED_TYPES), ...new Set(Object.values(SUPPORTED_TYPES))];

/**
 * Lets the user drop a file or open the file picker. Validation happens in the parent through
 * `checkFile`, so the limits are stated here before the user chooses.
 *
 * Accessibility: the drop zone is keyboard focusable and labelled; the "Choose file" button opens the
 * native picker, so dragging is never required.
 *
 * @param onFile - receives the first selected or dropped file
 * @param isDisabled - disables both dropping and picking (e.g. during an upload)
 */
export function FileDropzone({ onFile, isDisabled }: { onFile: (file: File) => void; isDisabled?: boolean }) {
  return (
    <DropZone
      isDisabled={isDisabled}
      aria-label="Drop a document here"
      getDropOperation={(types) =>
        types.has("Files") || [...ACCEPTED].some((type) => types.has(type)) ? "copy" : "cancel"
      }
      onDrop={async (event) => {
        const item = event.items.find((entry): entry is FileDropItem => entry.kind === "file");
        if (item) onFile(await item.getFile());
      }}
      className={({ isDropTarget, isFocusVisible }) =>
        cn(
          "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-input bg-muted/40 px-6 py-12 text-center transition-colors",
          isDropTarget && "border-primary bg-accent",
          isFocusVisible && "border-primary",
          isDisabled && "opacity-60",
        )
      }
    >
      <span
        aria-hidden="true"
        className="mb-4 flex size-12 items-center justify-center rounded-xl border border-border bg-background shadow-xs"
      >
        <UploadCloud className="size-6 text-title" />
      </span>
      <Text slot="label" className="text-base font-medium text-title">
        Drag and drop your document here
      </Text>
      <p className="mt-1 text-sm text-muted-foreground">
        PDF, DOCX, TXT or Markdown · up to {MAX_UPLOAD_BYTES / (1024 * 1024)} MB
      </p>
      <FileTrigger
        acceptedFileTypes={ACCEPTED}
        onSelect={(files) => {
          const file = files?.item(0);
          if (file) onFile(file);
        }}
      >
        <Button size="sm" appearance="outline" className="mt-5" isDisabled={isDisabled}>
          Choose file
        </Button>
      </FileTrigger>
      <p className="mt-4 max-w-sm text-xs text-muted-foreground">
        Text must be selectable: scanned, image-only PDFs can&apos;t be read yet.
      </p>
    </DropZone>
  );
}
