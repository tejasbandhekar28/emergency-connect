import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { PageTransition, Reveal } from '../components/common/Motion';
import { Sun, Moon, Bell, Globe, LogOut } from '../components/common/Icons';
import { cn } from '../utils/cn';

function Toggle({ checked, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative h-7 w-12 rounded-full transition-colors',
        checked ? 'bg-primary-600' : 'bg-zinc-200 dark:bg-zinc-700'
      )}
    >
      <span
        className={cn(
          'absolute top-1 size-5 rounded-full bg-white shadow transition-all',
          checked ? 'left-6' : 'left-1'
        )}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [emailNotif, setEmailNotif] = useState(
    localStorage.getItem('ec-notif-email') !== 'off'
  );
  const [language, setLanguage] = useState(localStorage.getItem('ec-lang') || 'en');

  const setNotif = () => {
    const next = !emailNotif;
    setEmailNotif(next);
    localStorage.setItem('ec-notif-email', next ? 'on' : 'off');
    toast.success(`Email notifications ${next ? 'enabled' : 'disabled'}`);
  };

  const changeLang = (e) => {
    setLanguage(e.target.value);
    localStorage.setItem('ec-lang', e.target.value);
    toast('Multi-language support is on the roadmap 🌍', { icon: 'ℹ️' });
  };

  return (
    <PageTransition>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Settings</h1>
      <p className="mt-1 text-sm text-zinc-500">Personalise your Emergency Connect experience.</p>

      <div className="mt-8 max-w-2xl space-y-4">
        <Reveal>
          <div className="card flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                {dark ? <Moon className="size-5" /> : <Sun className="size-5" />}
              </span>
              <div>
                <h3 className="font-semibold">Dark mode</h3>
                <p className="text-sm text-zinc-500">Easier on the eyes at night.</p>
              </div>
            </div>
            <Toggle checked={dark} onChange={toggle} label="Toggle dark mode" />
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="card flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                <Bell className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">Email notifications</h3>
                <p className="text-sm text-zinc-500">Alert confirmations sent to your own inbox.</p>
              </div>
            </div>
            <Toggle checked={emailNotif} onChange={setNotif} label="Toggle email notifications" />
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="card flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                <Globe className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">Language</h3>
                <p className="text-sm text-zinc-500">Interface language preference.</p>
              </div>
            </div>
            <select value={language} onChange={changeLang} className="input-field !w-40" aria-label="Language">
              <option value="en">English</option>
              {/* <option value="hi">हिन्दी (soon)</option>
              <option value="mr">मराठी (soon)</option> */}
            </select>
          </div>
        </Reveal>

        <Reveal delay={0.18}>
          <div className="card flex items-center justify-between border-primary-100 dark:border-primary-900/40">
            <div className="flex items-center gap-4">
              <span className="grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                <LogOut className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">Logout</h3>
                <p className="text-sm text-zinc-500">Sign out of this device.</p>
              </div>
            </div>
            <button
              onClick={() => { logout(); navigate('/'); toast.success('Logged out'); }}
              className="btn-primary"
            >
              Logout
            </button>
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
}
