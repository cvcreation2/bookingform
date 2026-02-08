import React, { useState, useEffect } from 'react';
import { INITIAL_DATA, FormData } from './types';
import { StepWizard } from './components/StepWizard';
import { Input, Select, FileUpload, Checkbox } from './components/InputFields';
import { SignaturePad } from './components/SignaturePad';
import { AddressAutocomplete } from './components/AddressAutocomplete';
import { submitApplication } from './services/submissionService';
import { Car, ChevronRight, ChevronLeft, ShieldCheck, AlertCircle, CheckCircle, Loader2, AlertTriangle } from 'lucide-react';

const STEPS = [
  "Personal Info",
  "License",
  "Rental",
  "Insurance",
  "Payment",
  "History",
  "Rules",
  "Sign"
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [depositAmount, setDepositAmount] = useState(0);
  const [age, setAge] = useState(0);

  // Calculate deposit and age whenever DOB changes
  useEffect(() => {
    if (formData.dob) {
      // Create date object treating the input as local time (append time to avoid UTC shift)
      const birthDate = new Date(formData.dob + 'T00:00:00');
      const today = new Date();
      
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      
      // Adjust if birthday hasn't occurred yet this year
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }
      
      setAge(calculatedAge);
      
      // Deposit Logic: 21-24 = $150, 25+ = $100
      if (calculatedAge >= 21 && calculatedAge <= 24) {
          setDepositAmount(150);
      } else if (calculatedAge >= 25) {
          setDepositAmount(100);
      } else {
          setDepositAmount(0); // Under 21
      }
    }
  }, [formData.dob]);

  const updateField = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when field is modified
    if (errors[field]) {
        setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateStep = (step: number): boolean => {
      const newErrors: Partial<Record<keyof FormData, string>> = {};
      let isValid = true;

      // Helper to require text fields
      const require = (field: keyof FormData, message = "This field is required") => {
          if (!formData[field]) {
              newErrors[field] = message;
              isValid = false;
          }
      };

      if (step === 0) {
          require('fullName');
          require('dob');
          
          if (formData.dob) {
              // Basic age validation on step 1
              if (age < 18) {
                  newErrors.dob = "You must be at least 18 years old to apply.";
                  isValid = false;
              }
          }

          require('phone');
          require('email');
          if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
              newErrors.email = "Please enter a valid email address";
              isValid = false;
          }
          require('address');
          require('city');
          require('state');
          require('zip');
          require('emergencyName');
          require('emergencyPhone');
          require('proofOfAddress', "Proof of address is required");
          require('proofOfIncome', "Proof of income is required");
      }

      if (step === 1) {
          require('licenseNumber');
          require('licenseState');
          require('licenseExpiration');
          require('licenseFront', "Front image required");
          require('licenseBack', "Back image required");
          require('selfie', "Selfie required");
      }

      if (step === 2) {
          require('carRequested');
          require('startDate');
          require('endDate');
          require('usageType');
          
          if (formData.startDate && formData.endDate) {
              const start = new Date(formData.startDate);
              const end = new Date(formData.endDate);
              const diffTime = Math.abs(end.getTime() - start.getTime());
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

              if (end < start) {
                  newErrors.endDate = "End date cannot be before start date";
                  isValid = false;
              } else if (diffDays < 7) {
                  newErrors.endDate = "Minimum rental period is 7 days (1 week)";
                  isValid = false;
              }
          }
      }

      if (step === 3) {
          require('hasInsurance');
          if (formData.hasInsurance === 'yes') {
              require('insuranceCompany');
              require('policyNumber');
          }
          if (!formData.insuranceAgreement) {
              newErrors.insuranceAgreement = "required"; // Marked for logic, displayed via alert or UI
              isValid = false;
          }
      }

      if (step === 4) {
          require('paymentMethod');
          if (!formData.depositAgreement) {
              newErrors.depositAgreement = "required";
              isValid = false;
          }
          if (age < 21) {
             alert("We apologize, but renters must be at least 21 years of age.");
             isValid = false;
          }
      }

      if (step === 5) {
          require('historyAccidents');
          require('historyDUI');
          require('historySuspension');
          if (!formData.screeningConsent) {
              newErrors.screeningConsent = "required";
              isValid = false;
          }
      }

      if (step === 6) {
          const rules: (keyof FormData)[] = ['ruleSmoking', 'ruleRacing', 'ruleCrossing', 'ruleSubRent', 'ruleMileage', 'ruleFuel', 'ruleReport'];
          const unchecked = rules.some(r => !formData[r]);
          if (unchecked) {
             // For checkbox groups, we might just block progress and show a toast
             isValid = false;
             alert("Please accept all vehicle rules to proceed.");
          }
      }

      if (step === 7) {
          require('signatureName');
          if (!formData.signatureImage) {
            newErrors.signatureImage = "Please sign in the box above";
            isValid = false;
          }
          if (!formData.finalConsent) {
              newErrors.finalConsent = "required";
              isValid = false;
          }
      }

      setErrors(newErrors);
      return isValid;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
        if (currentStep < STEPS.length - 1) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setCurrentStep(c => c + 1);
        }
    } else {
        // Find the first error and shake or just let the field errors show
        const firstErrorKey = Object.keys(errors)[0];
        if (firstErrorKey) {
             // Optional: focus element logic
        }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(c => c - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    setIsSubmitting(true);
    try {
        await submitApplication(formData);
        setSubmitted(true);
    } catch (error) {
        alert("Submission failed. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center animate-fadeIn">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Application Submitted!</h2>
                <p className="text-gray-600 mb-6">
                    Thank you, {formData.fullName}. Your secure application has been received. Our team is verifying your documents and will contact you at {formData.phone} shortly.
                </p>
                <button 
                    onClick={() => window.location.reload()}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors w-full md:w-auto"
                >
                    Return Home
                </button>
            </div>
        </div>
    );
  }

  // Calculate minimum end date (start date + 7 days)
  const minEndDate = formData.startDate ? (() => {
      const d = new Date(formData.startDate);
      d.setDate(d.getDate() + 7);
      return d.toISOString().split('T')[0];
  })() : undefined;

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans">
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 md:p-6 shadow-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <div className="bg-blue-600 p-2 rounded-lg">
                    <Car className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-lg md:text-xl font-bold tracking-tight">DJ AUTO RENTAL</h1>
                    <p className="text-[10px] md:text-xs text-slate-400">Secure & Professional Car Rental</p>
                </div>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto mt-4 md:mt-8 px-4">
        <StepWizard 
            steps={STEPS} 
            currentStep={currentStep} 
            onStepClick={(step) => {
                // Allow navigating back anytime, but forward only if validation passes
                if (step < currentStep) setCurrentStep(step);
            }} 
        />

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 md:p-8">
            <div className="mb-6 pb-4 border-b border-slate-100 flex justify-between items-end">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-800">{STEPS[currentStep]}</h2>
                    <p className="text-slate-500 text-xs md:text-sm">Please fill out the details accurately.</p>
                </div>
                <div className="text-[10px] md:text-xs text-gray-400 flex items-center gap-1">
                    <ShieldCheck size={14} />
                    Secure Form
                </div>
            </div>

            {/* Step 1: Personal Info */}
            {currentStep === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <Input label="Full Legal Name" placeholder="As appears on license" value={formData.fullName} onChange={e => updateField('fullName', e.target.value)} error={errors.fullName} />
                    <Input label="Date of Birth" type="date" value={formData.dob} onChange={e => updateField('dob', e.target.value)} error={errors.dob} />
                    <Input label="Phone Number" type="tel" placeholder="(555) 000-0000" value={formData.phone} onChange={e => updateField('phone', e.target.value)} error={errors.phone} />
                    <Input label="Email Address" type="email" placeholder="you@example.com" value={formData.email} onChange={e => updateField('email', e.target.value)} error={errors.email} />
                    
                    <div className="md:col-span-2 space-y-4">
                        <AddressAutocomplete 
                            label="Street Address (Auto-Fill)"
                            placeholder="Start typing your address..."
                            value={formData.address}
                            onChange={(val) => updateField('address', val)}
                            onSelect={(data) => {
                                updateField('address', data.address);
                                updateField('city', data.city);
                                updateField('state', data.state);
                                updateField('zip', data.zip);
                            }}
                            error={errors.address}
                        />

                        <div className="grid grid-cols-3 gap-2 md:gap-4">
                            <Input label="City" value={formData.city} onChange={e => updateField('city', e.target.value)} error={errors.city} />
                            <Input label="State" value={formData.state} onChange={e => updateField('state', e.target.value)} error={errors.state} />
                            <Input label="ZIP Code" value={formData.zip} onChange={e => updateField('zip', e.target.value)} error={errors.zip} />
                        </div>
                    </div>

                    <div className="md:col-span-2 border-t pt-4 mt-2">
                        <h3 className="font-semibold text-gray-900 mb-4">Emergency Contact</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                            <Input label="Contact Name" value={formData.emergencyName} onChange={e => updateField('emergencyName', e.target.value)} error={errors.emergencyName} />
                            <Input label="Contact Phone" value={formData.emergencyPhone} onChange={e => updateField('emergencyPhone', e.target.value)} error={errors.emergencyPhone} />
                        </div>
                    </div>

                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                        <FileUpload 
                            label="Proof of Address" 
                            description="Utility bill, bank statement, or official government mail from the last 30 days."
                            currentFile={formData.proofOfAddress} 
                            onChange={f => updateField('proofOfAddress', f)} 
                            error={errors.proofOfAddress} 
                        />
                        <FileUpload 
                            label="Proof of Income & Earnings" 
                            description="Upload screenshots from Uber, Lyft (e.g., 1000+ trips milestone), DoorDash, or Amazon Flex showing consistent weekly earnings to ensure rental coverage."
                            currentFile={formData.proofOfIncome} 
                            onChange={f => updateField('proofOfIncome', f)} 
                            error={errors.proofOfIncome} 
                            tooltip="We need to see consistent earnings to ensure you can meet the weekly rental payments without a credit check."
                        />
                    </div>
                </div>
            )}

            {/* Step 2: License */}
            {currentStep === 1 && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Input label="License Number" value={formData.licenseNumber} onChange={e => updateField('licenseNumber', e.target.value)} error={errors.licenseNumber} />
                        <Input label="State of Issue" value={formData.licenseState} onChange={e => updateField('licenseState', e.target.value)} error={errors.licenseState} />
                        <Input label="Expiration Date" type="date" value={formData.licenseExpiration} onChange={e => updateField('licenseExpiration', e.target.value)} error={errors.licenseExpiration} />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FileUpload label="License Front" currentFile={formData.licenseFront} onChange={f => updateField('licenseFront', f)} error={errors.licenseFront} />
                        <FileUpload label="License Back" currentFile={formData.licenseBack} onChange={f => updateField('licenseBack', f)} error={errors.licenseBack} />
                        <FileUpload label="Selfie holding License" currentFile={formData.selfie} onChange={f => updateField('selfie', f)} error={errors.selfie} />
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                        <p className="text-sm text-blue-800">
                            Please ensure all photos are clear and legible. Your face must be clearly visible in the selfie for identity verification.
                        </p>
                    </div>
                </div>
            )}

            {/* Step 3: Rental Details */}
            {currentStep === 2 && (
                <div className="space-y-6">
                    <Select 
                        label="Vehicle Requested"
                        value={formData.carRequested}
                        onChange={e => updateField('carRequested', e.target.value)}
                        error={errors.carRequested}
                        options={[
                            { value: 'Ford Fusion 2014 (Black)', label: 'Ford Fusion 2014 (Black)' },
                            { value: 'Kia Sportage 2017', label: 'Kia Sportage 2017' }
                        ]}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input 
                            label="Rental Start Date" 
                            type="date" 
                            min={new Date().toISOString().split('T')[0]}
                            value={formData.startDate} 
                            onChange={e => updateField('startDate', e.target.value)} 
                            error={errors.startDate} 
                        />
                        <Input 
                            label="Rental End Date" 
                            type="date" 
                            min={minEndDate}
                            value={formData.endDate} 
                            onChange={e => updateField('endDate', e.target.value)} 
                            error={errors.endDate} 
                        />
                    </div>
                    
                    {formData.startDate && !formData.endDate && (
                        <p className="text-xs text-blue-600 flex items-center">
                            <AlertCircle size={12} className="mr-1" />
                            Minimum rental period is 7 days.
                        </p>
                    )}

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Pickup & Return Location</label>
                        <div className="flex items-center text-slate-700">
                            <div className="w-1 bg-blue-600 h-10 mr-4 rounded-full"></div>
                            <p className="font-medium text-sm md:text-base">5072 Timberhill Drive, San Antonio, Texas 78238</p>
                        </div>
                    </div>

                    <Select 
                        label="Estimated Daily Use"
                        value={formData.usageType}
                        onChange={e => updateField('usageType', e.target.value)}
                        error={errors.usageType}
                        options={[
                            { value: 'personal', label: 'Personal Commute / Errand' },
                            { value: 'work', label: 'Work Travel' },
                            { value: 'rideshare', label: 'Rideshare (Uber/Lyft)' },
                            { value: 'delivery', label: 'Delivery Service' },
                        ]}
                    />
                </div>
            )}

            {/* Step 4: Insurance */}
            {currentStep === 3 && (
                <div className="space-y-6">
                    <div className="mb-4">
                        <span className="block text-sm font-medium text-gray-700 mb-2">Do you have valid auto insurance?</span>
                        <div className="flex space-x-4">
                            <label className={`flex-1 border rounded-lg p-4 cursor-pointer transition-all ${formData.hasInsurance === 'yes' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'hover:border-gray-400'} ${errors.hasInsurance ? 'border-red-500' : ''}`}>
                                <input type="radio" name="insurance" className="hidden" checked={formData.hasInsurance === 'yes'} onChange={() => updateField('hasInsurance', 'yes')} />
                                <div className="text-center font-semibold text-slate-800">Yes</div>
                            </label>
                            <label className={`flex-1 border rounded-lg p-4 cursor-pointer transition-all ${formData.hasInsurance === 'no' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'hover:border-gray-400'} ${errors.hasInsurance ? 'border-red-500' : ''}`}>
                                <input type="radio" name="insurance" className="hidden" checked={formData.hasInsurance === 'no'} onChange={() => updateField('hasInsurance', 'no')} />
                                <div className="text-center font-semibold text-slate-800">No</div>
                            </label>
                        </div>
                         {errors.hasInsurance && <p className="mt-1 text-xs text-red-500 font-medium">{errors.hasInsurance}</p>}
                    </div>

                    {formData.hasInsurance === 'yes' ? (
                        <div className="bg-white border rounded-lg p-6 space-y-4 animate-fadeIn">
                            <Input label="Insurance Company" value={formData.insuranceCompany} onChange={e => updateField('insuranceCompany', e.target.value)} error={errors.insuranceCompany} />
                            <Input label="Policy Number" value={formData.policyNumber} onChange={e => updateField('policyNumber', e.target.value)} error={errors.policyNumber} />
                        </div>
                    ) : formData.hasInsurance === 'no' ? (
                        <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-lg flex items-start gap-3">
                            <ShieldCheck className="w-6 h-6 text-indigo-600 shrink-0" />
                            <div>
                                <p className="font-semibold text-indigo-900">DJ Auto Rental Coverage</p>
                                <p className="text-sm text-indigo-700 mt-1">Since you don't have personal insurance, you will be enrolled in our renter's protection plan. Additional daily fees may apply.</p>
                            </div>
                        </div>
                    ) : null}

                    <div className="border-t pt-4">
                         <Checkbox 
                            checked={formData.insuranceAgreement}
                            onChange={e => updateField('insuranceAgreement', e.target.checked)}
                            error={!!errors.insuranceAgreement}
                            tooltip="You are responsible for any damage to the vehicle up to the deductible amount ($1,000) or full cost if due to negligence."
                            label={
                                <span className="text-xs text-gray-600">
                                    I agree that I am responsible for all tickets, tolls, damages, and negligence during the rental period. 
                                    I acknowledge deductible responsibility and agree there are no unauthorized drivers or illegal use of the vehicle.
                                </span>
                            }
                        />
                    </div>
                </div>
            )}

            {/* Step 5: Payment */}
            {currentStep === 4 && (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Deposit</h3>
                        <div className="bg-slate-900 text-white p-6 rounded-xl flex justify-between items-center shadow-lg transition-all">
                            <div>
                                <p className="text-slate-400 text-sm mb-1">Required Security Deposit</p>
                                <p className="text-xs text-slate-500 mb-1">Automatically calculated based on date of birth</p>
                                <div className="text-[10px] text-slate-500 flex flex-col gap-1 mt-1">
                                    <span className={`transition-colors ${age >= 21 && age <= 24 ? "text-blue-400 font-bold" : "opacity-60"}`}>
                                        • Ages 21-24: $150
                                    </span>
                                    <span className={`transition-colors ${age >= 25 ? "text-green-400 font-bold" : "opacity-60"}`}>
                                        • Ages 25+: $100
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className={`text-3xl font-bold ${age < 21 ? 'text-red-400' : 'text-white'}`}>
                                    ${depositAmount}
                                </div>
                                {age < 21 && <div className="text-[10px] text-red-400 font-medium mt-1 bg-red-900/30 px-2 py-1 rounded">Minimum age 21</div>}
                            </div>
                        </div>
                    </div>

                    <Select 
                        label="Payment Method"
                        value={formData.paymentMethod}
                        onChange={e => updateField('paymentMethod', e.target.value)}
                        error={errors.paymentMethod}
                        options={[
                            { value: 'cash', label: 'Cash' },
                            { value: 'zelle', label: 'Zelle' },
                            { value: 'debit', label: 'Debit Card' },
                        ]}
                    />

                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                        <h4 className="font-semibold text-yellow-800 text-sm mb-2">Deposit Policy</h4>
                        <ul className="list-disc list-inside text-xs text-yellow-700 space-y-1">
                            <li>Deposit is fully refundable after vehicle inspection.</li>
                            <li>Late return fees will be deducted from deposit.</li>
                            <li>Excessive dirt or trash will result in a cleaning fee.</li>
                            <li><strong>Strict No Smoking Policy</strong> (Fee applies).</li>
                        </ul>
                    </div>

                    <Checkbox 
                        checked={formData.depositAgreement}
                        onChange={e => updateField('depositAgreement', e.target.checked)}
                        error={!!errors.depositAgreement}
                        label="I understand and agree to the payment and deposit terms."
                    />
                </div>
            )}

            {/* Step 6: Screening */}
            {currentStep === 5 && (
                <div className="space-y-6">
                    <h3 className="font-medium text-gray-900">Driving History (Last 3 Years)</h3>
                    
                    {[
                        { key: 'historyAccidents', label: 'Any accidents?' },
                        { key: 'historyDUI', label: 'Any DUI or reckless driving citations?' },
                        { key: 'historySuspension', label: 'Any license suspensions?' }
                    ].map((item) => (
                        <div key={item.key} className="flex items-center justify-between border-b py-3">
                            <span className="text-sm text-gray-700">{item.label}</span>
                            <div className="flex space-x-4">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input 
                                        type="radio" 
                                        checked={formData[item.key as keyof FormData] === 'yes'}
                                        onChange={() => updateField(item.key as keyof FormData, 'yes')}
                                        className="text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm">Yes</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input 
                                        type="radio" 
                                        checked={formData[item.key as keyof FormData] === 'no'}
                                        onChange={() => updateField(item.key as keyof FormData, 'no')}
                                        className="text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm">No</span>
                                </label>
                            </div>
                        </div>
                    ))}
                    {(errors.historyAccidents || errors.historyDUI || errors.historySuspension) && 
                        <p className="text-xs text-red-500">Please answer all history questions.</p>
                    }

                    <div className="pt-4">
                        <Checkbox 
                            checked={formData.screeningConsent}
                            onChange={e => updateField('screeningConsent', e.target.checked)}
                            error={!!errors.screeningConsent}
                            label="I consent to DJ AUTO RENTAL verifying my license validity and understand rental may be denied based on risk assessment."
                        />
                    </div>
                </div>
            )}

            {/* Step 7: Rules */}
            {currentStep === 6 && (
                <div className="space-y-4">
                    <div className="bg-red-50 border border-red-100 p-4 rounded-lg mb-4">
                        <h3 className="text-red-800 font-bold flex items-center gap-2">
                            <AlertCircle size={20} />
                            Strict Vehicle Rules
                        </h3>
                        <p className="text-xs text-red-700 mt-1">Failure to adhere to these rules will result in fees or lease termination.</p>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                        <Checkbox checked={formData.ruleSmoking} onChange={e => updateField('ruleSmoking', e.target.checked)} label="NO Smoking or Drugs in vehicle (Significant fee applies)" />
                        <Checkbox checked={formData.ruleRacing} onChange={e => updateField('ruleRacing', e.target.checked)} label="NO Racing or Reckless Driving" />
                        <Checkbox checked={formData.ruleCrossing} onChange={e => updateField('ruleCrossing', e.target.checked)} label="NO Crossing state lines without prior written permission" />
                        <Checkbox checked={formData.ruleSubRent} onChange={e => updateField('ruleSubRent', e.target.checked)} label="NO Sub-renting to other drivers" />
                        <Checkbox checked={formData.ruleMileage} onChange={e => updateField('ruleMileage', e.target.checked)} label="I agree to the daily mileage limit (if applicable)" />
                        <Checkbox checked={formData.ruleFuel} onChange={e => updateField('ruleFuel', e.target.checked)} label="Vehicle must be returned with the same fuel level" />
                        <Checkbox checked={formData.ruleReport} onChange={e => updateField('ruleReport', e.target.checked)} label="I will report any mechanical issues or accidents immediately" />
                    </div>
                </div>
            )}

            {/* Step 8: Signature */}
            {currentStep === 7 && (
                <div className="space-y-8">
                    <div className="bg-slate-50 p-6 rounded-lg border text-sm text-slate-600 leading-relaxed">
                        <p className="mb-2 font-bold text-slate-800">Legal Agreement</p>
                        <p>
                            By signing below, I certify that all information provided in this application is true and accurate. 
                            I authorize DJ AUTO RENTAL to verify my information. I understand that any false statements may result 
                            in the denial of rental or immediate termination of the rental agreement. I accept full financial 
                            responsibility for the vehicle during the rental period designated in this agreement.
                        </p>
                    </div>

                    <SignaturePad 
                        onChange={dataUrl => updateField('signatureImage', dataUrl)}
                        error={errors.signatureImage}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input 
                            label="Printed Name" 
                            value={formData.signatureName} 
                            onChange={e => updateField('signatureName', e.target.value)} 
                            error={errors.signatureName}
                        />
                        <Input 
                            label="Date" 
                            type="date"
                            value={formData.signatureDate} 
                            readOnly
                            className="bg-gray-50"
                        />
                    </div>

                    <Checkbox 
                        checked={formData.finalConsent}
                        onChange={e => updateField('finalConsent', e.target.checked)}
                        error={!!errors.finalConsent}
                        label={<span className="font-semibold">I confirm all information is true and I accept full responsibility.</span>}
                    />
                </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-8 flex justify-between pt-6 border-t border-slate-100">
                <button
                    onClick={handleBack}
                    disabled={currentStep === 0 || isSubmitting}
                    className={`flex items-center px-6 py-2 rounded-lg font-medium transition-colors ${currentStep === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <ChevronLeft size={20} className="mr-1" />
                    Back
                </button>
                
                {currentStep === STEPS.length - 1 ? (
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className={`flex items-center px-8 py-2 rounded-lg font-medium text-white transition-all shadow-lg shadow-blue-200 ${isSubmitting ? 'bg-blue-400 cursor-wait' : 'bg-green-600 hover:bg-green-700 hover:scale-105'}`}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="animate-spin mr-2" size={20} />
                                Securely Submitting...
                            </>
                        ) : (
                            <>
                                Submit Application
                                <CheckCircle size={20} className="ml-2" />
                            </>
                        )}
                    </button>
                ) : (
                    <button
                        onClick={handleNext}
                        className="flex items-center px-8 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 hover:scale-105"
                    >
                        Next
                        <ChevronRight size={20} className="ml-1" />
                    </button>
                )}
            </div>
        </div>
        
        <div className="text-center mt-8 text-slate-400 text-xs">
            &copy; {new Date().getFullYear()} DJ AUTO RENTAL. All rights reserved.
        </div>
      </main>
    </div>
  );
}