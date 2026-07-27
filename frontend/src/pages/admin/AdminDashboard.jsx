import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import CountingNumber from '../../components/ui/CountingNumber';
import SpotlightCard from '../../components/ui/SpotlightCard';
import Spinner from '../../components/common/Spinner';
import { PageTransition, Reveal } from '../../components/common/Motion';
import { Users, Bell, Activity, Mail } from '../../components/common/Icons';
import { formatDateTime } from '../../utils/helpers';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((e) => toast.error(errMsg(e)));
  }, []);

  if (!stats) return <Spinner label="Loading statistics…" />;

  const cards = [
    { icon: Users, label: 'Total Users', value: stats.totalUsers },
    { icon: Bell, label: 'Total Alerts', value: stats.totalAlerts },
    { icon: Activity, label: 'Alerts (7 days)', value: stats.alertsThisWeek },
    { icon: Mail, label: 'Emails Delivered', value: stats.emailsSent },
  ];

  return (
    <PageTransition>
      <h1 className="font-display text-2xl font-bold">Overview</h1>
      <p className="mt-1 text-sm text-zinc-500">Platform-wide statistics at a glance.</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <Reveal key={c.label} delay={i * 0.08}>
            <SpotlightCard>
              <div className="grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                <c.icon className="size-5" />
              </div>
              <div className="mt-4 font-display text-3xl font-extrabold">
                <CountingNumber number={c.value || 0} />
              </div>
              <div className="text-sm text-zinc-500">{c.label}</div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-8">
        <div className="card">
          <h2 className="mb-4 font-display font-bold">Latest alerts</h2>
          {stats.recentAlerts?.length ? (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {stats.recentAlerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <span className="font-medium">{a.user_name}</span>
                    <span className="ml-2 text-zinc-400">{formatDateTime(a.created_at)}</span>
                  </div>
                  <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600 dark:bg-primary-900/30">
                    {a.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-zinc-400">No alerts recorded yet.</p>
          )}
        </div>
      </Reveal>
    </PageTransition>
  );
}
