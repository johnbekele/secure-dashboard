import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import AppointmentChart from '../../components/charts/AppointmentChart';
import RevenueChart from '../../components/charts/RevenueChart';
import PatientStatsChart from '../../components/charts/PatientStatsChart';
import { HiUsers, HiCalendar, HiCurrencyDollar } from 'react-icons/hi';
import { FaUserMd } from 'react-icons/fa';
import { formatDate, formatCurrency } from '../../utils/formatters';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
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
      label: 'Total Patients',
      value: stats?.totalPatients ?? 0,
      icon: HiUsers,
      color: 'bg-blue-500',
    },
    {
      label: 'Total Doctors',
      value: stats?.totalDoctors ?? 0,
      icon: FaUserMd,
      color: 'bg-teal-500',
    },
    {
      label: 'Appointments Today',
      value: stats?.appointmentsToday ?? 0,
      icon: HiCalendar,
      color: 'bg-purple-500',
    },
    {
      label: 'Revenue This Month',
      value: formatCurrency(stats?.revenueThisMonth ?? 0),
      icon: HiCurrencyDollar,
      color: 'bg-green-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of hospital operations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AppointmentChart data={stats?.appointmentChart || []} />
        <RevenueChart data={stats?.revenueChart || []} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PatientStatsChart data={stats?.patientStats || []} />

        {/* Recent Appointments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Appointments</h3>
          <div className="space-y-3">
            {(stats?.recentAppointments || []).length === 0 ? (
              <p className="text-gray-500 text-center py-4">No recent appointments</p>
            ) : (
              stats.recentAppointments.slice(0, 5).map((apt) => (
                <div
                  key={apt._id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {apt.patient?.firstName} {apt.patient?.lastName}
                    </p>
                    <p className="text-xs text-gray-500">
                      Dr. {apt.doctor?.firstName} {apt.doctor?.lastName} - {formatDate(apt.date)}
                    </p>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
