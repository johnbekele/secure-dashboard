import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiCheck, HiEye, HiClipboardCheck } from 'react-icons/hi';
import { formatDate, formatTime } from '../../utils/formatters';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [dateFilter, setDateFilter] = useState('');
  const [completeModal, setCompleteModal] = useState(false);
  const [selectedApt, setSelectedApt] = useState(null);
  const [notes, setNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const navigate = useNavigate();

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 10);
      if (dateFilter) params.append('date', dateFilter);
      const { data } = await api.get(`/doctor/appointments?${params}`);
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
  }, [page, dateFilter]);

  const handleConfirm = async (apt) => {
    try {
      await api.put(`/doctor/appointments/${apt._id}/confirm`);
      toast.success('Appointment confirmed');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm');
    }
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    if (!selectedApt) return;
    setActionLoading(true);
    try {
      await api.put(`/doctor/appointments/${selectedApt._id}/complete`, { notes });
      toast.success('Appointment completed');
      setCompleteModal(false);
      setNotes('');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'patient',
      label: 'Patient',
      render: (val) => val ? `${val.firstName} ${val.lastName}` : 'N/A',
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
        <p className="text-gray-500 text-sm mt-1">Manage your appointments</p>
      </div>

      {/* Date Filter */}
      <div className="flex gap-3">
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        {dateFilter && (
          <Button size="sm" variant="outline" onClick={() => setDateFilter('')}>
            Clear
          </Button>
        )}
      </div>

      <Table
        columns={columns}
        data={appointments}
        actions={(row) => (
          <>
            <button
              onClick={() => navigate(`/doctor/patients/${row.patient?._id}`)}
              className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              title="View Patient"
            >
              <HiEye className="w-4 h-4" />
            </button>
            {row.status === 'pending' && (
              <Button size="sm" variant="secondary" onClick={() => handleConfirm(row)}>
                <HiCheck className="w-3 h-3 mr-1" />
                Confirm
              </Button>
            )}
            {(row.status === 'confirmed' || row.status === 'pending') && (
              <Button
                size="sm"
                onClick={() => {
                  setSelectedApt(row);
                  setCompleteModal(true);
                }}
              >
                <HiClipboardCheck className="w-3 h-3 mr-1" />
                Complete
              </Button>
            )}
          </>
        )}
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Complete Modal */}
      <Modal isOpen={completeModal} onClose={() => setCompleteModal(false)} title="Complete Appointment">
        <form onSubmit={handleComplete}>
          <p className="text-sm text-gray-600 mb-4">
            Completing appointment for{' '}
            <strong>
              {selectedApt?.patient?.firstName} {selectedApt?.patient?.lastName}
            </strong>
          </p>
          <Input
            label="Consultation Notes"
            name="notes"
            type="textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter consultation notes..."
          />
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setCompleteModal(false)}>Cancel</Button>
            <Button type="submit" loading={actionLoading}>Complete</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
