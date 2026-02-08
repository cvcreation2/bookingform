export interface FormData {
  // 1. Personal Info
  fullName: string;
  dob: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  emergencyName: string;
  emergencyPhone: string;
  proofOfAddress?: File | null;
  proofOfIncome?: File | null;

  // 2. License
  licenseNumber: string;
  licenseState: string;
  licenseExpiration: string;
  licenseFront?: File | null;
  licenseBack?: File | null;
  selfie?: File | null;

  // 3. Rental Details
  carRequested: string;
  startDate: string;
  endDate: string;
  usageType: 'personal' | 'work' | 'rideshare' | 'delivery' | '';

  // 4. Insurance
  hasInsurance: 'yes' | 'no' | '';
  insuranceCompany: string;
  policyNumber: string;
  insuranceAgreement: boolean;

  // 5. Payment
  paymentMethod: 'cash' | 'zelle' | 'debit' | '';
  depositAgreement: boolean;

  // 6. Screening
  historyAccidents: 'yes' | 'no' | '';
  historyDUI: 'yes' | 'no' | '';
  historySuspension: 'yes' | 'no' | '';
  screeningConsent: boolean;

  // 7. Rules
  ruleSmoking: boolean;
  ruleRacing: boolean;
  ruleCrossing: boolean;
  ruleSubRent: boolean;
  ruleMileage: boolean;
  ruleFuel: boolean;
  ruleReport: boolean;

  // 8. Signature
  signatureName: string;
  signatureImage?: string | null; // Base64 Data URL
  signatureDate: string;
  finalConsent: boolean;
}

export const INITIAL_DATA: FormData = {
  fullName: '',
  dob: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  emergencyName: '',
  emergencyPhone: '',
  proofOfAddress: null,
  proofOfIncome: null,

  licenseNumber: '',
  licenseState: '',
  licenseExpiration: '',
  licenseFront: null,
  licenseBack: null,
  selfie: null,

  carRequested: '',
  startDate: '',
  endDate: '',
  usageType: '',

  hasInsurance: '',
  insuranceCompany: '',
  policyNumber: '',
  insuranceAgreement: false,

  paymentMethod: '',
  depositAgreement: false,

  historyAccidents: '',
  historyDUI: '',
  historySuspension: '',
  screeningConsent: false,

  ruleSmoking: false,
  ruleRacing: false,
  ruleCrossing: false,
  ruleSubRent: false,
  ruleMileage: false,
  ruleFuel: false,
  ruleReport: false,

  signatureName: '',
  signatureImage: null,
  signatureDate: new Date().toISOString().split('T')[0],
  finalConsent: false,
};