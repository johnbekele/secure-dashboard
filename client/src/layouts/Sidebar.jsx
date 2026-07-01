import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  HiHome,
  HiUsers,
  HiOfficeBuilding,
  HiCurrencyDollar,
  HiCalendar,
  HiClipboardList,
  HiBeaker,
  HiDocumentText,
  HiLogout,
  HiX,
  HiViewGrid,
} from 'react-icons/hi';
import { FaBed, FaUserMd, FaFileMedical, FaHospitalAlt } from 'react-icons/fa';
import { ROLES } from '../utils/constants';

const navItems = {
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: HiHome },
    { to: '/admin/users', label: 'Users', icon: HiUsers },
    { to: '/admin/departments', label: 'Departments', icon: HiOfficeBuilding },
    { to: '/admin/beds', label: 'Beds & Wards', icon: FaBed },
    { to: '/admin/billing', label: 'Billing', icon: HiCurrencyDollar },
  ],
  [ROLES.DOCTOR]: [
    { to: '/doctor/dashboard', label: 'Dashboard', icon: HiHome },
    { to: '/doctor/appointments', label: 'Appointments', icon: HiCalendar },
    { to: '/doctor/prescriptions/new', label: 'Prescriptions', icon: HiClipboardList },
    { to: '/doctor/lab-reports/new', label: 'Lab Reports', icon: HiBeaker },
  ],
  [ROLES.PATIENT]: [
    { to: '/patient/dashboard', label: 'Dashboard', icon: HiHome },
    { to: '/patient/book-appointment', label: 'Book Appointment', icon: HiCalendar },
    { to: '/patient/appointments', label: 'My Appointments', icon: HiViewGrid },
    { to: '/patient/prescriptions', label: 'Prescriptions', icon: HiClipboardList },
    { to: '/patient/lab-reports', label: 'Lab Reports', icon: HiBeaker },
    { to: '/patient/bills', label: 'Bills', icon: HiCurrencyDollar },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const items = navItems[user?.role] || [];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
                <FaHospitalAlt className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">MediCare</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 lg:hidden"
            >
              <HiX className="w-5 h-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <FaUserMd className="w-5 h-5 text-primary-600" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 overflow-y-auto">
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                      ${isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Logout */}
          <div className="px-3 py-4 border-t border-gray-200">
            <button
              onClick={logout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <HiLogout className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
