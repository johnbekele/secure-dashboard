import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiArrowLeft, HiArrowRight, HiCheck } from 'react-icons/hi';
import { FaUserMd } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatters';

const steps = ['Department', 'Doctor', 'Date', 'Time Slot', 'Confirm'];

export default function BookAppointment() {
  const [currentStep, setCurrentStep] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [formData, setFormData] = useState({
    department: null,
    doctor: null,
    date: '',
    timeSlot: '',
    reason: '',
  });

  // Fetch departments on mount
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const { data } = await api.get('/departments');
        setDepartments(data.departments || data.data || data || []);
      } catch (err) {
        toast.error('Failed to load departments');
      }
    };
    fetchDepartments();
  }, []);

  // Fetch doctors when department changes
  useEffect(() => {
    if (!formData.department) return;
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/doctors?department=${formData.department._id || formData.department}`);
        setDoctors(data.doctors || data.data || []);
      } catch {
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [formData.department]);

  // Fetch time slots when doctor and date change
  useEffect(() => {
    if (!formData.doctor || !formData.date) return;
    const fetchSlots = async () => {
      setLoading(true);
      try {
        const doctorId = formData.doctor._id || formData.doctor;
        const { data } = await api.get(`/appointments/slots?doctor=${doctorId}&date=${formData.date}`);
        setSlots(data.slots || data.data || []);
      } catch {
        setSlots([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSlots();
  }, [formData.doctor, formData.date]);

  const handleNext = () => {
    if (currentStep === 0 && !formData.department) {
      toast.error('Please select a department');
      return;
    }
    if (currentStep === 1 && !formData.doctor) {
      toast.error('Please select a doctor');
      return;
    }
    if (currentStep === 2 && !formData.date) {
      toast.error('Please select a date');
      return;
    }
    if (currentStep === 3 && !formData.timeSlot) {
      toast.error('Please select a time slot');
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleBook = async () => {
    setBooking(true);
    try {
      await api.post('/appointments', {
        doctor: formData.doctor._id || formData.doctor,
        date: formData.date,
        timeSlot: formData.timeSlot,
        reason: formData.reason,
      });
      toast.success('Appointment booked successfully!');
      setFormData({ department: null, doctor: null, date: '', timeSlot: '', reason: '' });
      setCurrentStep(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Book an Appointment</h1>
        <p className="text-gray-500 text-sm mt-1">Schedule a new appointment</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-between max-w-2xl mx-auto mb-6">
        {steps.map((step, idx) => (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${idx <= currentStep
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                  }
                `}
              >
                {idx < currentStep ? <HiCheck className="w-4 h-4" /> : idx + 1}
              </div>
              <span className="text-xs text-gray-500 mt-1 hidden sm:block">{step}</span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`w-12 sm:w-20 h-0.5 mx-1 ${
                  idx < currentStep ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto">
        {/* Step 1: Department */}
        {currentStep === 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Department</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {departments.map((dept) => (
                <button
                  key={dept._id}
                  onClick={() => setFormData((prev) => ({ ...prev, department: dept, doctor: null }))}
                  className={`
                    p-4 rounded-lg border-2 text-left transition-all
                    ${formData.department?._id === dept._id
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                    }
                  `}
                >
                  <p className="font-medium text-gray-900">{dept.name}</p>
                  {dept.description && (
                    <p className="text-xs text-gray-500 mt-1">{dept.description}</p>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Doctor */}
        {currentStep === 1 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Doctor</h3>
            {loading ? (
              <LoadingSpinner />
            ) : doctors.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No doctors available in this department</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {doctors.map((doc) => (
                  <button
                    key={doc._id}
                    onClick={() => setFormData((prev) => ({ ...prev, doctor: doc }))}
                    className={`
                      p-4 rounded-lg border-2 text-left transition-all
                      ${formData.doctor?._id === doc._id
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                        <FaUserMd className="w-5 h-5 text-teal-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          Dr. {doc.firstName} {doc.lastName}
                        </p>
                        <p className="text-xs text-gray-500">{doc.specialization || 'General'}</p>
                        {doc.consultationFee && (
                          <p className="text-xs text-teal-600 font-medium mt-1">
                            Fee: {formatCurrency(doc.consultationFee)}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Date */}
        {currentStep === 2 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Date</h3>
            <input
              type="date"
              value={formData.date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value, timeSlot: '' }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        )}

        {/* Step 4: Time Slot */}
        {currentStep === 3 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Time Slot</h3>
            {loading ? (
              <LoadingSpinner />
            ) : slots.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No available slots for this date</p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setFormData((prev) => ({ ...prev, timeSlot: slot }))}
                    className={`
                      py-2 px-3 rounded-lg border text-sm font-medium transition-all
                      ${formData.timeSlot === slot
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-gray-200 text-gray-700 hover:border-primary-300'
                      }
                    `}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason for Visit (optional)
              </label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData((prev) => ({ ...prev, reason: e.target.value }))}
                placeholder="Describe your symptoms or reason for visit..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        )}

        {/* Step 5: Confirm */}
        {currentStep === 4 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Appointment</h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Department</span>
                <span className="font-medium">{formData.department?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Doctor</span>
                <span className="font-medium">
                  Dr. {formData.doctor?.firstName} {formData.doctor?.lastName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date</span>
                <span className="font-medium">{formData.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Time</span>
                <span className="font-medium">{formData.timeSlot}</span>
              </div>
              {formData.doctor?.consultationFee && (
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-500">Consultation Fee</span>
                  <span className="font-medium text-teal-600">
                    {formatCurrency(formData.doctor.consultationFee)}
                  </span>
                </div>
              )}
              {formData.reason && (
                <div className="pt-2 border-t border-gray-200">
                  <span className="text-gray-500">Reason:</span>
                  <p className="font-medium mt-1">{formData.reason}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            <HiArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button onClick={handleNext}>
              Next
              <HiArrowRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleBook} loading={booking}>
              <HiCheck className="w-4 h-4 mr-1" />
              Book Appointment
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
