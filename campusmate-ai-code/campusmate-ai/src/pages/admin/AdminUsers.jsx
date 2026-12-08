import { useMemo, useState } from 'react';
import { Users, UserPlus, Search, Edit2, Trash2, Power } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { createCollectionItem, updateCollectionItem, deleteCollectionItem } from '../../services/storageService';
import { isValidEmail, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge } from '../../components/common/UIPrimitives';

const EMPTY_FORM = {
  name: '',
  email: '',
  role: 'student',
  department: 'CSE',
  semester: '5',
  rollNo: '',
  subject: '',
  designation: 'Assistant Professor',
  phone: ''
};

export default function AdminUsers() {
  const { data, loading } = useCampusData(['users', 'departments']);
  const { showToast } = useToast();

  const [roleTab, setRoleTab] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const users = useMemo(() => {
    return (data.users || []).filter((u) => {
      const matchRole = roleTab === 'all' || u.role === roleTab;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.rollNo?.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [data.users, roleTab, search]);

  const openNewModal = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setForm({
      name: u.name || '',
      email: u.email || '',
      role: u.role || 'student',
      department: u.department || 'CSE',
      semester: String(u.semester || 5),
      rollNo: u.rollNo || '',
      subject: u.subject || '',
      designation: u.designation || 'Assistant Professor',
      phone: u.phone || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const name = sanitizeText(form.name, 80);
    const email = sanitizeText(form.email, 120).toLowerCase();
    if (!name || !isValidEmail(email)) {
      showToast('Valid full name and email are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        email,
        role: form.role,
        department: form.department,
        phone: sanitizeText(form.phone, 30),
        status: editingUser?.status || 'active',
        ...(form.role === 'student'
          ? { semester: Number(form.semester) || 1, rollNo: sanitizeText(form.rollNo, 24) }
          : form.role === 'faculty'
          ? { subject: sanitizeText(form.subject, 140), designation: sanitizeText(form.designation, 80) }
          : {})
      };

      if (editingUser) {
        await updateCollectionItem('users', editingUser.id, payload);
        showToast(`Updated account for ${name}.`);
      } else {
        await createCollectionItem('users', payload);
        showToast(`Added ${form.role} account for ${name}.`);
      }
      setModalOpen(false);
    } catch (err) {
      showToast(err?.message || 'Could not save user account.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (u) => {
    const nextStatus = u.status === 'inactive' ? 'active' : 'inactive';
    await updateCollectionItem('users', u.id, { status: nextStatus });
    showToast(`${u.name} marked ${nextStatus}.`, 'info');
  };

  const handleDelete = async (u) => {
    if (u.role === 'admin') {
      showToast('Admin accounts cannot be deleted here for safety.', 'error');
      return;
    }
    await deleteCollectionItem('users', u.id);
    showToast(`Deleted account: ${u.name}`, 'info');
  };

  if (loading) return <LoadingState message="Loading student & faculty directory..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Student & Faculty Accounts"
        subtitle="Create, update, activate/deactivate, or remove campus accounts."
        actions={
          <button type="button" onClick={openNewModal} className="btn-primary">
            <UserPlus className="h-4 w-4" />
            Add Account
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-900 p-1">
          {[
            { id: 'all', label: 'All Users' },
            { id: 'student', label: 'Students' },
            { id: 'faculty', label: 'Faculty' },
            { id: 'admin', label: 'Admins' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                roleTab === tab.id ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, roll no..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {users.length === 0 ? (
        <EmptyState icon={Users} title="No accounts match" description="Try another search or role filter." />
      ) : (
        <div className="glass-card overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Name & Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Department / Details</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-navy-800/40">
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold text-white">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.email}</p>
                  </td>
                  <td className="py-3.5 pr-4 capitalize">
                    <span className="badge bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-300">
                    {u.department}{' '}
                    {u.role === 'student'
                      ? `• Sem ${u.semester || 5} • ${u.rollNo || 'No Roll'}`
                      : u.subject
                      ? `• ${u.subject}`
                      : ''}
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={u.status === 'inactive' ? 'Inactive' : 'Active'} />
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-purple-500 hover:text-white"
                        title="Edit user"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(u)}
                        className="rounded-lg border border-slate-700 p-1.5 text-amber-300 hover:border-amber-500"
                        title="Toggle Active/Inactive"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:border-rose-500"
                        title="Delete user"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? `Edit ${editingUser.name}` : 'Create Campus Account'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field"
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              >
                {(data.departments || []).map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code} — {d.name}
                  </option>
                ))}
                <option value="Administration">Administration</option>
              </select>
            </div>
          </div>

          {form.role === 'student' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Semester</label>
                <select
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  className="input-field"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={String(s)}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Roll Number</label>
                <input
                  type="text"
                  value={form.rollNo}
                  onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          )}

          {form.role === 'faculty' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Subjects Taught</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Designation</label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Phone Number</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
