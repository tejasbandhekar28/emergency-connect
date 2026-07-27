import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AuroraBackground from '../components/ui/AuroraBackground';
import BorderBeam from '../components/ui/BorderBeam';
import RippleButton from '../components/ui/RippleButton';
import SpotlightCard from '../components/ui/SpotlightCard';
import TypingText from '../components/ui/TypingText';
import CountingNumber from '../components/ui/CountingNumber';
import Particles from '../components/ui/Particles';
import { Reveal, PageTransition } from '../components/common/Motion';
import {
  Bell, MapPin, Users, Zap, Shield, Hospital, Clock, HeartPulse,
  Mail, ArrowRight, Check, Phone,
} from '../components/common/Icons';

const steps = [
  {
    icon: Users,
    title: '1 · Add your contacts',
    desc: 'Register and save up to five trusted emergency contacts — family, friends or colleagues.',
  },
  {
    icon: Bell,
    title: '2 · Press the SOS button',
    desc: 'In an emergency, one tap captures your GPS location and triggers the alert flow instantly.',
  },
  {
    icon: Mail,
    title: '3 · Help is on the way',
    desc: 'Your contacts get an email with your live location link while you see the nearest hospitals.',
  },
];

const features = [
  { icon: Zap, title: 'One-Click SOS', desc: 'A single large button. No menus, no typing. Designed for the worst seconds of your life.' },
  { icon: MapPin, title: 'Live GPS Location', desc: 'Your exact coordinates are captured and shared as an OpenStreetMap link automatically.' },
  { icon: Hospital, title: 'Nearby Hospitals', desc: 'Instantly see the closest hospitals with distance and one-tap directions.' },
  { icon: Mail, title: 'Instant Email Alerts', desc: 'Every emergency contact is emailed within seconds, with your medical notes attached.' },
  { icon: Shield, title: 'Private & Secure', desc: 'JWT authentication, bcrypt hashing and encrypted transport. Your data stays yours.' },
  { icon: Clock, title: 'Alert History', desc: 'Every alert is logged with date, time, location and delivery status for later review.' },
];

const benefits = [
  'Faster response when every second matters',
  'Peace of mind for you and your family',
  'Works on any phone or computer browser',
  'Free and built entirely on open source',
];

