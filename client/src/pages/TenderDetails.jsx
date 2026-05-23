/**
 * Tender Details Page (shared by all roles)
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { HiOutlineClock, HiOutlineUserGroup, HiOutlineTag } from 'react-icons/hi';
import { HiOutlineCurrencyRupee } from 'react-icons/hi2';

const statusColors = { draft: 'badge-neutral', published: 'badge-success', closed: 'badge-warning', awarded: 'badge-info', cancelled: 'badge-danger' };

const TenderDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/tenders/${id}`).then(({ data }) => setTender(data.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-4xl mx-auto"><div className="skeleton h-96 rounded-xl" /></div>;
  if (!tender) return <div className="text-center text-dark-400 py-12">Tender not found.</div>;

  const daysLeft = Math.max(0, Math.ceil((new Date(tender.closingDate) - new Date()) / (1000 * 60 * 60 * 24)));
  const isOpen = tender.status === 'published' && daysLeft > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="glass-card p-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className={statusColors[tender.status]}>{tender.status}</span>
            <h1 className="text-2xl font-bold text-dark-100 mt-2">{tender.title}</h1>
          </div>
          {user?.role === 'contractor' && isOpen && (
            <Link to={`/contractor/bid/${tender._id}`} className="btn-primary">Submit Bid →</Link>
          )}
          {(user?.role === 'admin' || user?.role === 'evaluator') && tender.bidCount > 0 && (
            <Link to={`/evaluation/${tender._id}`} className="btn-primary">Evaluate Bids →</Link>
          )}
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-dark-800/30">
            <HiOutlineTag className="w-5 h-5 text-primary-400" />
            <div>
              <p className="text-xs text-dark-500">Category</p>
              <p className="text-sm font-medium text-dark-200">{tender.category}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-dark-800/30">
            <HiOutlineCurrencyRupee className="w-5 h-5 text-emerald-400" />
            <div>
              <p className="text-xs text-dark-500">Budget</p>
              <p className="text-sm font-medium text-dark-200">₹{tender.budget?.min?.toLocaleString('en-IN')} – ₹{tender.budget?.max?.toLocaleString('en-IN')}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-dark-800/30">
            <HiOutlineClock className="w-5 h-5 text-amber-400" />
            <div>
              <p className="text-xs text-dark-500">Deadline</p>
              <p className="text-sm font-medium text-dark-200">{daysLeft > 0 ? `${daysLeft} days left` : 'Closed'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-dark-800/30">
            <HiOutlineUserGroup className="w-5 h-5 text-secondary-400" />
            <div>
              <p className="text-xs text-dark-500">Bids</p>
              <p className="text-sm font-medium text-dark-200">{tender.bidCount || 0} received</p>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="glass-card p-6">
        <h2 className="font-semibold text-dark-200 mb-3">Description</h2>
        <p className="text-dark-300 leading-relaxed whitespace-pre-wrap">{tender.description}</p>
      </div>

      {/* Requirements */}
      {tender.requirements?.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="font-semibold text-dark-200 mb-3">Requirements</h2>
          <div className="space-y-2">
            {tender.requirements.map((req, i) => (
              <div key={i} className="flex items-start gap-3 p-2">
                <span className="mt-0.5 w-5 h-5 bg-primary-500/20 text-primary-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                <p className="text-sm text-dark-300">{req}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Awarded Info */}
      {tender.status === 'awarded' && tender.awardedTo && (
        <div className="glass-card p-6 border-l-4 border-primary-400">
          <h2 className="font-semibold text-dark-200 mb-2">🏆 Awarded To</h2>
          <p className="text-dark-300">{tender.awardedTo.name} — {tender.awardedTo.company}</p>
        </div>
      )}

      {/* Timeline */}
      <div className="glass-card p-6">
        <h2 className="font-semibold text-dark-200 mb-3">Timeline</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-2 h-2 bg-primary-400 rounded-full" />
            <span className="text-dark-400 w-24">Created</span>
            <span className="text-dark-300">{new Date(tender.createdAt).toLocaleDateString()}</span>
          </div>
          {tender.publishedAt && (
            <div className="flex items-center gap-3 text-sm">
              <span className="w-2 h-2 bg-emerald-400 rounded-full" />
              <span className="text-dark-400 w-24">Published</span>
              <span className="text-dark-300">{new Date(tender.publishedAt).toLocaleDateString()}</span>
            </div>
          )}
          <div className="flex items-center gap-3 text-sm">
            <span className={`w-2 h-2 rounded-full ${daysLeft > 0 ? 'bg-amber-400' : 'bg-red-400'}`} />
            <span className="text-dark-400 w-24">Closing</span>
            <span className="text-dark-300">{new Date(tender.closingDate).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenderDetails;
