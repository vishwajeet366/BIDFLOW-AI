/**
 * Home Page — Landing page for BitFlow
 * Showcases features, stats, and CTA for registration.
 */
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineShieldCheck, HiOutlineChartBar, HiOutlineLightningBolt, HiOutlineGlobe, HiOutlineUserGroup } from 'react-icons/hi';
import { HiBolt } from 'react-icons/hi2';

const features = [
  { icon: HiOutlineLightningBolt, title: 'AI-Powered Scoring', desc: 'Multi-criteria algorithm evaluates bids on technical, financial, and compliance dimensions automatically.' },
  { icon: HiOutlineShieldCheck, title: 'Fraud Detection', desc: 'Statistical anomaly detection flags suspicious bids, collusion patterns, and outlier pricing in real-time.' },
  { icon: HiOutlineChartBar, title: 'Smart Analytics', desc: 'Interactive dashboards with real-time metrics, trend analysis, and actionable insights for decision-making.' },
  { icon: HiOutlineGlobe, title: 'Vendor Evaluation', desc: 'Historical performance tracking with tiered vendor ratings — Bronze to Platinum — based on track record.' },
  { icon: HiOutlineUserGroup, title: 'Role-Based Access', desc: 'Secure multi-role system for admins, contractors, and evaluators with granular permission controls.' },
  { icon: HiOutlineShieldCheck, title: 'Audit Trail', desc: 'Complete audit logging of every action for compliance, transparency, and regulatory requirements.' },
];

const stats = [
  { value: '500+', label: 'Tenders Managed' },
  { value: '2,000+', label: 'Bids Evaluated' },
  { value: '98%', label: 'Accuracy Rate' },
  { value: '50%', label: 'Time Saved' },
];

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  const dashPath = user?.role === 'contractor' ? '/contractor' : '/admin';

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-xl flex items-center justify-center">
              <HiBolt className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">BitFlow</span>
          </Link>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to={dashPath} className="btn-primary text-sm">Dashboard →</Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-sm">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background gradients */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-secondary-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary-500/10 border border-primary-500/20 rounded-full text-primary-400 text-sm font-medium mb-6 animate-fade-in">
            <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
            AI-Powered Tender Management
          </div>

          <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6 animate-slide-up">
            Smart Tenders,{' '}
            <span className="gradient-text">Smarter</span>{' '}
            Decisions
          </h1>

          <p className="text-lg md:text-xl text-dark-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Automate your tendering process with AI-powered bid scoring, fraud detection, and intelligent vendor evaluation. From creation to award — streamlined.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/register" className="btn-primary text-lg px-8 py-3.5 shadow-lg shadow-primary-500/20">
              Start Free →
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-3.5">
              Sign In
            </Link>
          </div>

          {/* Demo credentials */}
          <div className="mt-8 glass-card inline-block px-6 py-3 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <p className="text-xs text-dark-500">Demo Login — <span className="text-dark-400">admin@bitflow.com</span> / <span className="text-dark-400">password123</span></p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-y border-dark-800/50">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <div key={i} className="text-center animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <p className="text-3xl md:text-4xl font-black gradient-text">{stat.value}</p>
              <p className="text-dark-400 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to <span className="gradient-text">Manage Tenders</span>
            </h2>
            <p className="text-dark-400 max-w-xl mx-auto">End-to-end tender lifecycle management powered by intelligent algorithms.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="glass-card-hover p-6 group animate-slide-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500/20 to-secondary-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-dark-100">{feature.title}</h3>
                <p className="text-dark-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass-card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-secondary-500/5" />
            <div className="relative z-10">
              <h2 className="text-3xl font-bold mb-4">Ready to Modernize Your Tender Process?</h2>
              <p className="text-dark-400 mb-8">Join organizations using AI to make better, faster procurement decisions.</p>
              <Link to="/register" className="btn-primary text-lg px-8 py-3.5">Get Started Free →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800/50 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-lg flex items-center justify-center">
              <HiBolt className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold gradient-text">BitFlow</span>
          </div>
          <p className="text-dark-500 text-sm">© 2024 BitFlow. AI-Powered Tender Management System.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
