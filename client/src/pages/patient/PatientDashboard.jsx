import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import { HiCalendar, HiClipboardList, HiCurrencyDollar, HiClock } from 'react-icons/hi';
import { formatDate, formatTime } from '../../utils/formatters';

export default function PatientDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/patient/dashboard');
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
      label: 'Upcoming Appointments',
      value: stats?.upcomingAppointments ?? 0,
      icon: HiCalendar,
      color: 'bg-blue-500',
    },
    {
      label: 'Active Prescriptions',
      value: stats?.activePrescriptions ?? 0,
      icon: HiClipboardList,
      color: 'bg-teal-500',
    },
    {
      label: 'Pending Bills',
      value: stats?.pendingBills ?? 0,
      icon: HiCurrencyDollar,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Patient Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome, {stats?.patientName || 'Patient'}</p>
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
        {/* Upcoming Appointments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h3>
            <Button size="sm" variant="outline" onClick={() => navigate('/patient/appointments')}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {(stats?.upcomingAppointmentsList || []).length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-500 mb-3">No upcoming appointments</p>
                <Button size="sm" onClick={() => navigate('/patient/book-appointment')}>
                  Book an Appointment
                </Button>
              </div>
            ) : (
              stats.upcomingAppointmentsList.slice(0, 5).map((apt) => (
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
                        Dr. {apt.doctor?.firstName} {apt.doctor?.lastName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(apt.date)} at {formatTime(apt.time || apt.date)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Prescriptions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Prescriptions</h3>
            <Button size="sm" variant="outline" onClick={() => navigate('/patient/prescriptions')}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {(stats?.recentPrescriptions || []).length === 0 ? (
              <p className="text-gray-500 text-center py-4">No prescriptions</p>
            ) : (
              stats.recentPrescriptions.slice(0, 5).map((rx) => (
                <div
                  key={rx._id}
                  className="py-3 border-b border-gray-100 last:border-0"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{rx.diagnosis}</p>
                      <p className="text-xs text-gray-500">
                        Dr. {rx.doctor?.firstName} {rx.doctor?.lastName} - {formatDate(rx.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {(rx.medications || []).length} medication(s)
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
