import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { formatDate, formatTime } from '../utils/helpers';
import { mapUrl } from '../services/hospitals';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';
import { PageTransition } from '../components/common/Motion';
import { Search, Trash, MapPin, Eye, History } from '../components/common/Icons';

const STATUS_STYLES = {
  sent: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  failed: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function AlertHistoryPage() {
  const [alerts, setAlerts] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [detail, setDetail] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 8;

  const load = () =>
    api.get('/alerts')
      .then(({ data }) => setAlerts(data.alerts))
      .catch((e) => toast.error(errMsg(e)));

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!alerts) return [];
    return alerts.filter((a) => {
      const matchesStatus = status === 'all' || a.status === status;
      const text = `${formatDate(a.created_at)} ${a.latitude} ${a.longitude}`.toLowerCase();
      return matchesStatus && text.includes(query.toLowerCase());
    });
  }, [alerts, query, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  const remove = async () => {
    try {
      await api.delete(`/alerts/${confirmDelete.id}`);
      toast.success('Alert record deleted');
      setConfirmDelete(null);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <PageTransition>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Alert History</h1>
      <p className="mt-1 text-sm text-zinc-500">Every SOS you've triggered, with time, location and delivery status.</p>

      {/* Search + filter */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search by date or coordinates…"
            className="input-field !pl-10"
          />
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="input-field sm:w-44"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="sent">Sent</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {!alerts ? (
        <Spinner label="Loading history…" />
      ) : filtered.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center py-14 text-center">
          <span className="mb-4 grid size-14 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/30">
            <History className="size-7" />
          </span>
          <h3 className="font-display font-bold">No alerts found</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {alerts.length === 0 ? "You haven't triggered any emergency alerts. That's good news!" : 'Try changing your search or filter.'}
          </p>
        </div>
      ) : (
        <>
          <div className="card mt-6 !p-0 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 text-xs uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Time</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {pageItems.map((a) => (
                  <tr key={a.id} className="transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <td className="px-5 py-3.5 font-medium">{formatDate(a.created_at)}</td>
                    <td className="px-5 py-3.5 text-zinc-500">{formatTime(a.created_at)}</td>
                    <td className="px-5 py-3.5">
                      <a
                        href={mapUrl(a.latitude, a.longitude)}
                        target="_blank" rel="noreferrer"
                        className="flex items-center gap-1.5 text-primary-600 hover:underline"
                      >
                        <MapPin className="size-3.5" />
                        {Number(a.latitude).toFixed(4)}, {Number(a.longitude).toFixed(4)}
                      </a>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[a.status] || STATUS_STYLES.pending}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setDetail(a)} aria-label="View details" className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800">
                          <Eye className="size-4" />
                        </button>
                        <button onClick={() => setConfirmDelete(a)} aria-label="Delete record" className="rounded-lg p-2 text-zinc-400 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/30">
                          <Trash className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`size-9 rounded-lg text-sm font-medium transition ${
                    p === page ? 'bg-primary-600 text-white' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Detail modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title="Alert details">
        {detail && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-zinc-400">Alert ID</dt><dd className="font-medium">#{detail.id}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-400">Date</dt><dd className="font-medium">{formatDate(detail.created_at)}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-400">Time</dt><dd className="font-medium">{formatTime(detail.created_at)}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-400">Latitude</dt><dd className="font-medium">{detail.latitude}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-400">Longitude</dt><dd className="font-medium">{detail.longitude}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-400">Status</dt>
              <dd><span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[detail.status]}`}>{detail.status}</span></dd>
            </div>
            <a href={mapUrl(detail.latitude, detail.longitude)} target="_blank" rel="noreferrer" className="btn-primary mt-2 w-full">
              <MapPin className="size-4" /> View on map
            </a>
          </dl>
        )}
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete this record?">
        <p className="text-sm text-zinc-500">This alert record will be permanently removed from your history.</p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => setConfirmDelete(null)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={remove} className="btn-primary flex-1 !bg-danger hover:!bg-primary-900">Delete</button>
        </div>
      </Modal>
    </PageTransition>
  );
}
