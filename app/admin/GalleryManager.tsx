'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Images, Pencil, Plus, Trash2 } from 'lucide-react';
import type { AdminPhoto } from '../lib/types';
import { api, compressImage, errorMessage, jsonRequest, type Notify } from './helpers';
import { useConfirm } from './Confirm';
import Drawer from './Drawer';
import ImagePicker from './ImagePicker';
import { Badge, Button, EmptyState, Field, inputClass, PageHeader, Skeleton } from './ui';

export default function GalleryManager({ notify }: { notify: Notify }) {
  const confirm = useConfirm();
  const [rows, setRows] = useState<AdminPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPhoto | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const [saving, setSaving] = useState(false);

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const reload = useCallback(async () => {
    try {
      setRows(await api<AdminPhoto[]>('/api/admin/gallery'));
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
    setLoading(false);
  }, [notify]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const openAdd = () => {
    setEditing(null);
    setFile(null);
    setCaption('');
    setError(null);
    setPickerKey((k) => k + 1);
    setDrawerOpen(true);
  };

  const openEdit = (row: AdminPhoto) => {
    setEditing(row);
    setFile(null);
    setCaption(row.caption);
    setError(null);
    setDrawerOpen(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing && !file) return setError('Choose a photo first.');
    if (!caption.trim()) return setError('Add a short caption.');
    setError(null);

    const wasEditing = editing !== null;
    setSaving(true);
    try {
      if (editing) {
        await api('/api/admin/gallery', jsonRequest('PATCH', { id: editing.id, caption: caption.trim() }));
      } else if (file) {
        const form = new FormData();
        form.append('file', await compressImage(file), 'photo.webp');
        form.append('caption', caption.trim());
        await api('/api/admin/gallery', { method: 'POST', body: form });
      }
      setDrawerOpen(false);
      await reload();
      notify(wasEditing ? 'Caption updated.' : 'Photo added.');
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: AdminPhoto) => {
    const ok = await confirm({
      title: 'Delete this photo?',
      description: `“${row.caption || 'Untitled'}” will be removed from your gallery. This can’t be undone.`,
      confirmLabel: 'Delete photo',
    });
    if (!ok) return;

    setBusy(true);
    try {
      await api('/api/admin/gallery', jsonRequest('DELETE', { id: row.id }));
      await reload();
      notify('Photo deleted.');
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const reorder = async (from: number, to: number) => {
    if (from === to || to < 0 || to >= rows.length) return;
    const next = [...rows];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setRows(next);
    try {
      await api('/api/admin/gallery', jsonRequest('PATCH', { order: next.map((r) => r.id) }));
    } catch (err) {
      notify(errorMessage(err), 'error');
      await reload();
    }
  };

  const importExisting = async () => {
    setBusy(true);
    try {
      await api('/api/admin/import', jsonRequest('POST', { what: 'gallery' }));
      await reload();
      notify('Photos imported. You can now manage them here.');
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Gallery"
        description="The “Beyond the code” photos on your site. A few professional photos work best."
        action={
          <Button variant="primary" onClick={openAdd}>
            <Plus size={16} /> Add photo
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" role="status" aria-label="Loading photos">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-[4/5] w-full rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Images size={18} />}
          title="No photos saved yet"
          description="Your site is showing its built-in photo. Import it to manage it here. Do this before adding a new one, so it stays on your site."
          action={
            <Button variant="primary" loading={busy} onClick={importExisting}>
              Import current photos
            </Button>
          }
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            Drag photos to change the order, or use the arrows. The first photo is shown largest on your site.
          </p>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {rows.map((row, i) => (
              <li
                key={row.id}
                draggable
                onDragStart={() => setDragIndex(i)}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverIndex(i);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null) void reorder(dragIndex, i);
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                className={`overflow-hidden rounded-xl border bg-panel/70 transition-all ${
                  overIndex === i && dragIndex !== null && dragIndex !== i ? 'border-accent ring-2 ring-accent/30' : 'border-line'
                } ${dragIndex === i ? 'opacity-40' : ''}`}
              >
                <div className="relative aspect-[4/5] cursor-grab bg-white/[0.03] active:cursor-grabbing">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={row.src} alt={row.alt ?? row.caption} draggable={false} className="h-full w-full object-cover object-top" />
                  {i === 0 && (
                    <span className="absolute left-2 top-2">
                      <Badge tone="accent">Featured</Badge>
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-snug text-off">{row.caption || 'No caption'}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Move earlier"
                        title="Move earlier"
                        disabled={i === 0}
                        onClick={() => void reorder(i, i - 1)}
                      >
                        <ChevronLeft size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Move later"
                        title="Move later"
                        disabled={i === rows.length - 1}
                        onClick={() => void reorder(i, i + 1)}
                      >
                        <ChevronRight size={16} />
                      </Button>
                    </div>
                    <div className="flex">
                      <Button variant="ghost" size="icon" aria-label="Edit caption" title="Edit caption" onClick={() => openEdit(row)}>
                        <Pencil size={15} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete photo"
                        title="Delete"
                        disabled={busy}
                        onClick={() => void remove(row)}
                        className="hover:bg-red-400/10! hover:text-red-300!"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => !saving && setDrawerOpen(false)}
        title={editing ? 'Edit caption' : 'Add photo'}
        description={
          editing
            ? undefined
            : rows.length === 0
              ? 'Tip: import your current photos first, or this one will replace them on your site.'
              : 'Photos are resized automatically.'
        }
        footer={
          <>
            <Button onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="photo-form" variant="primary" loading={saving}>
              {saving ? 'Saving…' : editing ? 'Save caption' : 'Add photo'}
            </Button>
          </>
        }
      >
        <form id="photo-form" onSubmit={save} className="space-y-6" noValidate>
          {editing ? (
            <div className="mx-auto w-48 overflow-hidden rounded-xl border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={editing.src} alt={editing.alt ?? editing.caption} className="aspect-[4/5] w-full object-cover object-top" />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[16rem]">
              <ImagePicker key={pickerKey} onChange={setFile} shape="portrait" />
            </div>
          )}

          <Field label="Caption" error={error ?? undefined} hint={`${caption.length}/120. Shown under the photo, e.g. “Graduation — BS Information Technology, 2026”.`}>
            <input
              value={caption}
              onChange={(e) => {
                setCaption(e.target.value);
                setError(null);
              }}
              maxLength={120}
              placeholder="What is this photo about?"
              aria-invalid={error ? true : undefined}
              className={inputClass}
            />
          </Field>
        </form>
      </Drawer>
    </>
  );
}
