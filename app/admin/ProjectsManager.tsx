'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Briefcase, ExternalLink, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { AdminProject } from '../lib/types';
import { api, compressImage, errorMessage, formatDate, isHttpUrl, jsonRequest, type Notify } from './helpers';
import { useConfirm } from './Confirm';
import Drawer from './Drawer';
import ExtraImages from './ExtraImages';
import ImagePicker from './ImagePicker';
import StatusBadge from '../components/StatusBadge';
import { Badge, Button, EmptyState, Field, inputClass, PageHeader, Skeleton, Switch } from './ui';

type Status = AdminProject['status'];

interface FormState {
  title: string;
  category: string;
  status: Status;
  client: string;
  description: string;
  details: string;
  features: string;
  tags: string;
  date: string;
  role: string;
  live_url: string;
  code_url: string;
  image_position: 'top' | 'center' | 'bottom';
  visible: boolean;
}

type Errors = Partial<Record<'title' | 'category' | 'description' | 'live_url' | 'code_url' | 'date', string>>;

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = (): FormState => ({
  title: '',
  category: '',
  status: 'completed',
  client: '',
  description: '',
  details: '',
  features: '',
  tags: '',
  date: today(),
  role: '',
  live_url: '',
  code_url: '',
  image_position: 'top',
  visible: true,
});

const defaultCategories = ['Client Work', 'Company Work', 'Internship', 'Capstone', 'Academic', 'Personal'];

const statusOptions: { value: Status; label: string }[] = [
  { value: 'live', label: 'Live: running for real users' },
  { value: 'completed', label: 'Completed: finished, not online' },
  { value: 'in_progress', label: 'In progress: still being built' },
  { value: 'archived', label: 'Archived: old or no longer running' },
];

const positions = [
  { value: 'top', label: 'Top' },
  { value: 'center', label: 'Center' },
  { value: 'bottom', label: 'Bottom' },
] as const;

const parseTags = (value: string) => Array.from(new Set(value.split(',').map((t) => t.trim()).filter(Boolean)));

