/**
 * Evaluation Panel Page
 * AI scoring, rankings, fraud detection, and final selection.
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

const EvaluationPanel = () => {
  const { tenderId } = useParams();
  const [tender, setTender] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scoring, setScoring] = useState(false);

  useEffect(() => { fetchData(); }, [tenderId]);

  const fetchData = async () => {
    try {
      const [tenderRes, bidsRes] = await Promise.all([
        api.get(`/tenders/${tenderId}`),
        api.get(`/tenders/${tenderId}/bids`),
      ]);
      setTender(tenderRes.data.data);
      setBids(bidsRes.data.data || []);

      // Try to fetch existing evaluation
      try {
        const evalRes = await api.get(`/evaluations/${tenderId}`);
        setEvaluation(evalRes.data.data);
      } catch (e) { /* No evaluation yet */ }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const runScoring = async () => {
    setScoring(true);
    try {
      const { data } = await api.post(`/evaluations/score/${tenderId}`);
      setEvaluation(data.data.evaluation);
      toast.success(`Scored ${bids.length} bids successfully!`);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Scoring failed'); }
    finally { setScoring(false); }
  };

  const selectWinner = async (bidId) => {
    if (!window.confirm('Are you sure you want to award this tender to the selected bid?')) return;
    try {
      await api.post(`/evaluations/select/${tenderId}`, { bidId });
      toast.success('Tender awarded successfully!');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Selection failed'); }
  };

  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)}</div>;
  if (!tender) return <div className="text-center text-dark-400 py-12">Tender not found.</div>;

  const radarData = evaluation?.comparisonData?.datasets?.map((ds) => ({
    name: ds.name,
    data: ds.data,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">Evaluation Panel</h1>
          <p className="text-dark-400 text-sm mt-1">{tender.title}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={runScoring} disabled={scoring || bids.length === 0} className="btn-primary text-sm">
            {scoring ? '⏳ Scoring...' : '🤖 Run AI Scoring'}
          </button>
          <Link to={`/evaluation/${tenderId}/compare`} className="btn-secondary text-sm">
            📊 Compare Bids
          </Link>
        </div>
      </div>

      {/* Recommendation */}
      {evaluation?.recommendation?.bidId && (
        <div className="glass-card p-6 border-l-4 border-primary-400">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🎯</span>
            <h3 className="font-semibold text-dark-100">AI Recommendation</h3>
            <span className="badge-success">{evaluation.recommendation.confidence}% Confidence</span>
          </div>
          <p className="text-sm text-dark-300">{evaluation.recommendation.reasoning}</p>
        </div>
      )}

      {/* Bid Rankings */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-dark-200 mb-4">Bid Rankings ({bids.length} bids)</h3>
        <div className="space-y-3">
          {bids.sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0)).map((bid, i) => (
            <div key={bid._id} className={`p-4 rounded-xl border transition-all animate-slide-up ${i === 0 && bid.aiScore ? 'border-primary-500/30 bg-primary-500/5' : 'border-dark-700/50 bg-dark-800/20'}`} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${i === 0 ? 'bg-primary-500/20 text-primary-400' : i === 1 ? 'bg-secondary-500/20 text-secondary-400' : 'bg-dark-700/50 text-dark-400'}`}>
                    #{i + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-dark-100">{bid.contractor?.name}</p>
                    <p className="text-xs text-dark-400">{bid.contractor?.company} • ₹{bid.amount?.toLocaleString('en-IN')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Score Pills */}
                  {bid.aiScore !== null && (
                    <div className="flex gap-2">
                      <div className="text-center px-2">
                        <p className="text-xs text-dark-500">Tech</p>
                        <p className="text-sm font-bold text-blue-400">{bid.technicalScore}</p>
                      </div>
                      <div className="text-center px-2">
                        <p className="text-xs text-dark-500">Fin</p>
                        <p className="text-sm font-bold text-emerald-400">{bid.financialScore}</p>
                      </div>
                      <div className="text-center px-2">
                        <p className="text-xs text-dark-500">Exp</p>
                        <p className="text-sm font-bold text-amber-400">{bid.experienceScore}</p>
                      </div>
                      <div className="text-center px-2 border-l border-dark-700">
                        <p className="text-xs text-dark-500">Overall</p>
                        <p className={`text-lg font-bold ${bid.aiScore >= 70 ? 'text-primary-400' : bid.aiScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                          {bid.aiScore}
                        </p>
                      </div>
                    </div>
                  )}

                  {bid.fraudFlag && <span className="badge-danger">⚠ Fraud Risk</span>}

                  {tender.status !== 'awarded' && bid.aiScore !== null && (
                    <button onClick={() => selectWinner(bid._id)} className="px-3 py-1.5 text-xs font-medium bg-primary-500/10 text-primary-400 rounded-lg hover:bg-primary-500/20 transition-colors">
                      Award ✓
                    </button>
                  )}
                </div>
              </div>

              {/* Fraud reasons */}
              {bid.fraudFlag && bid.fraudReasons?.length > 0 && (
                <div className="mt-3 p-3 bg-red-500/5 border border-red-500/10 rounded-lg">
                  <p className="text-xs text-red-400 font-medium mb-1">Fraud Indicators:</p>
                  {bid.fraudReasons.map((reason, ri) => (
                    <p key={ri} className="text-xs text-red-300/70">• {reason}</p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Radar Chart */}
      {radarData.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-200 mb-4">Score Comparison</h3>
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData[0]?.data || []}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
              {radarData.map((ds, i) => (
                <Radar key={i} name={ds.name} dataKey="value" stroke={['#34d399', '#8b5cf6', '#f59e0b', '#3b82f6'][i % 4]} fill={['#34d399', '#8b5cf6', '#f59e0b', '#3b82f6'][i % 4]} fillOpacity={0.1} strokeWidth={2} />
              ))}
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default EvaluationPanel;
