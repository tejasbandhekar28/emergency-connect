import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { PageTransition } from '../components/common/Motion';
import { Mail, Check } from '../components/common/Icons';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    try {
      await api.post('/auth/forgot-password', values);
      setSent(true);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <PageTransition>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 pt-16 dark:bg-zinc-950">
        <div className="card w-full max-w-md text-center">
          {sent ? (
            <>
              <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-success/10 text-success">
                <Check className="size-7" />
              </span>
              <h1 className="font-display text-xl font-bold">Check your inbox</h1>
              <p className="mt-2 text-sm text-zinc-500">
                If an account exists for that email, we've sent a password reset link.
              </p>
              <Link to="/login" className="btn-primary mt-6 inline-flex">Back to login</Link>
            </>
          ) : (
            <>
              <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                <Mail className="size-7" />
              </span>
              <h1 className="font-display text-xl font-bold">Forgot your password?</h1>
              <p className="mt-2 text-sm text-zinc-500">
                Enter your account email and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4 text-left" noValidate>
                <div>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    className="input-field"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: 'Enter a valid email' },
                    })}
                  />
                  {errors.email && <p className="mt-1 text-xs text-primary-600">{errors.email.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                  {isSubmitting ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
              <Link to="/login" className="mt-4 inline-block text-sm text-primary-600 hover:underline">
                Back to login
              </Link>
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
