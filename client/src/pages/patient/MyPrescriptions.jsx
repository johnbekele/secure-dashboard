import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiClipboardList } from 'react-icons/hi';
import { formatDate } from '../../utils/formatters';

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const { data } = await api.get('/patient/prescriptions');
        setPrescriptions(data.prescriptions || data.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load prescriptions');
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Prescriptions</h1>
        <p className="text-gray-500 text-sm mt-1">View your prescriptions</p>
      </div>

      {prescriptions.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <HiClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No prescriptions found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prescriptions.map((rx) => (
            <div key={rx._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{rx.diagnosis}</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Dr. {rx.doctor?.firstName} {rx.doctor?.lastName}
                  </p>
                </div>
                <span className="text-xs text-gray-400">{formatDate(rx.createdAt)}</span>
              </div>

              <div className="border-t border-gray-100 pt-3">
                <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Medications</p>
                <div className="space-y-2">
                  {(rx.medications || []).map((med, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm font-medium text-gray-900">{med.name}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {med.dosage && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                            {med.dosage}
                          </span>
                        )}
                        {med.frequency && (
                          <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded">
                            {med.frequency}
                          </span>
                        )}
                        {med.duration && (
                          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                            {med.duration}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {rx.notes && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    <span className="font-medium">Notes:</span> {rx.notes}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
