import { PageTransition, Reveal } from '../components/common/Motion';
import SpotlightCard from '../components/ui/SpotlightCard';
import CountingNumber from '../components/ui/CountingNumber';
import AuroraBackground from '../components/ui/AuroraBackground';
import { Heart, Zap, Shield, Globe, Users, Clock } from '../components/common/Icons';

const values = [
  { icon: Zap, title: 'Speed first', desc: 'Every design decision is measured in seconds saved. The SOS flow completes in under three.' },
  { icon: Heart, title: 'Simplicity', desc: 'Grandparents and children alike should be able to use it. One button. No learning curve.' },
  { icon: Shield, title: 'Privacy', desc: 'Location is only captured when YOU press the button. Never tracked in the background.' },
  { icon: Globe, title: 'Open source', desc: 'Built entirely with free, open technologies — React, Node.js, MySQL and OpenStreetMap.' },
];

const roadmap = [
  'SMS notifications', 'Voice SOS', 'WhatsApp alerts', 'Live ambulance tracking',
  'AI health assistant', 'Offline SOS', 'Wearable device support', 'Multi-language support',
  'Push notifications', 'Medicine reminders', 'Health reports',
];

export default function AboutPage() {
  return (
    <PageTransition>
      <AuroraBackground className="pt-16">
        <section className="section py-24 text-center">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">About us</span>
            <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">
              Because seconds decide outcomes.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-300">
              Emergency Connect exists for one reason: to shrink the time between
              “something is wrong” and “help is coming”.
            </p>
          </Reveal>
        </section>
      </AuroraBackground>

      <section className="section py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-3xl font-bold">The story behind the button</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-zinc-600 dark:text-zinc-300">
              <p>
                This project was inspired by a real incident. The founder's father suffered a
                heart attack while at school. He survived — because colleagues happened to be
                nearby and rushed him to hospital immediately.
              </p>
              <p>
                But what if no one had been there? What if it happened alone at home, on a
                walk, or driving? That question became Emergency Connect.
              </p>
              <p>
                In a cardiac emergency, survival chances drop roughly{' '}
                <span className="font-semibold text-primary-600">10% for every minute</span>{' '}
                without help. We built the fastest possible bridge between you and the people
                who care about you.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { n: 1, suffix: '', label: 'Click to trigger SOS', icon: Zap },
                { n: 5, suffix: '', label: 'Contacts alerted at once', icon: Users },
                { n: 3, suffix: 's', label: 'Average alert delivery', icon: Clock },
                { n: 0, suffix: '₹', label: 'Cost — free forever', icon: Heart },
              ].map((s) => (
                <SpotlightCard key={s.label} className="text-center">
                  <s.icon className="mx-auto mb-3 size-6 text-primary-600" />
                  <div className="font-display text-3xl font-extrabold text-primary-600">
                    <CountingNumber number={s.n} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">{s.label}</div>
                </SpotlightCard>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-zinc-100 bg-zinc-50 py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="section">
          <Reveal className="text-center">
            <h2 className="font-display text-3xl font-bold">What we believe</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.1}>
                <SpotlightCard className="h-full">
                  <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                    <v.icon className="size-5" />
                  </div>
                  <h3 className="font-semibold">{v.title}</h3>
                  <p className="mt-2 text-sm text-zinc-500">{v.desc}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section py-20">
        <Reveal className="text-center">
          <h2 className="font-display text-3xl font-bold">Where we're headed</h2>
          <p className="mx-auto mt-4 max-w-xl text-zinc-500">Our future scope — features on the roadmap.</p>
        </Reveal>
        <Reveal delay={0.1} className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-3">
          {roadmap.map((r) => (
            <span
              key={r}
              className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-soft transition hover:border-primary-300 hover:text-primary-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
            >
              {r}
            </span>
          ))}
        </Reveal>
      </section>
    </PageTransition>
  );
}