export default function ProjectsManager({ notify }: { notify: Notify }) {
  const confirm = useConfirm();
  const [rows, setRows] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [file, setFile] = useState<File | null>(null);
  const [keepExtra, setKeepExtra] = useState<number[]>([]);
  const [newExtras, setNewExtras] = useState<File[]>([]);
  const [pickerKey, setPickerKey] = useState(0);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    try {
      setRows(await api<AdminProject[]>('/api/admin/projects'));
    } catch (error) {
      notify(errorMessage(error), 'error');
    }
    setLoading(false);
  }, [notify]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const categories = useMemo(() => Array.from(new Set([...defaultCategories, ...rows.map((r) => r.category)])), [rows]);

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => [r.title, r.category, r.role ?? '', r.client ?? '', ...r.tags].join(' ').toLowerCase().includes(q));
  }, [rows, query]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const resetFiles = () => {
    setFile(null);
    setNewExtras([]);
    setPickerKey((k) => k + 1);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm());
    setErrors({});
    setKeepExtra([]);
    resetFiles();
    setDrawerOpen(true);
  };

  const openEdit = (row: AdminProject) => {
    setEditing(row);
    setForm({
      title: row.title,
      category: row.category,
      status: row.status,
      client: row.client ?? '',
      description: row.description,
      details: row.details ?? '',
      features: row.features.join('\n'),
      tags: row.tags.join(', '),
      date: row.date,
      role: row.role ?? '',
      live_url: row.liveUrl ?? '',
      code_url: row.codeUrl ?? '',
      image_position: row.imagePosition,
      visible: row.visible,
    });
    setErrors({});
    setKeepExtra(row.gallery.map((g) => g.id));
    resetFiles();
    setDrawerOpen(true);
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!form.title.trim()) next.title = 'Enter a title.';
    if (!form.category.trim()) next.category = 'Choose or type a category.';
    if (!form.description.trim()) next.description = 'Add a short description.';
    if (!form.date) next.date = 'Choose a date.';
    if (form.live_url.trim() && !isHttpUrl(form.live_url.trim())) next.live_url = 'Start the link with http:// or https://';
    if (form.code_url.trim() && !isHttpUrl(form.code_url.trim())) next.code_url = 'Start the link with http:// or https://';
    return next;
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const wasEditing = editing !== null;
    setSaving(true);
    try {
      const body = new FormData();
      if (editing) body.append('id', String(editing.id));
      body.append('title', form.title);
      body.append('category', form.category);
      body.append('status', form.status);
      body.append('client', form.client);
      body.append('description', form.description);
      body.append('details', form.details);
      body.append('features', form.features);
      body.append('tags', form.tags);
      body.append('date', form.date);
      body.append('role', form.role);
      body.append('live_url', form.live_url.trim());
      body.append('code_url', form.code_url.trim());
      body.append('image_position', form.image_position);
      body.append('visible', form.visible ? '1' : '0');
      body.append('keep_extra', JSON.stringify(keepExtra));
      if (file) body.append('file', await compressImage(file, 1400), 'screenshot.webp');
      for (const extra of newExtras) body.append('extras', await compressImage(extra, 1400), 'extra.webp');

      await api('/api/admin/projects', { method: wasEditing ? 'PUT' : 'POST', body });
      setDrawerOpen(false);
      await reload();
      notify(wasEditing ? 'Project updated.' : 'Project added.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisible = async (row: AdminProject) => {
    const next = !row.visible;
    setRows((list) => list.map((r) => (r.id === row.id ? { ...r, visible: next } : r)));
    try {
      await api('/api/admin/projects', jsonRequest('PATCH', { id: row.id, visible: next }));
      notify(next ? `“${row.title}” is now shown on your site.` : `“${row.title}” is now hidden from your site.`);
    } catch (error) {
      notify(errorMessage(error), 'error');
      await reload();
    }
  };

  const remove = async (row: AdminProject) => {
    const ok = await confirm({
      title: `Delete “${row.title}”?`,
      description: 'It will be removed from your portfolio right away. This can’t be undone. To keep it but hide it, use the eye button instead.',
      confirmLabel: 'Delete project',
    });
    if (!ok) return;

    setBusy(true);
    try {
      await api('/api/admin/projects', jsonRequest('DELETE', { id: row.id }));
      await reload();
      notify('Project deleted.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const importExisting = async () => {
    setBusy(true);
    try {
      await api('/api/admin/import', jsonRequest('POST', { what: 'projects' }));
      await reload();
      notify('Projects imported. You can now edit them here.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const tagPreview = parseTags(form.tags);
  const hiddenCount = rows.filter((r) => !r.visible).length;

  return (
    <>
      <PageHeader
        title="Projects"
        description="Your home page shows Live and Completed projects. The Projects page shows everything that isn’t hidden."
        action={
          <Button variant="primary" onClick={openAdd}>
            <Plus size={16} /> Add project
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3" role="status" aria-label="Loading projects">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[72px] w-full rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Briefcase size={18} />}
          title="No projects saved yet"
          description="Your site is showing its built-in project list. Import it to edit those projects here. Do this before adding a new one, so the existing projects stay on your site."
          action={
            <Button variant="primary" loading={busy} onClick={importExisting}>
              Import current projects
            </Button>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-xs">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects"
                aria-label="Search projects"
                className={`${inputClass} pl-9`}
              />
            </div>
            <p className="text-sm text-muted" aria-live="polite">
              {query ? `${visibleRows.length} of ${rows.length}` : `${rows.length} project${rows.length === 1 ? '' : 's'}`}
              {hiddenCount > 0 && !query && ` · ${hiddenCount} hidden`}
            </p>
          </div>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={<Search size={18} />}
              title="No matching projects"
              description={`Nothing matches “${query}”. Try a different word.`}
              action={<Button onClick={() => setQuery('')}>Clear search</Button>}
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-line bg-panel/70">
              <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_7rem_6.5rem_9rem] gap-4 border-b border-line px-5 py-3 text-xs font-medium text-faint lg:grid">
                <span>Project</span>
                <span>Category</span>
                <span>Status</span>
                <span>Date</span>
                <span className="text-right">Actions</span>
              </div>

              <ul className="divide-y divide-line">
                {visibleRows.map((row) => (
                  <li
                    key={row.id}
                    className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-white/[0.025] lg:grid-cols-[minmax(0,2.2fr)_1fr_7rem_6.5rem_9rem] lg:px-5 ${
                      row.visible ? '' : 'opacity-60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {row.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={row.image} alt="" className="h-11 w-16 shrink-0 rounded-md border border-line object-cover object-top" />
                      ) : (
                        <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-md border border-dashed border-line text-faint">
                          <Briefcase size={15} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-off">{row.title}</p>
                        <p className="truncate text-xs text-faint">{row.client ?? row.role ?? row.tags.slice(0, 3).join(', ')}</p>
                        <p className="mt-1.5 flex flex-wrap items-center gap-2 lg:hidden">
                          <StatusBadge status={row.status} />
                          {!row.visible && <Badge>Hidden</Badge>}
                          <span className="text-xs tabular-nums text-muted">{formatDate(row.date)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="hidden lg:block">
                      <Badge>{row.category}</Badge>
                    </div>
                    <div className="hidden items-center gap-2 lg:flex">
                      <StatusBadge status={row.status} />
                    </div>
                    <p className="hidden text-sm tabular-nums text-muted lg:block">
                      {formatDate(row.date)}
                      {!row.visible && <span className="mt-1 block text-xs text-faint">Hidden</span>}
                    </p>

                    <div className="flex items-center justify-end gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={row.visible ? `Hide ${row.title} from your site` : `Show ${row.title} on your site`}
                        title={row.visible ? 'Hide from site' : 'Show on site'}
                        onClick={() => void toggleVisible(row)}
                      >
                        {row.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                      </Button>
                      {row.liveUrl && (
                        <a
                          href={row.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${row.title} live site`}
                          title="Open live site"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-white/[0.07] hover:text-off"
                        >
                          <ExternalLink size={15} />
                        </a>
                      )}
                      <Button variant="ghost" size="icon" aria-label={`Edit ${row.title}`} title="Edit" onClick={() => openEdit(row)}>
                        <Pencil size={15} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${row.title}`}
                        title="Delete"
                        disabled={busy}
                        onClick={() => void remove(row)}
                        className="hover:bg-red-400/10! hover:text-red-300!"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      <Drawer
        size="lg"
        open={drawerOpen}
        onClose={() => !saving && setDrawerOpen(false)}
        title={editing ? 'Edit project' : 'Add project'}
        description={
          editing
            ? editing.title
            : rows.length === 0
              ? 'Tip: import your current projects first, or this one will replace them on your site.'
              : 'Fill in the details. You can edit them again later.'
        }
        footer={
          <>
            <Button onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="project-form" variant="primary" loading={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add project'}
            </Button>
          </>
        }
      >
        <form id="project-form" onSubmit={save} className="space-y-9" noValidate>
          <fieldset className="space-y-5">
            <legend className="mb-4 text-sm font-semibold text-off">Basics</legend>
            <Field label="Title" error={errors.title}>
              <input
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                maxLength={120}
                aria-invalid={errors.title ? true : undefined}
                className={inputClass}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Category" error={errors.category} hint="Visitors can filter by category.">
                <input
                  value={form.category}
                  onChange={(e) => set('category', e.target.value)}
                  list="project-categories"
                  maxLength={60}
                  aria-invalid={errors.category ? true : undefined}
                  className={inputClass}
                />
                <datalist id="project-categories">
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>
              <Field label="Status" hint="Live and Completed projects appear on your home page.">
                <select
                  value={form.status}
                  onChange={(e) => set('status', e.target.value as Status)}
                  className={`${inputClass} scheme-dark`}
                >
                  {statusOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Short description" error={errors.description} hint={`${form.description.length}/600. Shown on the project card.`}>
              <textarea
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                rows={3}
                maxLength={600}
                aria-invalid={errors.description ? true : undefined}
                className={inputClass}
              />
            </Field>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-1 text-sm font-semibold text-off">Project page</legend>
            <p className="-mt-0.5 mb-3 text-xs leading-relaxed text-faint">Shown when a visitor opens the project. All optional.</p>
            <Field label="Overview" optional hint={`${form.details.length}/4000. Leave a blank line between paragraphs.`}>
              <textarea
                value={form.details}
                onChange={(e) => set('details', e.target.value)}
                rows={6}
                maxLength={4000}
                placeholder="What problem it solves, how it works, and what you did."
                className={inputClass}
              />
            </Field>
            <Field label="Key features" optional hint="One feature per line, up to 12.">
              <textarea
                value={form.features}
                onChange={(e) => set('features', e.target.value)}
                rows={5}
                placeholder={'Role-based dashboards\nTicket assignment\nReports'}
                className={inputClass}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Built for" optional hint="e.g. JMS One IT, or a client name.">
                <input value={form.client} onChange={(e) => set('client', e.target.value)} maxLength={120} className={inputClass} />
              </Field>
              <Field label="Your role" optional hint="e.g. Developer — built and deployed">
                <input value={form.role} onChange={(e) => set('role', e.target.value)} maxLength={120} className={inputClass} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-4 text-sm font-semibold text-off">Details</legend>
            <Field label="Technologies" hint="Separate with commas, e.g. Laravel, PHP, MySQL.">
              <input value={form.tags} onChange={(e) => set('tags', e.target.value)} className={inputClass} />
              {tagPreview.length > 0 && (
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {tagPreview.map((t) => (
                    <Badge key={t} tone="accent">
                      {t}
                    </Badge>
                  ))}
                </span>
              )}
            </Field>
            <Field label="Date" error={errors.date} hint="Sets the order on your site, newest first.">
              <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} className={`${inputClass} scheme-dark sm:max-w-[12rem]`} />
            </Field>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-4 text-sm font-semibold text-off">Links</legend>
            <Field label="Live site" optional error={errors.live_url}>
              <input
                value={form.live_url}
                onChange={(e) => set('live_url', e.target.value)}
                placeholder="https://"
                inputMode="url"
                aria-invalid={errors.live_url ? true : undefined}
                className={inputClass}
              />
            </Field>
            <Field label="Source code" optional error={errors.code_url}>
              <input
                value={form.code_url}
                onChange={(e) => set('code_url', e.target.value)}
                placeholder="https://github.com/"
                inputMode="url"
                aria-invalid={errors.code_url ? true : undefined}
                className={inputClass}
              />
            </Field>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-4 text-sm font-semibold text-off">Screenshots</legend>
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-off/90">Main screenshot</p>
              <ImagePicker key={pickerKey} onChange={setFile} currentUrl={editing?.image} position={form.image_position} />
            </div>
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-off/90">Crop from</p>
              <div role="radiogroup" aria-label="Crop from" className="inline-flex rounded-lg border border-line bg-white/[0.03] p-0.5">
                {positions.map((p) => {
                  const selected = form.image_position === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => set('image_position', p.value)}
                      className={`rounded-md px-4 py-1.5 text-sm transition-colors ${selected ? 'bg-white/[0.12] text-off' : 'text-muted hover:text-off'}`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs text-faint">Which part of a tall screenshot stays visible on the card.</p>
            </div>
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-off/90">More screenshots</p>
              <ExtraImages
                key={pickerKey}
                existing={editing?.gallery ?? []}
                keep={keepExtra}
                onKeepChange={setKeepExtra}
                files={newExtras}
                onFilesChange={setNewExtras}
              />
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-4 text-sm font-semibold text-off">Visibility</legend>
            <Switch
              checked={form.visible}
              onChange={(v) => set('visible', v)}
              label="Show on my site"
              description="Turn this off to hide the project without deleting it."
            />
          </fieldset>
        </form>
      </Drawer>
    </>
  );
}