export default function HomePage() {
  return (
    <PageTransition>
      {/* ============ HERO — Inspira UI Aurora + Animate UI Typing ============ */}
      <AuroraBackground className="min-h-screen pt-16">
        <Particles quantity={45} />
        <section className="section flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center py-20 text-center">
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-4 py-1.5 text-xs font-semibold text-primary-700 dark:border-primary-800 dark:bg-primary-900/30 dark:text-primary-300"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary-500 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary-600" />
            </span>
            Emergency response, reimagined
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl lg:text-7xl"
          >
            One Click Can
            <br />
            <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-orange-500 bg-clip-text text-transparent">
              Save a Life.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.7 }}
            className="mt-6 max-w-2xl text-base text-zinc-600 dark:text-zinc-300 sm:text-lg"
          >
            When a medical emergency strikes,{' '}
            <TypingText
              texts={[
                'every second matters.',
                'your family should know first.',
                'help must find you fast.',
              ]}
              className="font-semibold text-primary-600"
            />
            <br className="hidden sm:block" />
            Emergency Connect alerts your loved ones with your live location — instantly.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
          >
            <Link to="/register">
              <RippleButton className="btn-primary !px-8 !py-3.5 !text-base">
                Get Protected — It's Free <ArrowRight className="size-5" />
              </RippleButton>
            </Link>
            <Link to="/about" className="btn-ghost !px-8 !py-3.5 !text-base">
              How it works
            </Link>
          </motion.div>

          {/* Stats strip with Animate UI CountingNumber */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="relative mt-16 grid w-full max-w-3xl grid-cols-3 gap-4 rounded-2xl border border-zinc-100 bg-white/70 p-6 shadow-card backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/70"
          >
            <BorderBeam size={220} duration={10} />
            {[
              { n: 3, suffix: 's', label: 'Avg. alert time' },
              { n: 5, suffix: '', label: 'Contacts notified' },
              { n: 100, suffix: '%', label: 'Open source' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display text-3xl font-extrabold text-primary-600 sm:text-4xl">
                  <CountingNumber number={s.n} suffix={s.suffix} />
                </div>
                <div className="mt-1 text-xs text-zinc-500 sm:text-sm">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </section>
      </AuroraBackground>

      {/* ============ THE STORY ============ */}
      <section className="section py-24">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">Why this exists</span>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Born from a real emergency</h2>
          <p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
            “My father had a heart attack while he was at school. Luckily, his colleagues
            immediately took him to the hospital. It made me realise that{' '}
            <span className="font-semibold text-zinc-900 dark:text-white">
              not everyone is lucky enough to have people nearby
            </span>{' '}
            during an emergency. In medical emergencies, every second matters.”
          </p>
          <p className="mt-4 text-sm font-medium text-zinc-400">— The founder's story</p>
        </Reveal>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section className="border-y border-zinc-100 bg-zinc-50 py-24 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="section">
          <Reveal className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">How it works</span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Three simple steps</h2>
            <p className="mx-auto mt-4 max-w-xl text-zinc-500">
              We removed everything that slows you down. What's left is the fastest path from
              emergency to help.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12}>
                <SpotlightCard className="h-full">
                  <div className="mb-5 grid size-12 place-items-center rounded-xl bg-primary-600 text-white shadow-soft">
                    <s.icon className="size-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-500">{s.desc}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="section py-24">
        <Reveal className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">Features</span>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Everything you need. Nothing you don't.
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.1}>
              <SpotlightCard className="h-full">
                <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                  <f.icon className="size-5" />
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">{f.desc}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ BENEFITS + ILLUSTRATION ============ */}
      <section className="border-y border-zinc-100 bg-zinc-50 py-24 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="section grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">Benefits</span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Protection that's always in your pocket
            </h2>
            <ul className="mt-8 space-y-4">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success/10 text-success">
                    <Check className="size-3.5" />
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-300">{b}</span>
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn-primary mt-10 inline-flex">
              Create your free account <ArrowRight className="size-4" />
            </Link>
          </Reveal>

          {/* Emergency illustration (pure CSS/SVG, animated) */}
          <Reveal delay={0.15}>
            <div className="relative mx-auto grid aspect-square max-w-md place-items-center">
              <div className="absolute inset-8 animate-pulse-ring rounded-full border-2 border-primary-300" />
              <div className="absolute inset-16 animate-pulse-ring rounded-full border-2 border-primary-400 [animation-delay:0.5s]" />
              <div className="relative grid size-44 animate-float place-items-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 shadow-card">
                <HeartPulse className="size-20 text-white" strokeWidth={1.6} />
              </div>
              {[
                { icon: Phone, cls: 'left-2 top-10' },
                { icon: Mail, cls: 'right-2 top-16' },
                { icon: MapPin, cls: 'bottom-14 left-6' },
                { icon: Hospital, cls: 'bottom-8 right-8' },
              ].map(({ icon: Icon, cls }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.15, type: 'spring' }}
                  className={`absolute ${cls} grid size-12 place-items-center rounded-2xl border border-zinc-100 bg-white shadow-card dark:border-zinc-700 dark:bg-zinc-800`}
                >
                  <Icon className="size-5 text-primary-600" />
                </motion.div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="section py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 to-primary-800 px-8 py-16 text-center text-white shadow-card sm:px-16">
            <Particles quantity={30} color="#ffffff" />
            <BorderBeam size={280} duration={12} colorFrom="#ffffff" colorTo="#fca5a5" />
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
              Don't wait for an emergency to get ready.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-100">
              It takes two minutes to set up. It could save the rest of a lifetime.
            </p>
            <Link to="/register" className="mt-8 inline-block">
              <RippleButton className="rounded-xl bg-white px-8 py-3.5 text-base font-bold text-primary-700 shadow-card transition hover:bg-primary-50 active:scale-[0.98]">
                Start Now — Free Forever
              </RippleButton>
            </Link>
          </div>
        </Reveal>
      </section>
    </PageTransition>
  );
}
