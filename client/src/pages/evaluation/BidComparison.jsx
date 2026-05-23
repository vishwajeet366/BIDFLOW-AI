/**
 * Bid Comparison Page
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const COLORS = ['#34d399', '#8b5cf6', '#f59e0b', '#3b82f6', '#ec4899'];

const BidComparison = () => {
  const { tenderId } = useParams();
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.post(`/evaluations/compare/${tenderId}`).then(({ data }) => setComparison(data.data)).catch(console.error).finally(() => setLoading(false));
  }, [tenderId]);

  if (loading) return <div className="space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="skeleton h-64 rounded-xl" />)}</div>;
  if (!comparison) return <div className="text-center text-dark-400 py-12">No comparison data available. Run AI scoring first.</div>;

  const barData = comparison.matrix?.map((bid) => ({
    name: bid.contractor?.name?.split(' ')[0] || 'Bidder',
    Technical: bid.scores?.technical || 0,
    Financial: bid.scores?.financial || 0,
    Experience: bid.scores?.experience || 0,
    Compliance: bid.scores?.compliance || 0,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">Bid Comparison</h1>
          <p className="text-dark-400 text-sm mt-1">{comparison.totalBids} bids • Average score: {comparison.averageScore}</p>
        </div>
        <Link to={`/evaluation/${tenderId}`} className="btn-secondary text-sm">← Back to Panel</Link>
      </div>

      {/* Recommendation */}
      {comparison.recommendation?.bidId && (
        <div className="glass-card p-6 border-l-4 border-primary-400">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🎯</span>
            <h3 className="font-semibold text-dark-100">AI Recommendation: {comparison.recommendation.contractorName}</h3>
            <span className="badge-success">{comparison.recommendation.confidence}%</span>
          </div>
          <p className="text-sm text-dark-300">{comparison.recommendation.reasoning}</p>
        </div>
      )}

      {/* Comparison Bar Chart */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-dark-200 mb-4">Score Breakdown</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[0, 100]} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }} />
            <Bar dataKey="Technical" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Financial" fill="#34d399" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Experience" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Compliance" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-3">
          {[{ label: 'Technical', color: '#3b82f6' }, { label: 'Financial', color: '#34d399' }, { label: 'Experience', color: '#f59e0b' }, { label: 'Compliance', color: '#8b5cf6' }].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5 text-xs text-dark-400">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />{l.label}
            </div>
          ))}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700/50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Rank</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Contractor</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Amount</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Tech</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Financial</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Exp</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Compliance</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Overall</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Risk</th>
              </tr>
            </thead>
            <tbody>
              {comparison.rankings?.map((rank, i) => {
                const bid = comparison.matrix?.find((m) => m.bidId?.toString() === rank.bidId?.toString());
                return (
                  <tr key={i} className={`border-b border-dark-800/50 ${i === 0 ? 'bg-primary-500/5' : 'hover:bg-dark-800/30'} transition-colors`}>
                    <td className="px-4 py-3 text-sm font-bold text-dark-300">#{rank.rank}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-dark-200">{rank.contractor?.name}</p>
                      <p className="text-xs text-dark-500">{rank.contractor?.company}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-dark-200">₹{bid?.amount?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-center text-sm text-blue-400">{bid?.scores?.technical}</td>
                    <td className="px-4 py-3 text-center text-sm text-emerald-400">{bid?.scores?.financial}</td>
                    <td className="px-4 py-3 text-center text-sm text-amber-400">{bid?.scores?.experience}</td>
                    <td className="px-4 py-3 text-center text-sm text-violet-400">{bid?.scores?.compliance}</td>
                    <td className="px-4 py-3 text-center"><span className={`text-sm font-bold ${rank.overallScore >= 70 ? 'text-primary-400' : rank.overallScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{rank.overallScore}</span></td>
                    <td className="px-4 py-3 text-center">{bid?.fraudFlag ? <span className="badge-danger text-xs">High</span> : <span className="badge-success text-xs">{bid?.riskLevel || 'Low'}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BidComparison;
