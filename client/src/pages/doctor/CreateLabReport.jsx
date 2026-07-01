import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { HiPlus, HiTrash } from 'react-icons/hi';

const emptyResult = { parameter: '', value: '', unit: '', referenceRange: '', status: 'normal' };

export default function CreateLabReport() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    patient: '',
    testName: '',
    category: '',
    results: [{ ...emptyResult }],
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

  const handleResultChange = (index, field, value) => {
    setFormData((prev) => {
      const results = [...prev.results];
      results[index] = { ...results[index], [field]: value };
      return { ...prev, results };
    });
  };

  const addResult = () => {
    setFormData((prev) => ({
      ...prev,
      results: [...prev.results, { ...emptyResult }],
    }));
  };

  const removeResult = (index) => {
    setFormData((prev) => ({
      ...prev,
      results: prev.results.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient) {
      toast.error('Please select a patient');
      return;
    }
    if (!formData.testName.trim()) {
      toast.error('Please enter a test name');
      return;
    }
    setLoading(true);
    try {
      await api.post('/lab-reports', formData);
      toast.success('Lab report created successfully');
      setFormData({
        patient: '',
        testName: '',
        category: '',
        results: [{ ...emptyResult }],
        notes: '',
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lab report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Lab Report</h1>
        <p className="text-gray-500 text-sm mt-1">Create a new lab report for a patient</p>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Test Name"
              name="testName"
              value={formData.testName}
              onChange={handleChange}
              placeholder="e.g., Complete Blood Count"
              required
            />
            <Input
              label="Category"
              name="category"
              type="select"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select category</option>
              <option value="hematology">Hematology</option>
              <option value="biochemistry">Biochemistry</option>
              <option value="microbiology">Microbiology</option>
              <option value="pathology">Pathology</option>
              <option value="radiology">Radiology</option>
              <option value="other">Other</option>
            </Input>
          </div>

          {/* Results */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Test Results</label>
            {formData.results.map((result, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4 mb-3 bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Result {idx + 1}</span>
                  {formData.results.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeResult(idx)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <HiTrash className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={result.parameter}
                    onChange={(e) => handleResultChange(idx, 'parameter', e.target.value)}
                    placeholder="Parameter"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  />
                  <input
                    type="text"
                    value={result.value}
                    onChange={(e) => handleResultChange(idx, 'value', e.target.value)}
                    placeholder="Value"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  />
                  <input
                    type="text"
                    value={result.unit}
                    onChange={(e) => handleResultChange(idx, 'unit', e.target.value)}
                    placeholder="Unit (e.g., mg/dL)"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    value={result.referenceRange}
                    onChange={(e) => handleResultChange(idx, 'referenceRange', e.target.value)}
                    placeholder="Ref range (e.g., 70-100)"
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <select
                    value={result.status}
                    onChange={(e) => handleResultChange(idx, 'status', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="normal">Normal</option>
                    <option value="abnormal">Abnormal</option>
                  </select>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addResult}
              className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              <HiPlus className="w-4 h-4" />
              Add Result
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
                  testName: '',
                  category: '',
                  results: [{ ...emptyResult }],
                  notes: '',
                })
              }
            >
              Reset
            </Button>
            <Button type="submit" loading={loading}>
              Create Report
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
