/**
 * Admin Dashboard
 * KPI cards, charts, and recent activity.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { HiOutlineDocumentText, HiOutlineUserGroup, HiOutlineCheckCircle } from 'react-icons/hi';
import { HiOutlineCurrencyRupee } from 'react-icons/hi2';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

const CHART_COLORS = ['#34d399', '#8b5cf6', '#f59e0b', '#3b82f6', '#ec4899', '#ef4444', '#06b6d4', '#84cc16'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data: res } = await api.get('/users/analytics');
        setData(res.data);
      } catch (e) {
        console.error('Analytics error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-xl" />
          <div className="skeleton h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const overview = data?.overview || {};
  const kpis = [
    { label: 'Total Tenders', value: overview.totalTenders || 0, icon: HiOutlineDocumentText, color: 'from-primary-400 to-emerald-400', change: '+12%' },
    { label: 'Total Bids', value: overview.totalBids || 0, icon: HiOutlineCurrencyRupee, color: 'from-secondary-400 to-violet-400', change: '+8%' },
    { label: 'Contractors', value: overview.totalContractors || 0, icon: HiOutlineUserGroup, color: 'from-amber-400 to-orange-400', change: '+5%' },
    { label: 'Awarded', value: overview.awardedTenders || 0, icon: HiOutlineCheckCircle, color: 'from-blue-400 to-cyan-400', change: '+3%' },
  ];

  const radarData = data?.avgScores ? [
    { subject: 'Technical', A: Math.round(data.avgScores.avgTechnical || 0) },
    { subject: 'Financial', A: Math.round(data.avgScores.avgFinancial || 0) },
    { subject: 'Experience', A: Math.round(data.avgScores.avgExperience || 0) },
    { subject: 'Compliance', A: Math.round(data.avgScores.avgCompliance || 0) },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">Dashboard</h1>
          <p className="text-dark-400 text-sm mt-1">Overview of your tender management system</p>
        </div>
        <Link to="/admin/tenders/create" className="btn-primary text-sm">+ New Tender</Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="kpi-card animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center`}>
                <kpi.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium text-emerald-400">{kpi.change}</span>
            </div>
            <p className="text-3xl font-bold text-dark-100 mt-2">{kpi.value}</p>
            <p className="text-sm text-dark-400">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-200 mb-4">Tender Categories</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data?.categoryDistribution || []}
                cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                paddingAngle={4} dataKey="value" nameKey="name"
                stroke="none"
              >
                {(data?.categoryDistribution || []).map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {(data?.categoryDistribution || []).map((cat, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-dark-400">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {cat.name}
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-200 mb-4">Monthly Tender Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.monthlyTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }} />
              <Bar dataKey="tenders" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-200 mb-4">Recent Tenders</h3>
          <div className="space-y-3">
            {(data?.recentTenders || []).map((tender) => (
              <Link key={tender._id} to={`/tenders/${tender._id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-dark-800/30 transition-colors">
                <div>
                  <p className="text-sm font-medium text-dark-200">{tender.title}</p>
                  <p className="text-xs text-dark-500">{tender.category} • {tender.createdBy?.name}</p>
                </div>
                <span className={`badge-${tender.status === 'published' ? 'success' : tender.status === 'draft' ? 'neutral' : tender.status === 'awarded' ? 'info' : 'warning'}`}>
                  {tender.status}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-semibold text-dark-200 mb-4">Recent Bids</h3>
          <div className="space-y-3">
            {(data?.recentBids || []).map((bid) => (
              <div key={bid._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-dark-800/30 transition-colors">
                <div>
                  <p className="text-sm font-medium text-dark-200">₹{bid.amount?.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-dark-500">{bid.contractor?.name} • {bid.tender?.title}</p>
                </div>
                <span className={`badge-${bid.status === 'submitted' ? 'info' : bid.status === 'accepted' ? 'success' : 'warning'}`}>
                  {bid.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
