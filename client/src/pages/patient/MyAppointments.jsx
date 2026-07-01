import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiXCircle } from 'react-icons/hi';
import { formatDate, formatTime } from '../../utils/formatters';
import { APPOINTMENT_STATUS } from '../../utils/constants';

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedApt, setSelectedApt] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 10);
      if (statusFilter) params.append('status', statusFilter);
      const { data } = await api.get(`/patient/appointments?${params}`);
      setAppointments(data.appointments || data.data || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [page, statusFilter]);

  const handleCancel = async () => {
    if (!selectedApt) return;
    setActionLoading(true);
    try {
      await api.put(`/patient/appointments/${selectedApt._id}/cancel`);
      toast.success('Appointment cancelled');
      setConfirmOpen(false);
      setSelectedApt(null);
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel appointment');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'doctor',
      label: 'Doctor',
      render: (val) => val ? `Dr. ${val.firstName} ${val.lastName}` : 'N/A',
    },
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: (val) => formatDate(val),
    },
    {
      key: 'time',
      label: 'Time',
      render: (val, row) => formatTime(val || row.date),
    },
    { key: 'reason', label: 'Reason', render: (val) => val || 'General' },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <StatusBadge status={val} />,
    },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>
        <p className="text-gray-500 text-sm mt-1">View and manage your appointments</p>
      </div>

      {/* Filter */}
      <div className="flex gap-3">
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All Statuses</option>
          {Object.values(APPOINTMENT_STATUS).map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>
      </div>

      <Table
        columns={columns}
        data={appointments}
        actions={(row) =>
          row.status === 'pending' ? (
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                setSelectedApt(row);
                setConfirmOpen(true);
              }}
            >
              <HiXCircle className="w-3 h-3 mr-1" />
              Cancel
            </Button>
          ) : null
        }
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleCancel}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment? This action cannot be undone."
        confirmText="Cancel Appointment"
        loading={actionLoading}
      />
    </div>
  );
}
