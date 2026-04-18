# InsuranceCovers - Setup & Deployment Guide

## Overview

This is a free internal policy management tool for InsuranceCovers.

**Tech Stack (all free):**
- **Next.js** - Frontend + API framework
- **Supabase** - PostgreSQL database (free tier: 500MB, 50K users)
- **Vercel** - Hosting (free tier: 100GB bandwidth)
- **Tailwind CSS** - Styling

---

## Step 1: Create a GitHub Repository

1. Go to github.com and create a free account (if you don't have one)
2. Create a new repository named `insurance-covers`
3. Push this code to the repository:

```bash
cd /Users/nipungarg/Projects/insurance-covers
git init
git add .
git commit -m "Initial commit: InsuranceCovers policy management app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/insurance-covers.git
git push -u origin main
```

---

## Step 2: Set Up Supabase (Database)

1. Go to **supabase.com** and sign up with your GitHub account (free)
2. Click **"New Project"**
   - Name: `insurance-covers`
   - Database Password: (set a strong password and save it)
   - Region: Choose **Mumbai (South Asia)** for best performance in India
3. Wait for the project to be created (~2 minutes)

### Create the Database Tables

4. In your Supabase dashboard, go to **SQL Editor** (left sidebar)
5. Click **"New Query"**
6. Copy the entire contents of `supabase-schema.sql` from this project and paste it
7. Click **"Run"** - this creates all 3 tables (families, clients, policies) with indexes

### Get Your API Keys

8. Go to **Settings** (gear icon) > **API**
9. Copy these two values:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public** key (under "Project API keys")

---

## Step 3: Configure Environment Variables

Update `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key-here
```

Replace with the actual values from Step 2.

---

## Step 4: Test Locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser. You should see the dashboard.

---

## Step 5: Deploy to Vercel (Free Hosting)

1. Go to **vercel.com** and sign up with your GitHub account (free)
2. Click **"Add New" > "Project"**
3. Import your `insurance-covers` GitHub repository
4. Before clicking Deploy, add **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = your Supabase anon key
5. Click **"Deploy"**
6. Wait ~1 minute. Your site will be live at `https://insurance-covers.vercel.app` (or similar)

All team members can now access it from this URL!

---

## Features

### Dashboard
- Overview stats: total families, clients, policies, active premium
- Quick-add buttons for families, clients, policies
- Recent policies table

### Families
- Group family members together (e.g., husband, wife, children)
- See all members and their policies at a glance
- Contact details, address for the family

### Clients
- Full personal details: name, phone, email, DOB, gender
- Indian-specific: Aadhar number, PAN number, state selection
- Link to a family with relation (Self, Spouse, Son, Daughter, etc.)
- View all policies for a client

### Policies
- All Indian insurance types: Health, Car, Two Wheeler, Term Life, ULIP, Home, Travel, etc.
- Financial details: premium, frequency, sum assured, coverage
- Vehicle-specific fields: vehicle number, make/model, NCB%, IDV
- Health-specific fields: deductible, co-pay%, hospital network
- Nominee details, riders/add-ons, agent info
- Status tracking: Active, Expired, Cancelled, Lapsed, Claim Raised, etc.
- Filter by insurance type and status

### Search
- Global search across clients, policies, and families
- Search by name, phone, email, policy number, vehicle number, etc.
- Filter by category (All, Clients, Policies, Families)

---

## Database Schema

### families
- family_name, primary_contact_phone, primary_contact_email
- address, city, state, pincode, notes

### clients (linked to families)
- full_name, phone, email, date_of_birth, gender
- relation (Self/Spouse/Son/Daughter/Father/Mother/etc.)
- aadhar_number, pan_number, occupation, annual_income
- address, city, state, pincode

### policies (linked to clients)
- insurance_type, policy_number, insurance_provider, plan_name
- premium_amount, premium_frequency, sum_assured, coverage_amount
- start_date, end_date, maturity_date, status
- nominee_name, nominee_relation
- Vehicle: vehicle_number, vehicle_make_model, vehicle_year, ncb_percentage, idv_amount
- Health: deductible, copay_percentage, hospital_network
- riders, agent_name, commission_percentage, notes

---

## Free Tier Limits

| Service | Limit | Your Usage |
|---------|-------|------------|
| Supabase DB | 500MB | ~50K-100K records |
| Supabase API | 500K requests/month | ~1000/day = 30K/month |
| Vercel | 100GB bandwidth | Very low for internal tool |
| Vercel | 100 deployments/day | Only on code changes |

For <1000 entries/day, you'll stay well within all free limits.
