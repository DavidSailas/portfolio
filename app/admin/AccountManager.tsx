'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { AdminUser } from '../lib/types';
import { api, errorMessage, formatDate, jsonRequest, type Notify } from './helpers';
import { useConfirm } from './Confirm';
import Drawer from './Drawer';
import { Badge, Button, Field, inputClass, PageHeader, SectionCard, Skeleton } from './ui';

const MIN_LENGTH = 10;

function Rule({ met, children }: { met: boolean; children: string }) {
  return (
    <li className={`flex items-center gap-2 text-xs ${met ? 'text-emerald-300' : 'text-faint'}`}>
      <span
        aria-hidden="true"
        className={`flex h-4 w-4 items-center justify-center rounded-full border ${met ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-line'}`}
      >
        {met && <Check size={10} />}
      </span>
      {children}
    </li>
  );
}

export default function AccountManager({ notify }: { notify: Notify }) {
  const confirm = useConfirm();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changing, setChanging] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [adding, setAdding] = useState(false);

  const reload = useCallback(async () => {
    try {
      setUsers(await api<AdminUser[]>('/api/admin/account'));
    } catch (error) {
      notify(errorMessage(error), 'error');
    }
    setLoading(false);
  }, [notify]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const longEnough = newPassword.length >= MIN_LENGTH;
  const matches = confirmPassword.length > 0 && newPassword === confirmPassword;
  const canChange = Boolean(currentPassword) && longEnough && matches;

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!canChange) return;
    setChanging(true);
    try {
      await api('/api/admin/account', jsonRequest('PUT', { currentPassword, newPassword }));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('Password changed.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setChanging(false);
    }
  };

  const openAdd = () => {
    setNewEmail('');
    setNewAdminPassword('');
    setDrawerOpen(true);
  };

  const addAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return notify('Enter an email address.', 'error');
    if (newAdminPassword.length < MIN_LENGTH) return notify(`Use at least ${MIN_LENGTH} characters for the password.`, 'error');

    setAdding(true);
    try {
      await api('/api/admin/account', jsonRequest('POST', { email: newEmail, password: newAdminPassword }));
      setDrawerOpen(false);
      await reload();
      notify('Admin added.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setAdding(false);
    }
  };

  const remove = async (user: AdminUser) => {
    const ok = await confirm({
      title: 'Delete this admin?',
      description: `${user.email} will lose access to this admin right away.`,
      confirmLabel: 'Delete admin',
    });
    if (!ok) return;

    setBusy(true);
    try {
      await api('/api/admin/account', jsonRequest('DELETE', { id: user.id }));
      await reload();
      notify('Admin deleted.');
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Account" description="Your password, and who else can sign in to manage this site." />

      <div className="space-y-6">
        <SectionCard title="Password" description="Use a long password you don’t use anywhere else.">
          <form onSubmit={changePassword} className="max-w-md space-y-5">
            <Field label="Current password">
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="New password">
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Confirm new password">
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
              />
            </Field>
            <ul className="space-y-1.5" aria-label="Password requirements">
              <Rule met={longEnough}>{`At least ${MIN_LENGTH} characters`}</Rule>
              <Rule met={matches}>Both new passwords match</Rule>
            </ul>
            <Button type="submit" variant="primary" loading={changing} disabled={!canChange}>
              {changing ? 'Saving…' : 'Change password'}
            </Button>
          </form>
        </SectionCard>

        <SectionCard
          title="Admins"
          description="Everyone listed here can sign in and edit the whole site. Only add people you trust."
          action={
            <Button onClick={openAdd}>
              <Plus size={16} /> Add admin
            </Button>
          }
        >
          {loading ? (
            <div className="space-y-3" role="status" aria-label="Loading admins">
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
            </div>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {users.map((user) => (
                <li key={user.id} className="flex items-center gap-4 py-3.5">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white/[0.05] text-sm font-medium uppercase text-off"
                  >
                    {user.email.charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm text-off">
                      <span className="truncate">{user.email}</span>
                      {user.isYou && <Badge tone="accent">You</Badge>}
                    </p>
                    <p className="mt-0.5 text-xs text-faint">
                      {user.lastLoginAt ? `Last signed in ${formatDate(user.lastLoginAt)}` : 'Has not signed in yet'}
                    </p>
                  </div>
                  {!user.isYou && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete admin ${user.email}`}
                      title="Delete"
                      disabled={busy}
                      onClick={() => void remove(user)}
                      className="hover:bg-red-400/10! hover:text-red-300!"
                    >
                      <Trash2 size={15} />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => !adding && setDrawerOpen(false)}
        title="Add admin"
        description="They can change their password after signing in."
        footer={
          <>
            <Button onClick={() => setDrawerOpen(false)} disabled={adding}>
              Cancel
            </Button>
            <Button type="submit" form="admin-form" variant="primary" loading={adding}>
              {adding ? 'Adding…' : 'Add admin'}
            </Button>
          </>
        }
      >
        <form id="admin-form" onSubmit={addAdmin} className="space-y-5" noValidate>
          <Field label="Email">
            <input type="email" autoComplete="off" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Temporary password" hint={`At least ${MIN_LENGTH} characters. Share it with them privately.`}>
            <input
              type="password"
              autoComplete="new-password"
              value={newAdminPassword}
              onChange={(e) => setNewAdminPassword(e.target.value)}
              className={inputClass}
            />
          </Field>
        </form>
      </Drawer>
    </>
  );
}
