/**
 * Manage Tenders Page
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const statusColors = { draft: 'badge-neutral', published: 'badge-success', closed: 'badge-warning', awarded: 'badge-info', cancelled: 'badge-danger' };

const ManageTenders = () => {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => { fetchTenders(); }, [filter]);

  const fetchTenders = async () => {
    try {
      const params = filter ? { status: filter } : {};
      const { data } = await api.get('/tenders', { params });
      setTenders(data.data || []);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleAction = async (id, action) => {
    try {
      await api.patch(`/tenders/${id}/${action}`);
      toast.success(`Tender ${action}ed successfully`);
      fetchTenders();
    } catch (e) { toast.error(e.response?.data?.message || 'Action failed'); }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">Manage Tenders</h1>
          <p className="text-dark-400 text-sm mt-1">{tenders.length} tenders found</p>
        </div>
        <div className="flex gap-2">
          {['', 'draft', 'published', 'closed', 'awarded'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${filter === f ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800'}`}>
              {f || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
      ) : tenders.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-dark-400">No tenders found.</p>
          <Link to="/admin/tenders/create" className="btn-primary text-sm mt-4 inline-block">Create First Tender</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tenders.map((tender, i) => (
            <div key={tender._id} className="glass-card-hover p-5 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link to={`/tenders/${tender._id}`} className="text-lg font-semibold text-dark-100 hover:text-primary-400 transition-colors truncate">
                      {tender.title}
                    </Link>
                    <span className={statusColors[tender.status]}>{tender.status}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-dark-400">
                    <span>{tender.category}</span>
                    <span>•</span>
                    <span>₹{tender.budget?.min?.toLocaleString('en-IN')} – ₹{tender.budget?.max?.toLocaleString('en-IN')}</span>
                    <span>•</span>
                    <span>{tender.bidCount || 0} bids</span>
                    <span>•</span>
                    <span>Closes {new Date(tender.closingDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {tender.status === 'draft' && (
                    <button onClick={() => handleAction(tender._id, 'publish')} className="px-3 py-1.5 text-xs font-medium bg-primary-500/10 text-primary-400 rounded-lg hover:bg-primary-500/20 transition-colors">
                      Publish
                    </button>
                  )}
                  {tender.status === 'published' && (
                    <button onClick={() => handleAction(tender._id, 'close')} className="px-3 py-1.5 text-xs font-medium bg-amber-500/10 text-amber-400 rounded-lg hover:bg-amber-500/20 transition-colors">
                      Close
                    </button>
                  )}
                  {(tender.status === 'published' || tender.status === 'closed') && tender.bidCount > 0 && (
                    <Link to={`/evaluation/${tender._id}`} className="px-3 py-1.5 text-xs font-medium bg-secondary-500/10 text-secondary-400 rounded-lg hover:bg-secondary-500/20 transition-colors">
                      Evaluate
                    </Link>
                  )}
                  <Link to={`/tenders/${tender._id}`} className="px-3 py-1.5 text-xs font-medium bg-dark-700/50 text-dark-300 rounded-lg hover:bg-dark-700 transition-colors">
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageTenders;
