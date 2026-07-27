import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import { PageTransition } from '../components/common/Motion';
import BorderBeam from '../components/ui/BorderBeam';
import RippleButton from '../components/ui/RippleButton';
import { HeartPulse, Eye, EyeOff } from '../components/common/Icons';
import { BLOOD_GROUPS } from '../utils/helpers';

export default function RegisterPage() {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ confirmPassword, ...values }) => {
    try {
      await signup(values);
      toast.success('Account created! Welcome aboard.');
      navigate('/dashboard');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const field = (label, name, opts = {}, input = {}) => (
    <div className={opts.full ? 'sm:col-span-2' : ''}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label} {opts.required && <span className="text-primary-600">*</span>}
      </label>
      <input id={name} className="input-field" {...input} {...register(name, opts.rules)} />
      {errors[name] && <p className="mt-1 text-xs text-primary-600">{errors[name].message}</p>}
    </div>
  );

  return (
    <PageTransition>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-24 dark:bg-zinc-950">
        <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-100 bg-white p-8 shadow-card dark:border-zinc-800 dark:bg-zinc-900">
          <BorderBeam size={220} duration={12} />
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-primary-600 text-white">
              <HeartPulse className="size-6" />
            </span>
            <h1 className="font-display text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Two minutes now could save a life later.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
            {field('Full Name', 'name', {
              required: true,
              rules: {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Name is too short' },
              },
            }, { placeholder: 'John Doe', autoComplete: 'name' })}

            {field('Email', 'email', {
              required: true,
              rules: {
                required: 'Email is required',
                pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: 'Enter a valid email' },
              },
            }, { type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })}

            {field('Phone Number', 'phone', {
              required: true,
              rules: {
                required: 'Phone number is required',
                pattern: { value: /^[+]?[\d\s-]{10,15}$/, message: 'Enter a valid phone number' },
              },
            }, { type: 'tel', placeholder: '+91 98765 43210', autoComplete: 'tel' })}

            <div>
              <label htmlFor="bloodGroup" className="mb-1.5 block text-sm font-medium">
                Blood Group <span className="text-primary-600">*</span>
              </label>
              <select
                id="bloodGroup"
                className="input-field"
                {...register('bloodGroup', { required: 'Blood group is required' })}
              >
                <option value="">Select…</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              {errors.bloodGroup && <p className="mt-1 text-xs text-primary-600">{errors.bloodGroup.message}</p>}
            </div>

            <div className="relative">
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
                Password <span className="text-primary-600">*</span>
              </label>
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                className="input-field pr-11"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Minimum 8 characters' },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-[38px] text-zinc-400 hover:text-zinc-600"
              >
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              {errors.password && <p className="mt-1 text-xs text-primary-600">{errors.password.message}</p>}
            </div>

            {field('Confirm Password', 'confirmPassword', {
              required: true,
              rules: {
                required: 'Please confirm your password',
                validate: (v) => v === watch('password') || 'Passwords do not match',
              },
            }, { type: 'password', placeholder: 'Repeat password', autoComplete: 'new-password' })}

            {field('Address', 'address', {
              full: true,
              rules: {},
            }, { placeholder: 'House, street, city, PIN (helps responders find you)' })}

            <div className="sm:col-span-2">
              <label htmlFor="medicalNotes" className="mb-1.5 block text-sm font-medium">
                Emergency Medical Notes
              </label>
              <textarea
                id="medicalNotes"
                rows={3}
                className="input-field resize-none"
                placeholder="Allergies, conditions, medications… (shared with responders during an alert)"
                {...register('medicalNotes')}
              />
            </div>

            <div className="sm:col-span-2">
              <RippleButton type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3">
                {isSubmitting ? 'Creating account…' : 'Create Account'}
              </RippleButton>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-600 hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
