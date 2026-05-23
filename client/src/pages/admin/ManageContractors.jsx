/**
 * Manage Contractors Page
 */
import { useState, useEffect } from 'react';
import api from '../../api/axios';

const tierColors = { Platinum: 'badge-info', Gold: 'badge-warning', Silver: 'badge-neutral', Bronze: 'badge-danger' };

const ManageContractors = () => {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users?role=contractor').then(({ data }) => setContractors(data.data || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-dark-100 mb-1">Contractors</h1>
      <p className="text-dark-400 text-sm mb-6">{contractors.length} registered contractors</p>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
      ) : (
        <div className="grid gap-4">
          {contractors.map((c, i) => (
            <div key={c._id} className="glass-card-hover p-5 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {c.name?.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-dark-100">{c.name}</h3>
                      {c.vendorTier && <span className={tierColors[c.vendorTier] || 'badge-neutral'}>{c.vendorTier}</span>}
                      {c.isVerified && <span className="badge-success">Verified</span>}
                    </div>
                    <p className="text-sm text-dark-400">{c.company} • {c.email}</p>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-6 text-center">
                  <div>
                    <p className="text-lg font-bold text-dark-200">{c.totalBidsSubmitted || 0}</p>
                    <p className="text-xs text-dark-500">Bids</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-primary-400">{c.totalBidsWon || 0}</p>
                    <p className="text-xs text-dark-500">Won</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-secondary-400">{c.vendorScore || 0}</p>
                    <p className="text-xs text-dark-500">Score</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageContractors;
