import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { HiBeaker, HiChevronDown, HiChevronUp } from 'react-icons/hi';
import { formatDate } from '../../utils/formatters';

export default function MyLabReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data } = await api.get('/patient/lab-reports');
        setReports(data.labReports || data.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load lab reports');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Lab Reports</h1>
        <p className="text-gray-500 text-sm mt-1">View your lab test results</p>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <HiBeaker className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No lab reports found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(expandedId === report._id ? null : report._id)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <HiBeaker className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{report.testName}</h3>
                    <p className="text-xs text-gray-500">
                      {report.category && `${report.category} - `}
                      {formatDate(report.createdAt)}
                      {report.doctor && ` - Dr. ${report.doctor.firstName} ${report.doctor.lastName}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={report.status || 'completed'} />
                  {expandedId === report._id ? (
                    <HiChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <HiChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              {expandedId === report._id && (
                <div className="px-5 pb-4 border-t border-gray-100">
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-3 py-2 text-left text-gray-600">Parameter</th>
                          <th className="px-3 py-2 text-left text-gray-600">Value</th>
                          <th className="px-3 py-2 text-left text-gray-600">Unit</th>
                          <th className="px-3 py-2 text-left text-gray-600">Reference Range</th>
                          <th className="px-3 py-2 text-left text-gray-600">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(report.results || []).map((r, idx) => (
                          <tr key={idx}>
                            <td className="px-3 py-2 font-medium text-gray-900">{r.parameter}</td>
                            <td className="px-3 py-2">{r.value}</td>
                            <td className="px-3 py-2 text-gray-500">{r.unit || '-'}</td>
                            <td className="px-3 py-2 text-gray-500">{r.referenceRange || '-'}</td>
                            <td className="px-3 py-2">
                              <StatusBadge status={r.status || 'normal'} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {report.notes && (
                    <p className="mt-3 text-sm text-gray-500">
                      <span className="font-medium">Notes:</span> {report.notes}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
