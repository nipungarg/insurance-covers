-- ============================================================
-- InsuranceCovers Database Schema
-- Run this in Supabase SQL Editor (supabase.com -> Your Project -> SQL Editor)
-- ============================================================

-- 1. FAMILIES table - groups members of the same family
CREATE TABLE families (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_name TEXT NOT NULL,
  primary_contact_phone TEXT,
  primary_contact_email TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. CLIENTS table - individual persons, linked to a family
CREATE TABLE clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
  relation TEXT CHECK (relation IN ('Self', 'Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Other')),
  aadhar_number TEXT,
  pan_number TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  occupation TEXT,
  annual_income NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. POLICIES table - insurance policies linked to a client
CREATE TABLE policies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  insurance_type TEXT NOT NULL CHECK (insurance_type IN (
    'Health Insurance',
    'Car Insurance',
    'Two Wheeler Insurance',
    'Term Life Insurance',
    'Life Insurance',
    'ULIP',
    'Home Insurance',
    'Travel Insurance',
    'Commercial Vehicle Insurance',
    'Fire Insurance',
    'Marine Insurance',
    'Crop Insurance',
    'Personal Accident Insurance',
    'Critical Illness Insurance',
    'Child Plan',
    'Pension Plan',
    'Other'
  )),
  policy_number TEXT NOT NULL,
  insurance_provider TEXT,
  plan_name TEXT,
  premium_amount NUMERIC,
  premium_frequency TEXT CHECK (premium_frequency IN ('Monthly', 'Quarterly', 'Half-Yearly', 'Yearly', 'One-Time')),
  sum_assured NUMERIC,
  coverage_amount NUMERIC,
  start_date DATE,
  end_date DATE,
  maturity_date DATE,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Expired', 'Cancelled', 'Lapsed', 'Pending', 'Claim Raised', 'Claim Settled')),
  nominee_name TEXT,
  nominee_relation TEXT,
  vehicle_number TEXT,
  vehicle_make_model TEXT,
  vehicle_year INT,
  ncb_percentage NUMERIC,
  idv_amount NUMERIC,
  riders TEXT,
  deductible NUMERIC,
  copay_percentage NUMERIC,
  hospital_network TEXT,
  agent_name TEXT,
  commission_percentage NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Indexes for fast search
CREATE INDEX idx_clients_family_id ON clients(family_id);
CREATE INDEX idx_clients_full_name ON clients(full_name);
CREATE INDEX idx_clients_phone ON clients(phone);
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_policies_client_id ON policies(client_id);
CREATE INDEX idx_policies_policy_number ON policies(policy_number);
CREATE INDEX idx_policies_insurance_type ON policies(insurance_type);
CREATE INDEX idx_policies_status ON policies(status);
CREATE INDEX idx_families_family_name ON families(family_name);

-- 5. Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER families_updated_at
  BEFORE UPDATE ON families
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER policies_updated_at
  BEFORE UPDATE ON policies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 6. Row Level Security (allow all operations for authenticated and anon users)
-- For an internal staff tool, we allow all operations.
-- If you add Supabase Auth later, update these policies.
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on families" ON families FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on clients" ON clients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on policies" ON policies FOR ALL USING (true) WITH CHECK (true);
