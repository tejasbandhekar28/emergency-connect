import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getPosition, formatDateTime, distanceKm } from '../utils/helpers';
import { fetchNearbyHospitals, directionsUrl } from '../services/hospitals';
import EmergencyButton from '../components/dashboard/EmergencyButton';
import HospitalMap from '../components/map/HospitalMap';
import SpotlightCard from '../components/ui/SpotlightCard';
import BorderBeam from '../components/ui/BorderBeam';
import Spinner from '../components/common/Spinner';
import { PageTransition, Reveal } from '../components/common/Motion';
import {
  MapPin, Clock, Users, History, Hospital, Droplet, ChevronRight, Navigation,
} from '../components/common/Icons';

export default function DashboardPage() {
  const { user } = useAuth();
  const [now, setNow] = useState(new Date());
  const [coords, setCoords] = useState(null);
  const [locError, setLocError] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [loadingHosp, setLoadingHosp] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [showMap, setShowMap] = useState(false);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Current location + nearby hospitals
  useEffect(() => {
    getPosition()
      .then((pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        setLoadingHosp(true);
        fetchNearbyHospitals(c.lat, c.lng)
          .then(setHospitals)
          .catch(() => {})
          .finally(() => setLoadingHosp(false));
      })
      .catch(() => setLocError('Location unavailable — allow permission to see nearby hospitals.'));
  }, []);

  // Contacts + recent alerts
  useEffect(() => {
    api.get('/contacts').then(({ data }) => setContacts(data.contacts)).catch(() => {});
    api.get('/alerts?limit=5').then(({ data }) => setAlerts(data.alerts)).catch(() => {});
  }, []);

  const handleAlertSuccess = (alert, c) => {
    setAlerts((prev) => [alert, ...prev].slice(0, 5));
    setCoords({ lat: c.latitude, lng: c.longitude });
    setShowMap(true);
    if (contacts.length === 0) {
      toast('Tip: add emergency contacts so people actually get notified!', { icon: '💡' });
    }
  };

  const greeting =
    now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <PageTransition>
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" />
              {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              {' · '}
              {now.toLocaleTimeString('en-IN')}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" />
              {coords
                ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                : locError || 'Locating…'}
            </span>
          </div>
        </div>
      </div>

      {/* SOS + quick stats */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Reveal className="lg:col-span-1">
          <div className="relative flex h-full flex-col items-center justify-center rounded-2xl border border-primary-100 bg-gradient-to-b from-primary-50/60 to-white p-8 shadow-soft dark:border-primary-900/40 dark:from-primary-950/30 dark:to-zinc-900">
            <BorderBeam size={200} duration={10} />
            <EmergencyButton onSuccess={handleAlertSuccess} />
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
          {[
            { icon: Users, label: 'Emergency Contacts', value: `${contacts.length} / 5`, to: '/dashboard/contacts', hint: 'Manage contacts' },
            { icon: History, label: 'Alerts Sent', value: alerts.length, to: '/dashboard/history', hint: 'View history' },
            { icon: Hospital, label: 'Hospitals Nearby', value: loadingHosp ? '…' : hospitals.length, to: '/dashboard/hospitals', hint: 'Open map' },
            { icon: Droplet, label: 'Blood Group', value: user?.bloodGroup || '—', to: '/dashboard/profile', hint: 'Update profile' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <Link to={s.to}>
                <SpotlightCard className="h-full">
                  <div className="flex items-start justify-between">
                    <div className="grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                      <s.icon className="size-5" />
                    </div>
                    <ChevronRight className="size-4 text-zinc-300" />
                  </div>
                  <div className="mt-4 font-display text-2xl font-extrabold">{s.value}</div>
                  <div className="text-sm text-zinc-500">{s.label}</div>
                  <div className="mt-2 text-xs font-medium text-primary-600">{s.hint} →</div>
                </SpotlightCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Map after an alert (or on demand) */}
      {coords && (showMap || hospitals.length > 0) && (
        <Reveal className="mt-8">
          <div className="card !p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-100 p-5 dark:border-zinc-800">
              <h2 className="font-display font-bold">Nearby hospitals</h2>
              <Link to="/dashboard/hospitals" className="text-sm font-medium text-primary-600 hover:underline">
                View all →
              </Link>
            </div>
            <HospitalMap center={coords} hospitals={hospitals.slice(0, 8)} height={320} />
          </div>
        </Reveal>
      )}

      {/* Bottom row — recent alerts + contacts + profile summary */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          <div className="card h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display font-bold">Recent alerts</h2>
              <Link to="/dashboard/history" className="text-sm font-medium text-primary-600 hover:underline">
                View all →
              </Link>
            </div>
            {alerts.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-400">
                No alerts yet — and hopefully never needed. 🙏
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {alerts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                        <Navigation className="size-4" />
                      </span>
                      <div>
                        <div className="font-medium">{formatDateTime(a.created_at)}</div>
                        <div className="text-xs text-zinc-400">
                          {Number(a.latitude).toFixed(4)}, {Number(a.longitude).toFixed(4)}
                        </div>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      a.status === 'sent'
                        ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                    }`}>
                      {a.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="card h-full">
            <h2 className="mb-4 font-display font-bold">Profile summary</h2>
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-full bg-primary-100 text-xl font-bold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                {user?.name?.charAt(0)?.toUpperCase()}
              </span>
              <div>
                <div className="font-semibold">{user?.name}</div>
                <div className="text-xs text-zinc-400">{user?.email}</div>
              </div>
            </div>
            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-400">Phone</dt><dd className="font-medium">{user?.phone || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-400">Blood group</dt><dd className="font-medium text-primary-600">{user?.bloodGroup || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-400">Contacts</dt><dd className="font-medium">{contacts.length} saved</dd></div>
            </dl>
            <Link to="/dashboard/profile" className="btn-ghost mt-5 w-full">Edit profile</Link>
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
}
