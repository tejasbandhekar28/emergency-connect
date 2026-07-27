import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { PageTransition, Reveal } from '../components/common/Motion';
import { ChevronDown, Mail, Phone, AlertTriangle } from '../components/common/Icons';
import { cn } from '../utils/cn';

const faqs = [
  {
    q: 'Is Emergency Connect a replacement for calling an ambulance?',
    a: 'No. Always call your local emergency number (108/112 in India) first when possible. Emergency Connect complements this by instantly informing your personal contacts with your exact location.',
  },
  {
    q: 'How does the app know my location?',
    a: 'When you press the SOS button, your browser asks for location permission. We capture GPS coordinates only at that moment — we never track you in the background.',
  },
  {
    q: 'How many emergency contacts can I add?',
    a: 'You can save up to five emergency contacts. We recommend a mix of family members and people who are usually physically near you.',
  },
  {
    q: 'What do my contacts receive?',
    a: 'They receive an email with your name, the time of the alert, your medical notes, and a map link showing your exact live location.',
  },
  {
    q: 'Is my medical data secure?',
    a: 'Yes. Passwords are hashed with bcrypt, all APIs are protected with JWT authentication, and your data is only shared when YOU trigger an alert.',
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card !p-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium"
        aria-expanded={open}
      >
        {q}
        <ChevronDown className={cn('size-5 shrink-0 text-zinc-400 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-sm leading-relaxed text-zinc-500">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ContactUsPage() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    try {
      await api.post('/contact-us', values);
      toast.success("Message sent! We'll get back to you soon.");
      reset();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <PageTransition>
      <div className="section grid gap-12 pb-24 pt-32 lg:grid-cols-2">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">Contact us</span>
          <h1 className="mt-3 font-display text-4xl font-extrabold">We'd love to hear from you</h1>
          <p className="mt-4 text-zinc-500">
            Questions, feedback or partnership ideas — drop us a message.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <span className="grid size-10 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30"><Mail className="size-5" /></span>
              tejasbandhekar288@gmail.com
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="grid size-10 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30"><Phone className="size-5" /></span>
              +91 97303 31061
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-primary-200 bg-primary-50 p-5 dark:border-primary-800 dark:bg-primary-900/20">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-primary-600" />
              <div className="text-sm">
                <p className="font-semibold text-primary-700 dark:text-primary-300">In a real emergency</p>
                <p className="mt-1 text-primary-700/80 dark:text-primary-300/80">
                  Call <strong>108</strong> (ambulance) or <strong>112</strong> (national emergency) immediately.
                  This contact form is not monitored 24/7.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <input placeholder="Your name" className="input-field" {...register('name', { required: 'Name is required' })} />
                {errors.name && <p className="mt-1 text-xs text-primary-600">{errors.name.message}</p>}
              </div>
              <div>
                <input
                  type="email" placeholder="Your email" className="input-field"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: 'Enter a valid email' },
                  })}
                />
                {errors.email && <p className="mt-1 text-xs text-primary-600">{errors.email.message}</p>}
              </div>
            </div>
            <div>
              <textarea
                rows={5} placeholder="Your message…" className="input-field resize-none"
                {...register('message', { required: 'Message is required', minLength: { value: 10, message: 'Message too short' } })}
              />
              {errors.message && <p className="mt-1 text-xs text-primary-600">{errors.message.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </Reveal>

        <Reveal delay={0.15}>
          <h2 className="font-display text-2xl font-bold">Frequently asked questions</h2>
          <div className="mt-6 space-y-3">
            {faqs.map((f) => <FaqItem key={f.q} {...f} />)}
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
}
