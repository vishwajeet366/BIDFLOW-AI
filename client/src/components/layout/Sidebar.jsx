/**
 * Sidebar Component
 * Collapsible sidebar with role-based menu items.
 */
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineHome, HiOutlineDocumentText, HiOutlinePlusCircle,
  HiOutlineUserGroup, HiOutlineChartBar, HiOutlineClipboardCheck,
  HiOutlineScale, HiOutlineShieldCheck, HiOutlineCog,
  HiOutlineX, HiOutlineCollection,
} from 'react-icons/hi';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  // Menu items based on user role
  const getMenuItems = () => {
    const common = [
      { path: '/profile', icon: HiOutlineCog, label: 'Profile' },
    ];

    if (user?.role === 'admin') {
      return [
        { path: '/admin', icon: HiOutlineHome, label: 'Dashboard' },
        { path: '/admin/tenders/create', icon: HiOutlinePlusCircle, label: 'Create Tender' },
        { path: '/admin/tenders', icon: HiOutlineDocumentText, label: 'Manage Tenders' },
        { path: '/admin/contractors', icon: HiOutlineUserGroup, label: 'Contractors' },
        { path: '/admin/reports', icon: HiOutlineChartBar, label: 'Reports' },
        { path: '/admin/audit-logs', icon: HiOutlineShieldCheck, label: 'Audit Logs' },
        ...common,
      ];
    }

    if (user?.role === 'contractor') {
      return [
        { path: '/contractor', icon: HiOutlineHome, label: 'Dashboard' },
        { path: '/contractor/tenders', icon: HiOutlineCollection, label: 'Available Tenders' },
        { path: '/contractor/my-bids', icon: HiOutlineClipboardCheck, label: 'My Bids' },
        ...common,
      ];
    }

    if (user?.role === 'evaluator') {
      return [
        { path: '/admin', icon: HiOutlineHome, label: 'Dashboard' },
        { path: '/admin/tenders', icon: HiOutlineDocumentText, label: 'Tenders' },
        { path: '/evaluation', icon: HiOutlineScale, label: 'Evaluation Panel' },
        ...common,
      ];
    }

    return common;
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-primary-500/10 text-primary-400 border-l-2 border-primary-400'
        : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800/50'
    }`;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-dark-950/60 backdrop-blur-sm z-40 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 bg-dark-900/95 backdrop-blur-xl border-r border-dark-700/50 
                     transform transition-transform duration-300 lg:translate-x-0 ${
                       isOpen ? 'translate-x-0' : '-translate-x-full'
                     }`}
      >
        <div className="flex flex-col h-full">
          {/* Mobile close button */}
          <div className="lg:hidden flex justify-end p-3">
            <button onClick={onClose} className="p-1 text-dark-400 hover:text-white rounded">
              <HiOutlineX className="w-5 h-5" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {getMenuItems().map((item) => (
              <NavLink key={item.path} to={item.path} end className={linkClass} onClick={onClose}>
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-dark-800">
            <div className="glass-card p-3 text-center">
              <p className="text-xs text-dark-500">BitFlow v1.0</p>
              <p className="text-[10px] text-dark-600 mt-0.5">AI Tender Management</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
