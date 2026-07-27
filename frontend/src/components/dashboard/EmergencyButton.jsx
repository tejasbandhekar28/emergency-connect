import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { getPosition } from '../../utils/helpers';
import { AlertTriangle, Check } from '../common/Icons';

/**
 * EmergencyButton — the heart of the app.
 * Click → get GPS → POST /api/alerts → contacts emailed → success state.
 * onSuccess(alert, coords) lets the dashboard show hospitals/map afterwards.
 */
export default function EmergencyButton({ onSuccess }) {
  const [state, setState] = useState('idle'); // idle | locating | sending | done

  const trigger = async () => {
    if (state !== 'idle') return;
    try {
      setState('locating');
      toast('Getting your location…', { icon: '📍' });
      const pos = await getPosition();
      const coords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };

      setState('sending');
      const { data } = await api.post('/alerts', coords);
      setState('done');
      toast.success('Emergency alert sent! Your contacts have been notified.');
      onSuccess?.(data.alert, coords);

      // Reset the button after a while so it can be used again
      setTimeout(() => setState('idle'), 12000);
    } catch (e) {
      setState('idle');
      if (e?.code === 1) {
        toast.error('Location permission denied. Please allow location access.');
      } else {
        toast.error(errMsg(e));
      }
    }
  };

  const busy = state === 'locating' || state === 'sending';

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative grid place-items-center">
        {/* pulsing rings */}
        {state === 'idle' && (
          <>
            <span className="absolute size-44 animate-pulse-ring rounded-full bg-primary-500/30 sm:size-52" />
            <span className="absolute size-44 animate-pulse-ring rounded-full bg-primary-500/20 [animation-delay:0.6s] sm:size-52" />
          </>
        )}
        <motion.button
          whileTap={{ scale: 0.93 }}
          onClick={trigger}
          disabled={busy}
          aria-label="Send emergency alert"
          className={`relative z-10 grid size-44 place-items-center rounded-full text-white shadow-card transition sm:size-52
            ${state === 'done'
              ? 'bg-gradient-to-br from-green-500 to-green-700'
              : 'bg-gradient-to-br from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800'}`}
        >
          <AnimatePresence mode="wait">
            {state === 'done' ? (
              <motion.div
                key="done"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex flex-col items-center gap-1"
              >
                <Check className="size-12" strokeWidth={2.5} />
                <span className="text-sm font-semibold">Alert Sent</span>
              </motion.div>
            ) : busy ? (
              <motion.div
                key="busy"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-2"
              >
                <span className="size-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
                <span className="text-xs font-medium">
                  {state === 'locating' ? 'Locating…' : 'Notifying…'}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-1"
              >
                <AlertTriangle className="size-12" strokeWidth={2.2} />
                <span className="font-display text-xl font-extrabold tracking-wide">SOS</span>
                <span className="text-[11px] font-medium text-white/80">Tap for emergency</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
      <p className="max-w-xs text-center text-xs text-zinc-400">
        Pressing SOS shares your live location with your emergency contacts by email
        and shows the nearest hospitals.
      </p>
    </div>
  );
}
