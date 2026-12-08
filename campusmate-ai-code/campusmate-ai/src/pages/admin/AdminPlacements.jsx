import { useState } from 'react';
import { Briefcase, Plus, Trash2, Edit2 } from 'lucide-react';
import { useCampusData } from '../../hooks/useCampusData';
import { useToast } from '../../context/ToastContext';
import { createCollectionItem, updateCollectionItem, deleteCollectionItem } from '../../services/storageService';
import { sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal } from '../../components/common/UIPrimitives';

const EMPTY_PLACEMENT = {
  company: '',
  year: '2025',
  role: '',
  packageLpa: '',
  studentsPlaced: '',
  department: 'CSE',
  criteria: '',
  location: ''
};

export default function AdminPlacements() {
  const { data, loading } = useCampusData(['placements', 'opportunities']);
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PLACEMENT);

  const placements = [...(data.placements || [])].sort((a, b) => Number(b.year) - Number(a.year));

  const [oppForm, setOppForm] = useState({
    type: 'Internship',
    company: '',
    role: '',
    location: 'Pune / Bengaluru',
    stipendOrCtc: '',
    department: 'CSE, IT, AIML, AIDS',
    deadline: new Date().toISOString().slice(0, 10),
    eligibility: 'CGPA >= 7.0'
  });

  const handleAddOpportunity = async (e) => {
    e.preventDefault();
    const company = sanitizeText(oppForm.company, 80);
    const role = sanitizeText(oppForm.role, 100);
    if (!company || !role) return;
    await createCollectionItem('opportunities', {
      ...oppForm,
      company,
      role,
      description: `${oppForm.type} opportunity at ${company} for ${oppForm.department}.`,
      postedBy: 'adm-1'
    });
    setOppForm((prev) => ({ ...prev, company: '', role: '', stipendOrCtc: '' }));
    showToast(`Published ${oppForm.type} at ${company}!`);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_PLACEMENT);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      company: item.company || '',
      year: String(item.year || 2025),
      role: item.role || '',
      packageLpa: String(item.packageLpa || ''),
      studentsPlaced: String(item.studentsPlaced || ''),
      department: item.department || 'CSE',
      criteria: item.criteria || '',
      location: item.location || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const company = sanitizeText(form.company, 80);
    const role = sanitizeText(form.role, 100);
    if (!company || !role) {
      showToast('Company and Role are required.', 'error');
      return;
    }
    const payload = {
      company,
      year: Number(form.year) || 2025,
      role,
      packageLpa: Number(form.packageLpa) || 0,
      studentsPlaced: Number(form.studentsPlaced) || 1,
      department: form.department,
      criteria: sanitizeText(form.criteria, 180),
      location: sanitizeText(form.location, 80)
    };

    if (editing) {
      await updateCollectionItem('placements', editing.id, payload);
      showToast(`Updated ${company} placement record.`);
    } else {
      await createCollectionItem('placements', payload);
      showToast(`Added ${company} placement drive.`);
    }
    setModalOpen(false);
  };

  if (loading) return <LoadingState message="Loading placement records manager..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Placement Records"
        subtitle="Maintain verified company-wise placement offers, packages, and hiring criteria."
        actions={
          <button type="button" onClick={openAdd} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Placement Drive
          </button>
        }
      />

      {placements.length === 0 ? (
        <EmptyState icon={Briefcase} title="No placement records" description="Add your first campus hiring drive." />
      ) : (
        <div className="glass-card overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Company</th>
                <th className="py-3 pr-4">Year</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Hired</th>
                <th className="py-3 pr-4">Dept</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {placements.map((p) => (
                <tr key={p.id} className="hover:bg-navy-800/40">
                  <td className="py-3.5 pr-4 font-bold text-white">{p.company}</td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-slate-300">{p.year}</td>
                  <td className="py-3.5 pr-4 text-slate-200">{p.role}</td>
                  <td className="py-3.5 pr-4 font-semibold text-emerald-400">{p.packageLpa} LPA</td>
                  <td className="py-3.5 pr-4 text-slate-200">{p.studentsPlaced}</td>
                  <td className="py-3.5 pr-4 text-xs text-purple-300">{p.department}</td>
                  <td className="py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-purple-500"
                      title="Edit placement"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCollectionItem('placements', p.id);
                        showToast(`Deleted ${p.company} record.`, 'info');
                      }}
                      className="rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:border-rose-500"
                      title="Delete placement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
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
        title={editing ? `Edit ${editing.company}` : 'Add Placement Record'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Job Role</label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Year</label>
              <input
                type="number"
                required
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">CTC (LPA)</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.packageLpa}
                onChange={(e) => setForm({ ...form, packageLpa: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Hired</label>
              <input
                type="number"
                required
                value={form.studentsPlaced}
                onChange={(e) => setForm({ ...form, studentsPlaced: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Dept</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              >
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="AIDS">AIDS</option>
                <option value="AIML">AIML</option>
                <option value="ECE">ECE</option>
                <option value="MECH">MECH</option>
                <option value="All">All</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Eligibility & Skills Criteria</label>
            <input
              type="text"
              value={form.criteria}
              onChange={(e) => setForm({ ...form, criteria: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Record
            </button>
          </div>
        </form>
      </Modal>

      {/* Post Live Internship & Placement Opportunities */}
      <div className="glass-card p-5 space-y-4">
        <h2 className="text-base font-bold text-white">Post Live Internship / Placement Drive</h2>
        <form onSubmit={handleAddOpportunity} className="grid gap-3 sm:grid-cols-4">
          <select value={oppForm.type} onChange={(e) => setOppForm({ ...oppForm, type: e.target.value })} className="input-field text-xs">
            <option value="Internship">Internship</option>
            <option value="Placement Drive">Placement Drive</option>
          </select>
          <input type="text" required placeholder="Company" value={oppForm.company} onChange={(e) => setOppForm({ ...oppForm, company: e.target.value })} className="input-field text-xs" />
          <input type="text" required placeholder="Role Title" value={oppForm.role} onChange={(e) => setOppForm({ ...oppForm, role: e.target.value })} className="input-field text-xs" />
          <input type="text" placeholder="Stipend / CTC" value={oppForm.stipendOrCtc} onChange={(e) => setOppForm({ ...oppForm, stipendOrCtc: e.target.value })} className="input-field text-xs" />
          <input type="text" placeholder="Branches (e.g. CSE, AIML)" value={oppForm.department} onChange={(e) => setOppForm({ ...oppForm, department: e.target.value })} className="input-field text-xs" />
          <input type="text" placeholder="Eligibility" value={oppForm.eligibility} onChange={(e) => setOppForm({ ...oppForm, eligibility: e.target.value })} className="input-field text-xs" />
          <input type="date" value={oppForm.deadline} onChange={(e) => setOppForm({ ...oppForm, deadline: e.target.value })} className="input-field text-xs" />
          <button type="submit" className="btn-primary text-xs">Publish Opportunity</button>
        </form>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {(data.opportunities || []).map((opp) => (
            <div key={opp.id} className="rounded-xl border border-slate-800 bg-navy-950/60 p-3 flex items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-white">{opp.company} — {opp.role}</p>
                <p className="text-slate-400">{opp.type} • {opp.stipendOrCtc} • Due {opp.deadline}</p>
              </div>
              <button type="button" onClick={() => deleteCollectionItem('opportunities', opp.id)} className="text-rose-400 p-1">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
