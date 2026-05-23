/**
 * Available Tenders Page (Contractor view)
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { HiOutlineSearch, HiOutlineClock } from 'react-icons/hi';

const CATEGORIES = ['All', 'IT & Software', 'Construction', 'Consulting', 'Healthcare', 'Education', 'Manufacturing', 'Transportation', 'Energy', 'Other'];

const AvailableTenders = () => {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const fetchTenders = async () => {
      setLoading(true);
      try {
        const params = { limit: 50 };
        if (search) params.search = search;
        if (category !== 'All') params.category = category;
        const { data } = await api.get('/tenders', { params });
        setTenders(data.data || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchTenders();
  }, [search, category]);

  const daysLeft = (date) => {
    const diff = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-dark-100 mb-1">Available Tenders</h1>
      <p className="text-dark-400 text-sm mb-6">Browse and bid on open tenders</p>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10" placeholder="Search tenders..." />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${category === c ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-64 rounded-xl" />)}</div>
      ) : tenders.length === 0 ? (
        <div className="glass-card p-12 text-center"><p className="text-dark-400">No tenders match your search.</p></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tenders.map((tender, i) => (
            <div key={tender._id} className="glass-card-hover p-6 flex flex-col animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-start justify-between mb-3">
                <span className="badge-purple text-xs">{tender.category}</span>
                <div className="flex items-center gap-1 text-xs text-dark-400">
                  <HiOutlineClock className="w-3.5 h-3.5" />
                  {daysLeft(tender.closingDate)}d left
                </div>
              </div>

              <h3 className="font-semibold text-dark-100 mb-2 line-clamp-2">{tender.title}</h3>
              <p className="text-sm text-dark-400 mb-4 line-clamp-3 flex-1">{tender.description}</p>

              <div className="flex items-center justify-between pt-3 border-t border-dark-700/50">
                <div>
                  <p className="text-xs text-dark-500">Budget</p>
                  <p className="text-sm font-semibold text-primary-400">₹{tender.budget?.min?.toLocaleString('en-IN')} – ₹{tender.budget?.max?.toLocaleString('en-IN')}</p>
                </div>
                <Link to={`/tenders/${tender._id}`} className="px-4 py-2 text-sm font-medium bg-primary-500/10 text-primary-400 rounded-lg hover:bg-primary-500/20 transition-colors">
                  View →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AvailableTenders;
