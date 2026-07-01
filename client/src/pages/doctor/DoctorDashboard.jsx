import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import { HiCalendar, HiUsers, HiClipboardList, HiClock } from 'react-icons/hi';
import { formatDate, formatTime } from '../../utils/formatters';

export default function DoctorDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/doctor/dashboard');
        setStats(data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner />;

  const statCards = [
    {
      label: "Today's Appointments",
      value: stats?.todayAppointments ?? 0,
      icon: HiCalendar,
      color: 'bg-blue-500',
    },
    {
      label: 'Total Patients',
      value: stats?.totalPatients ?? 0,
      icon: HiUsers,
      color: 'bg-teal-500',
    },
    {
      label: 'Pending Reports',
      value: stats?.pendingReports ?? 0,
      icon: HiClipboardList,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Doctor Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back, Dr. {stats?.doctorName || ''}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Appointments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Today&apos;s Appointments</h3>
            <Button size="sm" variant="outline" onClick={() => navigate('/doctor/appointments')}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {(stats?.todayAppointmentsList || []).length === 0 ? (
              <p className="text-gray-500 text-center py-4">No appointments today</p>
            ) : (
              stats.todayAppointmentsList.map((apt) => (
                <div
                  key={apt._id}
                  className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <HiClock className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {apt.patient?.firstName} {apt.patient?.lastName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatTime(apt.time || apt.date)} - {apt.reason || 'General Consultation'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/doctor/appointments')}
              className="p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors text-left"
            >
              <HiCalendar className="w-8 h-8 text-blue-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">View Appointments</p>
              <p className="text-xs text-gray-500 mt-1">Manage your schedule</p>
            </button>
            <button
              onClick={() => navigate('/doctor/prescriptions/new')}
              className="p-4 bg-teal-50 rounded-xl hover:bg-teal-100 transition-colors text-left"
            >
              <HiClipboardList className="w-8 h-8 text-teal-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">Write Prescription</p>
              <p className="text-xs text-gray-500 mt-1">Create new prescription</p>
            </button>
            <button
              onClick={() => navigate('/doctor/lab-reports/new')}
              className="p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors text-left"
            >
              <HiClipboardList className="w-8 h-8 text-purple-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">Lab Report</p>
              <p className="text-xs text-gray-500 mt-1">Create lab report</p>
            </button>
            <button
              onClick={() => navigate('/doctor/appointments')}
              className="p-4 bg-yellow-50 rounded-xl hover:bg-yellow-100 transition-colors text-left"
            >
              <HiUsers className="w-8 h-8 text-yellow-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">My Patients</p>
              <p className="text-xs text-gray-500 mt-1">View patient records</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
