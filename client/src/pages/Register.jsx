/**
 * Register Page
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiBolt } from 'react-icons/hi2';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'contractor', company: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) return toast.error('Please fill required fields');
    if (formData.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const user = await register(formData);
      navigate(user.role === 'contractor' ? '/contractor' : '/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-dark-950 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-secondary-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-primary-500/5 rounded-full blur-3xl" />

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-xl flex items-center justify-center">
              <HiBolt className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">BitFlow</span>
          </Link>
          <p className="text-dark-400 mt-2">Create your account</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label">Full Name *</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-field" placeholder="John Doe" />
            </div>

            <div>
              <label className="input-label">Email *</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" placeholder="you@company.com" />
            </div>

            <div>
              <label className="input-label">Password *</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" placeholder="Min 6 characters" />
            </div>

            <div>
              <label className="input-label">Role</label>
              <select name="role" value={formData.role} onChange={handleChange} className="input-field">
                <option value="contractor">Contractor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div>
              <label className="input-label">Company</label>
              <input type="text" name="company" value={formData.company} onChange={handleChange} className="input-field" placeholder="Your company name" />
            </div>

            <div>
              <label className="input-label">Phone</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="input-field" placeholder="+1-555-0123" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-dark-400 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
