import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import { PageTransition } from '../components/common/Motion';
import BorderBeam from '../components/ui/BorderBeam';
import RippleButton from '../components/ui/RippleButton';
import { HeartPulse, Eye, EyeOff } from '../components/common/Icons';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPw, setShowPw] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <PageTransition>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 pt-16 dark:bg-zinc-950">
        <div className="relative w-full max-w-md rounded-2xl border border-zinc-100 bg-white p-8 shadow-card dark:border-zinc-800 dark:bg-zinc-900">
          <BorderBeam size={180} duration={10} />
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-primary-600 text-white">
              <HeartPulse className="size-6" />
            </span>
            <h1 className="font-display text-2xl font-bold">Welcome back</h1>
            <p className="mt-1 text-sm text-zinc-500">Log in to your Emergency Connect account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="input-field"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: 'Enter a valid email' },
                })}
              />
              {errors.email && <p className="mt-1 text-xs text-primary-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="input-field pr-11"
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-primary-600">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-zinc-600 dark:text-zinc-300">
                <input type="checkbox" className="size-4 accent-primary-600" {...register('remember')} />
                Remember me
              </label>
              <Link to="/forgot-password" className="font-medium text-primary-600 hover:underline">
                Forgot password?
              </Link>
            </div>

            <RippleButton type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3">
              {isSubmitting ? 'Logging in…' : 'Login'}
            </RippleButton>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-primary-600 hover:underline">
              Register free
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
