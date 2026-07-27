import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import { PageTransition } from '../../components/common/Motion';
import { Search, Trash, Download } from '../../components/common/Icons';
import { formatDate } from '../../utils/helpers';

export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = () =>
    api.get('/admin/users')
      .then(({ data }) => setUsers(data.users))
      .catch((e) => toast.error(errMsg(e)));

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!users) return [];
    const q = query.toLowerCase();
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone?.includes(q)
    );
  }, [users, query]);

  const remove = async () => {
    try {
      await api.delete(`/admin/users/${confirmDelete.id}`);
      toast.success('User deleted');
      setConfirmDelete(null);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  /** Export the filtered user list as a CSV report. */
  const exportCsv = () => {
    const rows = [
      ['ID', 'Name', 'Email', 'Phone', 'Blood Group', 'Joined'],
      ...filtered.map((u) => [u.id, u.name, u.email, u.phone, u.blood_group, formatDate(u.created_at)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c ?? ''}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: `users-report-${Date.now()}.csv`,
    });
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Users</h1>
          <p className="mt-1 text-sm text-zinc-500">{users?.length ?? '…'} registered users</p>
        </div>
        <button onClick={exportCsv} className="btn-ghost"><Download className="size-4" /> Export CSV</button>
      </div>

      <div className="relative mt-6 max-w-sm">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, email or phone…"
          className="input-field !pl-10"
        />
      </div>

      {!users ? (
        <Spinner label="Loading users…" />
      ) : (
        <div className="card mt-6 !p-0 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-xs uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Blood</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.map((u) => (
                <tr key={u.id} className="transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-primary-100 text-sm font-bold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                        {u.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs text-zinc-400">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-500">{u.phone || '—'}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-600 dark:bg-primary-900/30">
                      {u.blood_group || '—'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-500">{formatDate(u.created_at)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setConfirmDelete(u)}
                      aria-label={`Delete ${u.name}`}
                      className="rounded-lg p-2 text-zinc-400 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/30"
                    >
                      <Trash className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-zinc-400">No users match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete user?">
        <p className="text-sm text-zinc-500">
          <strong>{confirmDelete?.name}</strong> and all their contacts and alert history will be permanently deleted.
        </p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => setConfirmDelete(null)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={remove} className="btn-primary flex-1 !bg-danger hover:!bg-primary-900">Delete user</button>
        </div>
      </Modal>
    </PageTransition>
  );
}
