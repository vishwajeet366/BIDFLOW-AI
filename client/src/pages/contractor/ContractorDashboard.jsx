/**
 * Contractor Dashboard
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { HiOutlineDocumentText, HiOutlineCheckCircle, HiOutlineClock } from 'react-icons/hi';
import { HiOutlineCurrencyRupee } from 'react-icons/hi2';

const ContractorDashboard = () => {
  const { user } = useAuth();
  const [bids, setBids] = useState([]);
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bidsRes, tendersRes] = await Promise.all([
          api.get('/bids/my?limit=5'),
          api.get('/tenders?limit=5'),
        ]);
        setBids(bidsRes.data.data || []);
        setTenders(tendersRes.data.data || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const stats = [
    { label: 'Total Bids', value: user?.totalBidsSubmitted || 0, icon: HiOutlineDocumentText, color: 'from-primary-400 to-emerald-400' },
    { label: 'Bids Won', value: user?.totalBidsWon || 0, icon: HiOutlineCheckCircle, color: 'from-secondary-400 to-violet-400' },
    { label: 'Vendor Score', value: user?.vendorScore || 0, icon: HiOutlineCurrencyRupee, color: 'from-amber-400 to-orange-400' },
    { label: 'Tier', value: user?.vendorTier || 'Bronze', icon: HiOutlineClock, color: 'from-blue-400 to-cyan-400' },
  ];

  if (loading) return <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-100">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-dark-400 text-sm mt-1">Here's your bidding overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="kpi-card animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-dark-100 mt-2">{stat.value}</p>
            <p className="text-sm text-dark-400">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bids */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-dark-200">My Recent Bids</h3>
            <Link to="/contractor/my-bids" className="text-xs text-primary-400 hover:text-primary-300">View All →</Link>
          </div>
          {bids.length === 0 ? (
            <p className="text-dark-500 text-sm text-center py-6">No bids yet. Start bidding!</p>
          ) : bids.map((bid) => (
            <div key={bid._id} className="flex items-center justify-between py-3 border-b border-dark-800/50 last:border-0">
              <div>
                <p className="text-sm font-medium text-dark-200">{bid.tender?.title}</p>
                <p className="text-xs text-dark-500">₹{bid.amount?.toLocaleString('en-IN')} • {bid.tender?.category}</p>
              </div>
              <span className={`badge-${bid.status === 'accepted' ? 'success' : bid.status === 'rejected' ? 'danger' : bid.status === 'under_review' ? 'warning' : 'info'}`}>
                {bid.status?.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>

        {/* Available Tenders */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-dark-200">Available Tenders</h3>
            <Link to="/contractor/tenders" className="text-xs text-primary-400 hover:text-primary-300">Browse All →</Link>
          </div>
          {tenders.map((tender) => (
            <Link key={tender._id} to={`/tenders/${tender._id}`} className="block py-3 border-b border-dark-800/50 last:border-0 hover:bg-dark-800/20 rounded px-2 -mx-2 transition-colors">
              <p className="text-sm font-medium text-dark-200">{tender.title}</p>
              <div className="flex items-center gap-2 mt-1 text-xs text-dark-500">
                <span>{tender.category}</span>
                <span>•</span>
                <span>₹{tender.budget?.min?.toLocaleString('en-IN')} – ₹{tender.budget?.max?.toLocaleString('en-IN')}</span>
                <span>•</span>
                <span>Due {new Date(tender.closingDate).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContractorDashboard;
