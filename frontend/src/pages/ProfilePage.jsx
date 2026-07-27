import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageTransition, Reveal } from '../components/common/Motion';
import { BLOOD_GROUPS } from '../utils/helpers';
import { Lock, User } from '../components/common/Icons';

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const profileForm = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      bloodGroup: user?.bloodGroup || '',
      address: user?.address || '',
      medicalNotes: user?.medicalNotes || '',
    },
  });

  const passwordForm = useForm();

  const saveProfile = async (values) => {
    try {
      const { data } = await api.put('/users/profile', values);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    try {
      await api.put('/users/password', { currentPassword, newPassword });
      passwordForm.reset();
      toast.success('Password changed successfully');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <PageTransition>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Profile</h1>
      <p className="mt-1 text-sm text-zinc-500">
        This information is shared with your emergency contacts and responders during an alert.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Avatar / summary card */}
        <Reveal>
          <div className="card flex flex-col items-center py-10 text-center">
            <span className="grid size-24 place-items-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-4xl font-bold text-white shadow-card">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
            <h2 className="mt-4 font-display text-lg font-bold">{user?.name}</h2>
            <p className="text-sm text-zinc-400">{user?.email}</p>
            {user?.bloodGroup && (
              <span className="mt-3 rounded-full bg-primary-50 px-4 py-1.5 text-sm font-bold text-primary-600 dark:bg-primary-900/30">
                🩸 {user.bloodGroup}
              </span>
            )}
          </div>
        </Reveal>

        {/* Update profile */}
        <Reveal delay={0.08} className="lg:col-span-2">
          <div className="card">
            <div className="mb-5 flex items-center gap-2">
              <User className="size-5 text-primary-600" />
              <h2 className="font-display font-bold">Update profile</h2>
            </div>
            <form onSubmit={profileForm.handleSubmit(saveProfile)} className="grid gap-4 sm:grid-cols-2" noValidate>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Full Name</label>
                <input className="input-field" {...profileForm.register('name', { required: 'Name is required' })} />
                {profileForm.formState.errors.name && (
                  <p className="mt-1 text-xs text-primary-600">{profileForm.formState.errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Phone</label>
                <input type="tel" className="input-field"
                  {...profileForm.register('phone', {
                    pattern: { value: /^[+]?[\d\s-]{10,15}$/, message: 'Enter a valid phone number' },
                  })} />
                {profileForm.formState.errors.phone && (
                  <p className="mt-1 text-xs text-primary-600">{profileForm.formState.errors.phone.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Blood Group</label>
                <select className="input-field" {...profileForm.register('bloodGroup')}>
                  <option value="">Select…</option>
                  {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Address</label>
                <input className="input-field" {...profileForm.register('address')} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium">Emergency Medical Notes</label>
                <textarea rows={3} className="input-field resize-none"
                  placeholder="Allergies, conditions, medications…"
                  {...profileForm.register('medicalNotes')} />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={profileForm.formState.isSubmitting} className="btn-primary">
                  {profileForm.formState.isSubmitting ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Change password */}
          <div className="card mt-6">
            <div className="mb-5 flex items-center gap-2">
              <Lock className="size-5 text-primary-600" />
              <h2 className="font-display font-bold">Change password</h2>
            </div>
            <form onSubmit={passwordForm.handleSubmit(changePassword)} className="grid gap-4 sm:grid-cols-3" noValidate>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Current password</label>
                <input type="password" className="input-field"
                  {...passwordForm.register('currentPassword', { required: 'Required' })} />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="mt-1 text-xs text-primary-600">{passwordForm.formState.errors.currentPassword.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">New password</label>
                <input type="password" className="input-field"
                  {...passwordForm.register('newPassword', {
                    required: 'Required',
                    minLength: { value: 8, message: 'Min. 8 characters' },
                  })} />
                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1 text-xs text-primary-600">{passwordForm.formState.errors.newPassword.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Confirm new password</label>
                <input type="password" className="input-field"
                  {...passwordForm.register('confirm', {
                    validate: (v) => v === passwordForm.watch('newPassword') || 'Passwords do not match',
                  })} />
                {passwordForm.formState.errors.confirm && (
                  <p className="mt-1 text-xs text-primary-600">{passwordForm.formState.errors.confirm.message}</p>
                )}
              </div>
              <div className="sm:col-span-3">
                <button type="submit" disabled={passwordForm.formState.isSubmitting} className="btn-ghost">
                  {passwordForm.formState.isSubmitting ? 'Updating…' : 'Update password'}
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
}
