/**
 * My Bids Page (Contractor)
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const statusColors = { submitted: 'badge-info', under_review: 'badge-warning', accepted: 'badge-success', rejected: 'badge-danger', withdrawn: 'badge-neutral' };

const MyBids = () => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bids/my?limit=50').then(({ data }) => setBids(data.data || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-dark-100 mb-1">My Bids</h1>
      <p className="text-dark-400 text-sm mb-6">{bids.length} bids submitted</p>

      {bids.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-dark-400 mb-4">You haven't submitted any bids yet.</p>
          <Link to="/contractor/tenders" className="btn-primary text-sm">Browse Tenders →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bids.map((bid, i) => (
            <div key={bid._id} className="glass-card-hover p-5 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Link to={`/tenders/${bid.tender?._id}`} className="font-semibold text-dark-100 hover:text-primary-400 transition-colors">
                      {bid.tender?.title || 'Unknown Tender'}
                    </Link>
                    <span className={statusColors[bid.status]}>{bid.status?.replace('_', ' ')}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-dark-400">
                    <span>Amount: <strong className="text-dark-200">₹{bid.amount?.toLocaleString('en-IN')}</strong></span>
                    <span>•</span>
                    <span>{bid.tender?.category}</span>
                    <span>•</span>
                    <span>Submitted {new Date(bid.submittedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* AI Score */}
                {bid.aiScore !== null && bid.aiScore !== undefined && (
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${bid.aiScore >= 70 ? 'text-primary-400' : bid.aiScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                        {bid.aiScore}
                      </div>
                      <p className="text-[10px] text-dark-500 uppercase">AI Score</p>
                    </div>
                    {bid.fraudFlag && <span className="badge-danger text-xs">⚠ Flagged</span>}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBids;
