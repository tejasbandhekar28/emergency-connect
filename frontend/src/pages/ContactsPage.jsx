import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';
import SpotlightCard from '../components/ui/SpotlightCard';
import { PageTransition } from '../components/common/Motion';
import { Plus, Pencil, Trash, Phone, Mail, Users, Search } from '../components/common/Icons';

const RELATIONS = ['Father', 'Mother', 'Spouse', 'Sibling', 'Son', 'Daughter', 'Friend', 'Colleague', 'Neighbour', 'Doctor', 'Other'];

export default function ContactsPage() {
  const [contacts, setContacts] = useState(null);
  const [modal, setModal] = useState(null); // null | 'add' | contact object (edit)
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [query, setQuery] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = () =>
    api.get('/contacts')
      .then(({ data }) => setContacts(data.contacts))
      .catch((e) => toast.error(errMsg(e)));

  useEffect(() => { load(); }, []);

  const openAdd = () => { reset({ name: '', relation: '', phone: '', email: '' }); setModal('add'); };
  const openEdit = (c) => { reset(c); setModal(c); };

  const onSubmit = async (values) => {
    try {
      if (modal === 'add') {
        await api.post('/contacts', values);
        toast.success('Contact added');
      } else {
        await api.put(`/contacts/${modal.id}`, values);
        toast.success('Contact updated');
      }
      setModal(null);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/contacts/${confirmDelete.id}`);
      toast.success('Contact deleted');
      setConfirmDelete(null);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const filtered = (contacts || []).filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.relation?.toLowerCase().includes(query.toLowerCase()) ||
      c.phone?.includes(query)
  );

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Emergency Contacts</h1>
          <p className="mt-1 text-sm text-zinc-500">
            These people are notified instantly when you press SOS. ({contacts?.length ?? 0}/5 used)
          </p>
        </div>
        <button
          onClick={openAdd}
          disabled={(contacts?.length ?? 0) >= 5}
          className="btn-primary"
          title={(contacts?.length ?? 0) >= 5 ? 'Maximum of 5 contacts reached' : undefined}
        >
          <Plus className="size-4" /> Add Contact
        </button>
      </div>

      <div className="relative mt-6 max-w-sm">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search contacts…"
          className="input-field !pl-10"
        />
      </div>

      {!contacts ? (
        <Spinner label="Loading contacts…" />
      ) : filtered.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center py-14 text-center">
          <span className="mb-4 grid size-14 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/30">
            <Users className="size-7" />
          </span>
          <h3 className="font-display font-bold">
            {contacts.length === 0 ? 'No contacts yet' : 'No matches found'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-zinc-500">
            {contacts.length === 0
              ? 'Add up to five trusted people. They will be emailed with your live location during an emergency.'
              : 'Try a different search term.'}
          </p>
          {contacts.length === 0 && (
            <button onClick={openAdd} className="btn-primary mt-6"><Plus className="size-4" /> Add your first contact</button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.map((c) => (
              <motion.div key={c.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                <SpotlightCard className="h-full">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-full bg-primary-100 font-bold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                        {c.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <div className="font-semibold">{c.name}</div>
                        <div className="text-xs font-medium text-primary-600">{c.relation}</div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800">
                        <Pencil className="size-4" />
                      </button>
                      <button onClick={() => setConfirmDelete(c)} aria-label={`Delete ${c.name}`} className="rounded-lg p-2 text-zinc-400 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/30">
                        <Trash className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-zinc-500">
                    <div className="flex items-center gap-2"><Phone className="size-4" /> {c.phone}</div>
                    <div className="flex items-center gap-2"><Mail className="size-4" /> {c.email}</div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add/Edit modal */}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'add' ? 'Add emergency contact' : 'Edit contact'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Name *</label>
            <input className="input-field" placeholder="Contact name"
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })} />
            {errors.name && <p className="mt-1 text-xs text-primary-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Relation *</label>
            <select className="input-field" {...register('relation', { required: 'Relation is required' })}>
              <option value="">Select…</option>
              {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {errors.relation && <p className="mt-1 text-xs text-primary-600">{errors.relation.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Phone *</label>
            <input type="tel" className="input-field" placeholder="+91 98765 43210"
              {...register('phone', {
                required: 'Phone is required',
                pattern: { value: /^[+]?[\d\s-]{10,15}$/, message: 'Enter a valid phone number' },
              })} />
            {errors.phone && <p className="mt-1 text-xs text-primary-600">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Email *</label>
            <input type="email" className="input-field" placeholder="contact@example.com"
              {...register('email', {
                required: 'Email is required (alerts are sent by email)',
                pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: 'Enter a valid email' },
              })} />
            {errors.email && <p className="mt-1 text-xs text-primary-600">{errors.email.message}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
              {isSubmitting ? 'Saving…' : 'Save contact'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete contact?">
        <p className="text-sm text-zinc-500">
          <strong>{confirmDelete?.name}</strong> will no longer receive your emergency alerts. This cannot be undone.
        </p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => setConfirmDelete(null)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={remove} className="btn-primary flex-1 !bg-danger hover:!bg-primary-900">Delete</button>
        </div>
      </Modal>
    </PageTransition>
  );
}
