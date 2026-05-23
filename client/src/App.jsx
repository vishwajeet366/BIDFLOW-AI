/**
 * App Component — Root routing configuration
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

// Public pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import CreateTender from './pages/admin/CreateTender';
import ManageTenders from './pages/admin/ManageTenders';
import ManageContractors from './pages/admin/ManageContractors';
import Reports from './pages/admin/Reports';
import AuditLogs from './pages/admin/AuditLogs';

// Contractor pages
import ContractorDashboard from './pages/contractor/ContractorDashboard';
import AvailableTenders from './pages/contractor/AvailableTenders';
import SubmitBid from './pages/contractor/SubmitBid';
import MyBids from './pages/contractor/MyBids';

// Shared pages
import TenderDetails from './pages/TenderDetails';
import EvaluationPanel from './pages/evaluation/EvaluationPanel';
import BidComparison from './pages/evaluation/BidComparison';
import Profile from './pages/Profile';

function App() {
  const { user } = useAuth();

  // Determine where to redirect after login based on role
  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin' || user.role === 'evaluator') return '/admin';
    return '/contractor';
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes — wrapped in DashboardLayout */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin', 'evaluator']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/tenders/create" element={<ProtectedRoute roles={['admin']}><CreateTender /></ProtectedRoute>} />
        <Route path="/admin/tenders" element={<ProtectedRoute roles={['admin', 'evaluator']}><ManageTenders /></ProtectedRoute>} />
        <Route path="/admin/contractors" element={<ProtectedRoute roles={['admin']}><ManageContractors /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><Reports /></ProtectedRoute>} />
        <Route path="/admin/audit-logs" element={<ProtectedRoute roles={['admin']}><AuditLogs /></ProtectedRoute>} />

        {/* Contractor Routes */}
        <Route path="/contractor" element={<ProtectedRoute roles={['contractor']}><ContractorDashboard /></ProtectedRoute>} />
        <Route path="/contractor/tenders" element={<ProtectedRoute roles={['contractor']}><AvailableTenders /></ProtectedRoute>} />
        <Route path="/contractor/bid/:tenderId" element={<ProtectedRoute roles={['contractor']}><SubmitBid /></ProtectedRoute>} />
        <Route path="/contractor/my-bids" element={<ProtectedRoute roles={['contractor']}><MyBids /></ProtectedRoute>} />

        {/* Shared Routes */}
        <Route path="/tenders/:id" element={<TenderDetails />} />
        <Route path="/evaluation/:tenderId" element={<ProtectedRoute roles={['admin', 'evaluator']}><EvaluationPanel /></ProtectedRoute>} />
        <Route path="/evaluation/:tenderId/compare" element={<ProtectedRoute roles={['admin', 'evaluator']}><BidComparison /></ProtectedRoute>} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
