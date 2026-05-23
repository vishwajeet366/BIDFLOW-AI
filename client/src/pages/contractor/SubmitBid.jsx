/**
 * Submit Bid Page
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const SubmitBid = () => {
  const { tenderId } = useParams();
  const navigate = useNavigate();
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ amount: '', proposal: '', deliveryTimeline: '' });

  useEffect(() => {
    api.get(`/tenders/${tenderId}`).then(({ data }) => setTender(data.data)).catch(console.error).finally(() => setLoading(false));
  }, [tenderId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.proposal) return toast.error('Amount and proposal are required');
    setSubmitting(true);
    try {
      await api.post('/bids', { tenderId, amount: Number(form.amount), proposal: form.proposal, deliveryTimeline: form.deliveryTimeline });
      toast.success('Bid submitted successfully!');
      navigate('/contractor/my-bids');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit bid');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="max-w-3xl mx-auto"><div className="skeleton h-96 rounded-xl" /></div>;
  if (!tender) return <div className="text-center text-dark-400 py-12">Tender not found.</div>;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Tender Summary */}
      <div className="glass-card p-6 mb-6">
        <h2 className="text-lg font-bold text-dark-100 mb-2">{tender.title}</h2>
        <div className="flex flex-wrap gap-3 text-sm text-dark-400">
          <span>{tender.category}</span>
          <span>•</span>
          <span>Budget: ₹{tender.budget?.min?.toLocaleString('en-IN')} – ₹{tender.budget?.max?.toLocaleString('en-IN')}</span>
          <span>•</span>
          <span>Deadline: {new Date(tender.closingDate).toLocaleDateString()}</span>
        </div>
        {tender.requirements?.length > 0 && (
          <div className="mt-4">
            <p className="text-xs text-dark-400 mb-1.5 font-medium">Requirements:</p>
            <div className="flex flex-wrap gap-2">
              {tender.requirements.map((req, i) => <span key={i} className="badge-neutral text-xs">{req}</span>)}
            </div>
          </div>
        )}
      </div>

      {/* Bid Form */}
      <h1 className="text-2xl font-bold text-dark-100 mb-1">Submit Your Bid</h1>
      <p className="text-dark-400 text-sm mb-6">Provide your bid details below.</p>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
        <div>
          <label className="input-label">Bid Amount (₹) *</label>
          <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="input-field" placeholder="Enter your bid amount" />
          <p className="text-xs text-dark-500 mt-1">Budget range: ₹{tender.budget?.min?.toLocaleString('en-IN')} – ₹{tender.budget?.max?.toLocaleString('en-IN')}</p>
        </div>

        <div>
          <label className="input-label">Delivery Timeline</label>
          <input type="text" value={form.deliveryTimeline} onChange={(e) => setForm({ ...form, deliveryTimeline: e.target.value })} className="input-field" placeholder="e.g., 6 months" />
        </div>

        <div>
          <label className="input-label">Proposal * <span className="text-dark-500">(Include methodology, team, deliverables)</span></label>
          <textarea value={form.proposal} onChange={(e) => setForm({ ...form, proposal: e.target.value })} rows={10} className="input-field resize-none" placeholder="Describe your approach, methodology, team composition, timeline, deliverables, and why you're the best fit for this tender..." />
          <p className="text-xs text-dark-500 mt-1">{form.proposal.length} characters • Tip: Include keywords like methodology, timeline, quality assurance for higher AI scores</p>
        </div>

        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={submitting} className="btn-primary flex-1 py-3">
            {submitting ? 'Submitting...' : 'Submit Bid'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default SubmitBid;
