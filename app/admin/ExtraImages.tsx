'use client';

import { useEffect, useMemo, type ChangeEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';

interface ExtraImagesProps {
  /** Screenshots already saved for this project. */
  existing: { id: number; src: string }[];
  /** Ids of the saved screenshots to keep. */
  keep: number[];
  onKeepChange: (ids: number[]) => void;
  /** New files chosen in this session. */
  files: File[];
  onFilesChange: (files: File[]) => void;
  max?: number;
}

function Thumb({ src, onRemove, label }: { src: string; onRemove: () => void; label: string }) {
  return (
    <div className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-ink">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover object-top" />
      <button
        type="button"
        onClick={onRemove}
        aria-label={label}
        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/85 text-off opacity-90 transition hover:bg-red-500/80"
      >
        <X size={13} />
      </button>
    </div>
  );
}

/** Add, keep and remove the extra screenshots of a project. */
export default function ExtraImages({ existing, keep, onKeepChange, files, onFilesChange, max = 6 }: ExtraImagesProps) {
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => {
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [urls]);

  const kept = existing.filter((e) => keep.includes(e.id));
  const total = kept.length + files.length;

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const next = [...files];
    for (const file of Array.from(e.target.files ?? [])) {
      if (!file.type.startsWith('image/')) continue;
      if (kept.length + next.length >= max) break;
      next.push(file);
    }
    onFilesChange(next);
    e.target.value = '';
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        {kept.map((img) => (
          <Thumb key={img.id} src={img.src} label="Remove screenshot" onRemove={() => onKeepChange(keep.filter((id) => id !== img.id))} />
        ))}
        {files.map((file, i) => (
          <Thumb key={`${file.name}-${i}`} src={urls[i]} label="Remove screenshot" onRemove={() => onFilesChange(files.filter((_, j) => j !== i))} />
        ))}

        {total < max && (
          <label className="flex aspect-[16/10] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/15 bg-white/[0.02] text-xs text-muted transition-colors hover:border-white/30 hover:text-off focus-within:border-accent/70">
            <ImagePlus size={16} />
            Add
            <input type="file" accept="image/*" multiple onChange={onPick} className="sr-only" />
          </label>
        )}
      </div>
      <p className="mt-2 text-xs text-faint">
        {total}/{max} extra screenshots. They appear on the project&apos;s own page.
      </p>
    </div>
  );
}
