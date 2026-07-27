import { Link } from 'react-router-dom';
import { HeartPulse, Github, Mail, Phone } from '../common/Icons';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-100 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="section grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary-600 text-white">
              <HeartPulse className="size-5" />
            </span>
            <span className="font-display text-lg font-bold">
              Emergency<span className="text-primary-600">Connect</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-zinc-500">
            One click can save a life. Notify your loved ones with your live
            location the moment an emergency strikes.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-400">Product</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/about" className="hover:text-primary-600">About</Link></li>
            <li><Link to="/register" className="hover:text-primary-600">Create Account</Link></li>
            <li><Link to="/login" className="hover:text-primary-600">Login</Link></li>
            <li><Link to="/contact" className="hover:text-primary-600">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-400">Emergency Numbers</h4>
          <ul className="space-y-2.5 text-sm text-zinc-500">
            <li>Ambulance — <span className="font-semibold text-primary-600">108</span></li>
            <li>National Emergency — <span className="font-semibold text-primary-600">112</span></li>
            <li>Police — <span className="font-semibold text-primary-600">100</span></li>
            <li>Fire — <span className="font-semibold text-primary-600">101</span></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-400">Reach Us</h4>
          <ul className="space-y-2.5 text-sm text-zinc-500">
            <li className="flex items-center gap-2"><Mail className="size-4" /> tejasbandhekar288@gmail.com</li>
            <li className="flex items-center gap-2"><Phone className="size-4" /> +91 97303 31061</li>
            <li className="flex items-center gap-2"><Github className="size-4" /> github.com/emergency-connect</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-zinc-100 py-5 text-center text-xs text-zinc-400 dark:border-zinc-800">
        © {new Date().getFullYear()} Emergency Connect · Built with open-source technology · Not a replacement for calling emergency services
      </div>
    </footer>
  );
}
