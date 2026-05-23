/**
 * Profile Page
 */
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', company: user?.company || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const roleColors = { admin: 'from-primary-400 to-emerald-400', contractor: 'from-secondary-400 to-violet-400', evaluator: 'from-amber-400 to-orange-400' };
  const tierColors = { Platinum: 'text-cyan-400', Gold: 'text-amber-400', Silver: 'text-dark-300', Bronze: 'text-orange-600' };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="glass-card p-8 text-center">
        <div className={`w-24 h-24 mx-auto bg-gradient-to-br ${roleColors[user?.role]} rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4`}>
          {user?.name?.charAt(0)}
        </div>
        <h1 className="text-2xl font-bold text-dark-100">{user?.name}</h1>
        <p className="text-dark-400">{user?.email}</p>
        <div className="flex items-center justify-center gap-2 mt-2">
          <span className="badge-info capitalize">{user?.role}</span>
          {user?.isVerified && <span className="badge-success">Verified</span>}
          {user?.vendorTier && <span className={`badge ${tierColors[user.vendorTier]}`}>{user.vendorTier}</span>}
        </div>

        {/* Stats for contractors */}
        {user?.role === 'contractor' && (
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-dark-700/50">
            <div>
              <p className="text-2xl font-bold text-dark-100">{user.totalBidsSubmitted || 0}</p>
              <p className="text-xs text-dark-500">Total Bids</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-primary-400">{user.totalBidsWon || 0}</p>
              <p className="text-xs text-dark-500">Bids Won</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary-400">{user.vendorScore || 0}</p>
              <p className="text-xs text-dark-500">Score</p>
            </div>
          </div>
        )}
      </div>

      {/* Edit Form */}
      <div className="glass-card p-8">
        <h2 className="font-semibold text-dark-200 mb-4">Edit Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="input-label">Company</label>
            <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="input-label">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-3">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
