import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import { PageTransition } from '../../components/common/Motion';
import { Search, MapPin, Download } from '../../components/common/Icons';
import { formatDate, formatTime } from '../../utils/helpers';
import { mapUrl } from '../../services/hospitals';

export default function AdminAlerts() {
  const [alerts, setAlerts] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [dateFrom, setDateFrom] = useState('');

  useEffect(() => {
    api.get('/admin/alerts')
      .then(({ data }) => setAlerts(data.alerts))
      .catch((e) => toast.error(errMsg(e)));
  }, []);

  const filtered = useMemo(() => {
    if (!alerts) return [];
    return alerts.filter((a) => {
      const matchesStatus = status === 'all' || a.status === status;
      const matchesQuery = a.user_name?.toLowerCase().includes(query.toLowerCase());
      const matchesDate = !dateFrom || new Date(a.created_at) >= new Date(dateFrom);
      return matchesStatus && matchesQuery && matchesDate;
    });
  }, [alerts, query, status, dateFrom]);

  const exportCsv = () => {
    const rows = [
      ['ID', 'User', 'Date', 'Time', 'Latitude', 'Longitude', 'Status'],
      ...filtered.map((a) => [
        a.id, a.user_name, formatDate(a.created_at), formatTime(a.created_at),
        a.latitude, a.longitude, a.status,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c ?? ''}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: `alerts-report-${Date.now()}.csv`,
    });
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Emergency Alerts</h1>
          <p className="mt-1 text-sm text-zinc-500">{alerts?.length ?? '…'} alerts recorded platform-wide</p>
        </div>
        <button onClick={exportCsv} className="btn-ghost"><Download className="size-4" /> Export CSV</button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by user name…" className="input-field !pl-10"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field sm:w-40" aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="sent">Sent</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
        <input
          type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
          className="input-field sm:w-44" aria-label="Filter from date"
        />
      </div>

      {!alerts ? (
        <Spinner label="Loading alerts…" />
      ) : (
        <div className="card mt-6 !p-0 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-xs uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.map((a) => (
                <tr key={a.id} className="transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                  <td className="px-5 py-3.5 font-medium">{a.user_name}</td>
                  <td className="px-5 py-3.5 text-zinc-500">{formatDate(a.created_at)}</td>
                  <td className="px-5 py-3.5 text-zinc-500">{formatTime(a.created_at)}</td>
                  <td className="px-5 py-3.5">
                    <a
                      href={mapUrl(a.latitude, a.longitude)} target="_blank" rel="noreferrer"
                      className="flex items-center gap-1.5 text-primary-600 hover:underline"
                    >
                      <MapPin className="size-3.5" />
                      {Number(a.latitude).toFixed(3)}, {Number(a.longitude).toFixed(3)}
                    </a>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      a.status === 'sent'
                        ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                        : a.status === 'failed'
                          ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                    }`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-zinc-400">No alerts match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </PageTransition>
  );
}
