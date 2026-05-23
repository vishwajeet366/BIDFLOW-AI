/**
 * Reports & Analytics Page
 */
import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

const COLORS = ['#34d399', '#8b5cf6', '#f59e0b', '#3b82f6', '#ec4899', '#ef4444'];

const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/analytics').then(({ data: res }) => setData(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-64 rounded-xl" />)}</div>;

  const overview = data?.overview || {};
  const radarData = data?.avgScores ? [
    { subject: 'Technical', value: Math.round(data.avgScores.avgTechnical || 0), fullMark: 100 },
    { subject: 'Financial', value: Math.round(data.avgScores.avgFinancial || 0), fullMark: 100 },
    { subject: 'Experience', value: Math.round(data.avgScores.avgExperience || 0), fullMark: 100 },
    { subject: 'Compliance', value: Math.round(data.avgScores.avgCompliance || 0), fullMark: 100 },
  ] : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-dark-100">Reports & Analytics</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Published', value: overview.publishedTenders, color: 'text-primary-400' },
          { label: 'Closed', value: overview.closedTenders, color: 'text-amber-400' },
          { label: 'Awarded', value: overview.awardedTenders, color: 'text-blue-400' },
          { label: 'Avg Score', value: Math.round(data?.avgScores?.avgOverall || 0), color: 'text-secondary-400' },
        ].map((item, i) => (
          <div key={i} className="kpi-card text-center">
            <p className={`text-3xl font-bold ${item.color}`}>{item.value}</p>
            <p className="text-sm text-dark-400">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Pie */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-200 mb-4">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={data?.categoryDistribution || []} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" nameKey="name" stroke="none">
                {(data?.categoryDistribution || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Radar */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-200 mb-4">Average Bid Scores</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
              <Radar name="Average" dataKey="value" stroke="#34d399" fill="#34d399" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-dark-200 mb-4">Monthly Tender Volume</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data?.monthlyTrend || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }} />
            <Bar dataKey="tenders" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Reports;
