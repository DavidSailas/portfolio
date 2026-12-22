'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Quote, Trash2 } from 'lucide-react';
import type { AdminTestimonial } from '../lib/types';
import { api, errorMessage, jsonRequest, type Notify } from './helpers';
import { useConfirm } from './Confirm';
import Drawer from './Drawer';
import { Button, EmptyState, Field, inputClass, PageHeader, Skeleton } from './ui';

const emptyForm = { quote: '', name: '', title: '' };
type Errors = Partial<Record<'quote' | 'name', string>>;

export default function TestimonialsManager({ notify }: { notify: Notify }) {
  const confirm = useConfirm();
  const [rows, setRows] = useState<AdminTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTestimonial | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    try {
      setRows(await api<AdminTestimonial[]>('/api/admin/testimonials'));
    } catch (error) {
      notify(errorMessage(error), 'error');
    }
    setLoading(false);
  }, [notify]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const set = (key: keyof typeof emptyForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key === 'quote' || key === 'name') setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (row: AdminTestimonial) => {
    setEditing(row);
    setForm({ quote: row.quote, name: row.name, title: row.title });
    setErrors({});
    setDrawerOpen(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    if (!form.quote.trim()) found.quote = 'Add what the person said.';
    if (!form.name.trim()) found.name = 'Add the person’s name.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const wasEditing = editing !== null;
    setSaving(true);
    try {
      await api(
        '/api/admin/testimonials',
        wasEditing ? jsonRequest('PUT', { id: editing.id, ...form }) : jsonRequest('POST', form),
      );
      setDrawerOpen(false);
      await reload();
      notify(wasEditing ? 'Testimonial updated.' : 'Testimonial added.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: AdminTestimonial) => {
    const ok = await confirm({
      title: 'Delete this testimonial?',
      description: `The quote from ${row.name} will be removed from your site. This can’t be undone.`,
      confirmLabel: 'Delete testimonial',
    });
    if (!ok) return;

    setBusy(true);
    try {
      await api('/api/admin/testimonials', jsonRequest('DELETE', { id: row.id }));
      await reload();
      notify('Testimonial deleted.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Short quotes from people you have worked with. This section stays hidden on your site until you add one."
        action={
          <Button variant="primary" onClick={openAdd}>
            <Plus size={16} /> Add testimonial
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading testimonials">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Quote size={18} />}
          title="No testimonials yet"
          description="Ask a manager, client or teacher for one or two sentences about working with you, then add it here with their permission."
          action={
            <Button variant="primary" onClick={openAdd}>
              <Plus size={16} /> Add testimonial
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-col rounded-xl border border-line bg-panel/70 p-5">
              <Quote size={18} className="text-accent/70" aria-hidden="true" />
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-off/90">{row.quote}</blockquote>
              <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-off">{row.name}</p>
                  {row.title && <p className="truncate text-xs text-muted">{row.title}</p>}
                </div>
                <div className="flex shrink-0">
                  <Button variant="ghost" size="icon" aria-label={`Edit testimonial from ${row.name}`} title="Edit" onClick={() => openEdit(row)}>
                    <Pencil size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete testimonial from ${row.name}`}
                    title="Delete"
                    disabled={busy}
                    onClick={() => void remove(row)}
                    className="hover:bg-red-400/10! hover:text-red-300!"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => !saving && setDrawerOpen(false)}
        title={editing ? 'Edit testimonial' : 'Add testimonial'}
        description="Only add real quotes, and ask the person first."
        footer={
          <>
            <Button onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="testimonial-form" variant="primary" loading={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add testimonial'}
            </Button>
          </>
        }
      >
        <form id="testimonial-form" onSubmit={save} className="space-y-5" noValidate>
          <Field label="Quote" error={errors.quote} hint={`${form.quote.length}/400`}>
            <textarea
              value={form.quote}
              onChange={(e) => set('quote', e.target.value)}
              rows={5}
              maxLength={400}
              aria-invalid={errors.quote ? true : undefined}
              className={inputClass}
            />
          </Field>
          <Field label="Name" error={errors.name}>
            <input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              maxLength={120}
              aria-invalid={errors.name ? true : undefined}
              className={inputClass}
            />
          </Field>
          <Field label="Role and company" optional hint="e.g. Operations Manager, JMS One IT">
            <input value={form.title} onChange={(e) => set('title', e.target.value)} maxLength={160} className={inputClass} />
          </Field>
        </form>
      </Drawer>
    </>
  );
}
