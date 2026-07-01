import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { HiPlus, HiTrash } from 'react-icons/hi';

const emptyMedication = { name: '', dosage: '', frequency: '', duration: '' };

export default function WritePrescription() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    patient: '',
    diagnosis: '',
    medications: [{ ...emptyMedication }],
    notes: '',
  });

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const { data } = await api.get('/doctor/patients?limit=200');
        setPatients(data.patients || data.data || []);
      } catch {
        // silently fail
      }
    };
    fetchPatients();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleMedChange = (index, field, value) => {
    setFormData((prev) => {
      const meds = [...prev.medications];
      meds[index] = { ...meds[index], [field]: value };
      return { ...prev, medications: meds };
    });
  };

  const addMedication = () => {
    setFormData((prev) => ({
      ...prev,
      medications: [...prev.medications, { ...emptyMedication }],
    }));
  };

  const removeMedication = (index) => {
    setFormData((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient) {
      toast.error('Please select a patient');
      return;
    }
    if (!formData.diagnosis.trim()) {
      toast.error('Please enter a diagnosis');
      return;
    }
    if (formData.medications.some((m) => !m.name.trim())) {
      toast.error('Please fill in all medication names');
      return;
    }
    setLoading(true);
    try {
      await api.post('/prescriptions', formData);
      toast.success('Prescription created successfully');
      setFormData({
        patient: '',
        diagnosis: '',
        medications: [{ ...emptyMedication }],
        notes: '',
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Write Prescription</h1>
        <p className="text-gray-500 text-sm mt-1">Create a new prescription for a patient</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-3xl">
        <form onSubmit={handleSubmit}>
          <Input
            label="Patient"
            name="patient"
            type="select"
            value={formData.patient}
            onChange={handleChange}
            required
          >
            <option value="">Select a patient</option>
            {patients.map((p) => (
              <option key={p._id} value={p._id}>
                {p.firstName} {p.lastName} ({p.email})
              </option>
            ))}
          </Input>

          <Input
            label="Diagnosis"
            name="diagnosis"
            value={formData.diagnosis}
            onChange={handleChange}
            placeholder="Enter diagnosis"
            required
          />

          {/* Medications */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Medications</label>
            {formData.medications.map((med, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4 mb-3 bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Medication {idx + 1}</span>
                  {formData.medications.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedication(idx)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <HiTrash className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={med.name}
                    onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                    placeholder="Medication name"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  />
                  <input
                    type="text"
                    value={med.dosage}
                    onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                    placeholder="Dosage (e.g., 500mg)"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    value={med.frequency}
                    onChange={(e) => handleMedChange(idx, 'frequency', e.target.value)}
                    placeholder="Frequency (e.g., 2x daily)"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    value={med.duration}
                    onChange={(e) => handleMedChange(idx, 'duration', e.target.value)}
                    placeholder="Duration (e.g., 7 days)"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addMedication}
              className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              <HiPlus className="w-4 h-4" />
              Add Medication
            </button>
          </div>

          <Input
            label="Additional Notes"
            name="notes"
            type="textarea"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Any additional notes..."
          />

          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() =>
                setFormData({
                  patient: '',
                  diagnosis: '',
                  medications: [{ ...emptyMedication }],
                  notes: '',
                })
              }
            >
              Reset
            </Button>
            <Button type="submit" loading={loading}>
              Create Prescription
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
