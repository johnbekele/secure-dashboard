import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { HiUser, HiCalendar, HiClipboardList, HiBeaker } from 'react-icons/hi';

const tabs = [
  { key: 'info', label: 'Patient Info', icon: HiUser },
  { key: 'appointments', label: 'Appointments', icon: HiCalendar },
  { key: 'prescriptions', label: 'Prescriptions', icon: HiClipboardList },
  { key: 'labReports', label: 'Lab Reports', icon: HiBeaker },
];

export default function PatientDetail() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const [patientRes, aptRes, rxRes, labRes] = await Promise.all([
          api.get(`/doctor/patients/${id}`),
          api.get(`/doctor/patients/${id}/appointments`),
          api.get(`/doctor/patients/${id}/prescriptions`),
          api.get(`/doctor/patients/${id}/lab-reports`),
        ]);
        setPatient(patientRes.data.patient || patientRes.data);
        setAppointments(aptRes.data.appointments || aptRes.data.data || []);
        setPrescriptions(rxRes.data.prescriptions || rxRes.data.data || []);
        setLabReports(labRes.data.labReports || labRes.data.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load patient data');
      } finally {
        setLoading(false);
      }
    };
    fetchPatientData();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!patient) return <p className="text-gray-500 text-center py-8">Patient not found</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {patient.firstName} {patient.lastName}
        </h1>
        <p className="text-gray-500 text-sm mt-1">Patient Record</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1 -mb-px overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                ${activeTab === tab.key
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }
              `}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {activeTab === 'info' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Full Name:</span> <span className="font-medium ml-2">{patient.firstName} {patient.lastName}</span></div>
            <div><span className="text-gray-500">Email:</span> <span className="font-medium ml-2">{patient.email}</span></div>
            <div><span className="text-gray-500">Phone:</span> <span className="font-medium ml-2">{patient.phone || 'N/A'}</span></div>
            <div><span className="text-gray-500">Gender:</span> <span className="font-medium capitalize ml-2">{patient.gender || 'N/A'}</span></div>
            <div><span className="text-gray-500">Date of Birth:</span> <span className="font-medium ml-2">{formatDate(patient.dateOfBirth)}</span></div>
            <div><span className="text-gray-500">Blood Group:</span> <span className="font-medium ml-2">{patient.bloodGroup || 'N/A'}</span></div>
            <div className="sm:col-span-2"><span className="text-gray-500">Address:</span> <span className="font-medium ml-2">{patient.address || 'N/A'}</span></div>
            {patient.medicalHistory && (
              <div className="sm:col-span-2">
                <span className="text-gray-500">Medical History:</span>
                <p className="font-medium mt-1">{patient.medicalHistory}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="space-y-3">
            {appointments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No appointments found</p>
            ) : (
              appointments.map((apt) => (
                <div key={apt._id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{formatDate(apt.date)}</p>
                    <p className="text-xs text-gray-500">{apt.reason || 'General Consultation'}</p>
                    {apt.notes && <p className="text-xs text-gray-400 mt-1">Notes: {apt.notes}</p>}
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'prescriptions' && (
          <div className="space-y-4">
            {prescriptions.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No prescriptions found</p>
            ) : (
              prescriptions.map((rx) => (
                <div key={rx._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-gray-900">{rx.diagnosis}</p>
                      <p className="text-xs text-gray-500">{formatDate(rx.createdAt)}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {(rx.medications || []).map((med, idx) => (
                      <p key={idx} className="text-sm text-gray-600">
                        {med.name} - {med.dosage} ({med.frequency}) for {med.duration}
                      </p>
                    ))}
                  </div>
                  {rx.notes && <p className="text-xs text-gray-400 mt-2">Notes: {rx.notes}</p>}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'labReports' && (
          <div className="space-y-4">
            {labReports.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No lab reports found</p>
            ) : (
              labReports.map((report) => (
                <div key={report._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-gray-900">{report.testName}</p>
                      <p className="text-xs text-gray-500">{report.category} - {formatDate(report.createdAt)}</p>
                    </div>
                    <StatusBadge status={report.status || 'completed'} />
                  </div>
                  {(report.results || []).map((r, idx) => (
                    <div key={idx} className="flex gap-4 text-sm text-gray-600 py-1">
                      <span className="font-medium">{r.parameter}:</span>
                      <span>{r.value} {r.unit}</span>
                      <span className="text-gray-400">({r.referenceRange})</span>
                      {r.status && <StatusBadge status={r.status} />}
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
