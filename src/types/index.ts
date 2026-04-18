export interface Family {
  id: string;
  family_name: string;
  primary_contact_phone: string | null;
  primary_contact_email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  clients?: Client[];
}

export interface Client {
  id: string;
  family_id: string | null;
  full_name: string;
  phone: string | null;
  email: string | null;
  date_of_birth: string | null;
  gender: string | null;
  relation: string | null;
  aadhar_number: string | null;
  pan_number: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  occupation: string | null;
  annual_income: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  family?: Family;
  policies?: Policy[];
}

export interface Policy {
  id: string;
  client_id: string;
  insurance_type: string;
  policy_number: string;
  insurance_provider: string | null;
  plan_name: string | null;
  premium_amount: number | null;
  premium_frequency: string | null;
  sum_assured: number | null;
  coverage_amount: number | null;
  start_date: string | null;
  end_date: string | null;
  maturity_date: string | null;
  status: string;
  nominee_name: string | null;
  nominee_relation: string | null;
  vehicle_number: string | null;
  vehicle_make_model: string | null;
  vehicle_year: number | null;
  ncb_percentage: number | null;
  idv_amount: number | null;
  riders: string | null;
  deductible: number | null;
  copay_percentage: number | null;
  hospital_network: string | null;
  agent_name: string | null;
  commission_percentage: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  client?: Client;
}

export const INSURANCE_TYPES = [
  "Health Insurance",
  "Car Insurance",
  "Two Wheeler Insurance",
  "Term Life Insurance",
  "Life Insurance",
  "ULIP",
  "Home Insurance",
  "Travel Insurance",
  "Commercial Vehicle Insurance",
  "Fire Insurance",
  "Marine Insurance",
  "Crop Insurance",
  "Personal Accident Insurance",
  "Critical Illness Insurance",
  "Child Plan",
  "Pension Plan",
  "Other",
] as const;

export const PREMIUM_FREQUENCIES = [
  "Monthly",
  "Quarterly",
  "Half-Yearly",
  "Yearly",
  "One-Time",
] as const;

export const POLICY_STATUSES = [
  "Active",
  "Expired",
  "Cancelled",
  "Lapsed",
  "Pending",
  "Claim Raised",
  "Claim Settled",
] as const;

export const GENDERS = ["Male", "Female", "Other"] as const;

export const RELATIONS = [
  "Self",
  "Spouse",
  "Son",
  "Daughter",
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Other",
] as const;

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Chandigarh",
  "Puducherry",
  "Lakshadweep",
  "Andaman & Nicobar Islands",
  "Dadra & Nagar Haveli and Daman & Diu",
] as const;
