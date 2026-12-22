'use client';

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { formatBytes } from './helpers';

interface ImagePickerProps {
  /** Called with the chosen file (or null when cleared). */
  onChange: (file: File | null) => void;
  /** Image already saved for this item, shown until a new file is chosen. */
  currentUrl?: string | null;
  /** Shape of the preview area. */
  shape?: 'wide' | 'portrait';
  /** Which part of the image stays visible when it is cropped. */
  position?: 'top' | 'center' | 'bottom';
}

const MAX_MB = 15;
const positionClass = { top: 'object-top', center: 'object-center', bottom: 'object-bottom' } as const;

/** Drag-and-drop image chooser with a live preview. Remount it (change `key`) to reset it. */
export default function ImagePicker({ onChange, currentUrl, shape = 'wide', position = 'top' }: ImagePickerProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const choose = (file: File | null) => {
    setError(null);
    if (file) {
      if (!file.type.startsWith('image/')) return setError('Choose an image file (JPG, PNG or WebP).');
      if (file.size > MAX_MB * 1024 * 1024) return setError(`That image is larger than ${MAX_MB} MB.`);
    }
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const next = file ? URL.createObjectURL(file) : null;
    previewRef.current = next;
    setPreview(next);
    setFileInfo(file ? { name: file.name, size: file.size } : null);
    onChange(file);
    if (!file && inputRef.current) inputRef.current.value = '';
  };

  const onInput = (e: ChangeEvent<HTMLInputElement>) => choose(e.target.files?.[0] ?? null);

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    choose(e.dataTransfer.files?.[0] ?? null);
  };

  const shown = preview ?? currentUrl ?? null;
  const aspect = shape === 'portrait' ? 'aspect-[4/5]' : 'aspect-[16/10]';

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`group relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed transition-colors focus-within:border-accent/70 ${aspect} ${
          dragging ? 'border-accent bg-accent/10' : 'border-white/15 bg-white/[0.02] hover:border-white/30'
        }`}
      >
        {shown ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shown} alt="Preview" className={`absolute inset-0 h-full w-full object-cover ${positionClass[position]}`} />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-10 text-sm text-off opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              Click or drop to replace
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center px-6 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/[0.04] text-muted">
              <ImagePlus size={18} />
            </span>
            <span className="mt-3 text-sm font-medium text-off">Drop an image here, or browse</span>
            <span className="mt-1 text-xs text-faint">JPG, PNG or WebP. It is resized automatically.</span>
          </span>
        )}
        <input ref={inputRef} type="file" accept="image/*" onChange={onInput} className="sr-only" />
      </label>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {error}
        </p>
      )}

      {fileInfo && (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-line bg-white/[0.03] px-3 py-2 text-xs text-muted">
          <span className="min-w-0 truncate">
            {fileInfo.name} <span className="text-faint">({formatBytes(fileInfo.size)})</span>
          </span>
          <button
            type="button"
            onClick={() => choose(null)}
            aria-label="Remove chosen image"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-white/[0.08] hover:text-off"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
