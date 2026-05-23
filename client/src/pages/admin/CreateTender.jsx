/**
 * Create Tender Page
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { HiOutlinePlusCircle, HiOutlineX } from 'react-icons/hi';

const CATEGORIES = ['IT & Software','Construction','Consulting','Healthcare','Education','Manufacturing','Transportation','Energy','Other'];

const CreateTender = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: 'IT & Software',
    budgetMin: '', budgetMax: '', closingDate: '',
    requirements: [''],
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addRequirement = () => setForm({ ...form, requirements: [...form.requirements, ''] });
  const removeRequirement = (i) => setForm({ ...form, requirements: form.requirements.filter((_, idx) => idx !== i) });
  const updateRequirement = (i, val) => {
    const reqs = [...form.requirements];
    reqs[i] = val;
    setForm({ ...form, requirements: reqs });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.budgetMin || !form.budgetMax || !form.closingDate) {
      return toast.error('Please fill all required fields');
    }
    setLoading(true);
    try {
      await api.post('/tenders', {
        title: form.title,
        description: form.description,
        category: form.category,
        budget: { min: Number(form.budgetMin), max: Number(form.budgetMax) },
        closingDate: form.closingDate,
        requirements: form.requirements.filter((r) => r.trim()),
      });
      toast.success('Tender created successfully!');
      navigate('/admin/tenders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create tender');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-dark-100 mb-1">Create New Tender</h1>
      <p className="text-dark-400 text-sm mb-6">Fill in the details below to create a new tender.</p>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
        <div>
          <label className="input-label">Title *</label>
          <input name="title" value={form.title} onChange={handleChange} className="input-field" placeholder="Enterprise ERP System Development" />
        </div>

        <div>
          <label className="input-label">Description *</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={5} className="input-field resize-none" placeholder="Detailed description of the tender..." />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} className="input-field">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Closing Date *</label>
            <input type="date" name="closingDate" value={form.closingDate} onChange={handleChange} className="input-field" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Minimum Budget (₹) *</label>
            <input type="number" name="budgetMin" value={form.budgetMin} onChange={handleChange} className="input-field" placeholder="500000" />
          </div>
          <div>
            <label className="input-label">Maximum Budget (₹) *</label>
            <input type="number" name="budgetMax" value={form.budgetMax} onChange={handleChange} className="input-field" placeholder="1000000" />
          </div>
        </div>

        {/* Requirements */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="input-label mb-0">Requirements</label>
            <button type="button" onClick={addRequirement} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              <HiOutlinePlusCircle className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="space-y-2">
            {form.requirements.map((req, i) => (
              <div key={i} className="flex gap-2">
                <input value={req} onChange={(e) => updateRequirement(i, e.target.value)} className="input-field text-sm" placeholder={`Requirement ${i + 1}`} />
                {form.requirements.length > 1 && (
                  <button type="button" onClick={() => removeRequirement(i)} className="p-2 text-dark-500 hover:text-red-400 transition-colors">
                    <HiOutlineX className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={loading} className="btn-primary flex-1 py-3">
            {loading ? 'Creating...' : 'Create Tender'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default CreateTender;
