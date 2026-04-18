"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Policy, Client, INSURANCE_TYPES, PREMIUM_FREQUENCIES, POLICY_STATUSES } from "@/types";

export default function PoliciesPage() {
  return (
    <Suspense fallback={<div className="text-gray-500">Loading...</div>}>
      <PoliciesContent />
    </Suspense>
  );
}

function PoliciesContent() {
  const searchParams = useSearchParams();
  const showNew = searchParams.get("new") === "1";
  const preselectedClientId = searchParams.get("client_id") || "";

  const [policies, setPolicies] = useState<(Policy & { client: Client | null })[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(showNew);
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [form, setForm] = useState({
    client_id: preselectedClientId,
    insurance_type: "",
    policy_number: "",
    insurance_provider: "",
    plan_name: "",
    premium_amount: "",
    premium_frequency: "",
    sum_assured: "",
    coverage_amount: "",
    start_date: "",
    end_date: "",
    maturity_date: "",
    status: "Active",
    nominee_name: "",
    nominee_relation: "",
    vehicle_number: "",
    vehicle_make_model: "",
    vehicle_year: "",
    ncb_percentage: "",
    idv_amount: "",
    riders: "",
    deductible: "",
    copay_percentage: "",
    hospital_network: "",
    agent_name: "",
    commission_percentage: "",
    notes: "",
  });

  async function fetchData() {
    const [policyRes, clientRes] = await Promise.all([
      supabase
        .from("policies")
        .select("*, client:clients(id, full_name, phone)")
        .order("created_at", { ascending: false }),
      supabase.from("clients").select("id, full_name").order("full_name"),
    ]);
    setPolicies((policyRes.data || []) as (Policy & { client: Client | null })[]);
    setClients((clientRes.data || []) as Client[]);
    setLoading(false);
  }

  useEffect(() => {
    fetchData();
  }, []);

  const isVehicleType = ["Car Insurance", "Two Wheeler Insurance", "Commercial Vehicle Insurance"].includes(form.insurance_type);
  const isHealthType = ["Health Insurance", "Critical Illness Insurance"].includes(form.insurance_type);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload: Record<string, unknown> = {
      client_id: form.client_id,
      insurance_type: form.insurance_type,
      policy_number: form.policy_number,
      insurance_provider: form.insurance_provider || null,
      plan_name: form.plan_name || null,
      premium_amount: form.premium_amount ? parseFloat(form.premium_amount) : null,
      premium_frequency: form.premium_frequency || null,
      sum_assured: form.sum_assured ? parseFloat(form.sum_assured) : null,
      coverage_amount: form.coverage_amount ? parseFloat(form.coverage_amount) : null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      maturity_date: form.maturity_date || null,
      status: form.status,
      nominee_name: form.nominee_name || null,
      nominee_relation: form.nominee_relation || null,
      vehicle_number: form.vehicle_number || null,
      vehicle_make_model: form.vehicle_make_model || null,
      vehicle_year: form.vehicle_year ? parseInt(form.vehicle_year) : null,
      ncb_percentage: form.ncb_percentage ? parseFloat(form.ncb_percentage) : null,
      idv_amount: form.idv_amount ? parseFloat(form.idv_amount) : null,
      riders: form.riders || null,
      deductible: form.deductible ? parseFloat(form.deductible) : null,
      copay_percentage: form.copay_percentage ? parseFloat(form.copay_percentage) : null,
      hospital_network: form.hospital_network || null,
      agent_name: form.agent_name || null,
      commission_percentage: form.commission_percentage ? parseFloat(form.commission_percentage) : null,
      notes: form.notes || null,
    };

    const { error } = await supabase.from("policies").insert(payload);

    if (error) {
      alert("Error creating policy: " + error.message);
    } else {
      setForm({
        client_id: "", insurance_type: "", policy_number: "", insurance_provider: "",
        plan_name: "", premium_amount: "", premium_frequency: "", sum_assured: "",
        coverage_amount: "", start_date: "", end_date: "", maturity_date: "",
        status: "Active", nominee_name: "", nominee_relation: "", vehicle_number: "",
        vehicle_make_model: "", vehicle_year: "", ncb_percentage: "", idv_amount: "",
        riders: "", deductible: "", copay_percentage: "", hospital_network: "",
        agent_name: "", commission_percentage: "", notes: "",
      });
      setShowForm(false);
      fetchData();
    }
    setSaving(false);
  }

  const filteredPolicies = policies.filter((p) => {
    if (filterType && p.insurance_type !== filterType) return false;
    if (filterStatus && p.status !== filterStatus) return false;
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">Policies</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? "Cancel" : "+ New Policy"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">Add New Policy</h2>

          {/* Core fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label-field">Client <span className="text-red-500">*</span></label>
              <select required className="select-field" value={form.client_id}
                onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                <option value="">Select Client</option>
                {clients.map((c) => (<option key={c.id} value={c.id}>{c.full_name}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Insurance Type <span className="text-red-500">*</span></label>
              <select required className="select-field" value={form.insurance_type}
                onChange={(e) => setForm({ ...form, insurance_type: e.target.value })}>
                <option value="">Select Type</option>
                {INSURANCE_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Policy Number <span className="text-red-500">*</span></label>
              <input type="text" required className="input-field" value={form.policy_number}
                onChange={(e) => setForm({ ...form, policy_number: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Insurance Provider</label>
              <input type="text" className="input-field" value={form.insurance_provider}
                onChange={(e) => setForm({ ...form, insurance_provider: e.target.value })}
                placeholder="e.g. LIC, HDFC Ergo, ICICI Lombard" />
            </div>
            <div>
              <label className="label-field">Plan Name</label>
              <input type="text" className="input-field" value={form.plan_name}
                onChange={(e) => setForm({ ...form, plan_name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Status</label>
              <select className="select-field" value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {POLICY_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
          </div>

          {/* Financial fields */}
          <h3 className="text-md font-semibold mt-6 mb-3 text-gray-700">Premium & Coverage</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label-field">Premium Amount (₹)</label>
              <input type="number" className="input-field" value={form.premium_amount}
                onChange={(e) => setForm({ ...form, premium_amount: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Premium Frequency</label>
              <select className="select-field" value={form.premium_frequency}
                onChange={(e) => setForm({ ...form, premium_frequency: e.target.value })}>
                <option value="">Select</option>
                {PREMIUM_FREQUENCIES.map((f) => (<option key={f} value={f}>{f}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Sum Assured (₹)</label>
              <input type="number" className="input-field" value={form.sum_assured}
                onChange={(e) => setForm({ ...form, sum_assured: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Coverage Amount (₹)</label>
              <input type="number" className="input-field" value={form.coverage_amount}
                onChange={(e) => setForm({ ...form, coverage_amount: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Start Date</label>
              <input type="date" className="input-field" value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
            </div>
            <div>
              <label className="label-field">End Date</label>
              <input type="date" className="input-field" value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Maturity Date</label>
              <input type="date" className="input-field" value={form.maturity_date}
                onChange={(e) => setForm({ ...form, maturity_date: e.target.value })} />
            </div>
          </div>

          {/* Nominee */}
          <h3 className="text-md font-semibold mt-6 mb-3 text-gray-700">Nominee Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-field">Nominee Name</label>
              <input type="text" className="input-field" value={form.nominee_name}
                onChange={(e) => setForm({ ...form, nominee_name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Nominee Relation</label>
              <input type="text" className="input-field" value={form.nominee_relation}
                onChange={(e) => setForm({ ...form, nominee_relation: e.target.value })} />
            </div>
          </div>

          {/* Vehicle fields - shown conditionally */}
          {isVehicleType && (
            <>
              <h3 className="text-md font-semibold mt-6 mb-3 text-gray-700">Vehicle Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="label-field">Vehicle Number</label>
                  <input type="text" className="input-field" value={form.vehicle_number}
                    onChange={(e) => setForm({ ...form, vehicle_number: e.target.value.toUpperCase() })}
                    placeholder="e.g. DL01AB1234" />
                </div>
                <div>
                  <label className="label-field">Make & Model</label>
                  <input type="text" className="input-field" value={form.vehicle_make_model}
                    onChange={(e) => setForm({ ...form, vehicle_make_model: e.target.value })}
                    placeholder="e.g. Maruti Swift VXI" />
                </div>
                <div>
                  <label className="label-field">Year</label>
                  <input type="number" className="input-field" value={form.vehicle_year}
                    onChange={(e) => setForm({ ...form, vehicle_year: e.target.value })} />
                </div>
                <div>
                  <label className="label-field">NCB %</label>
                  <input type="number" className="input-field" value={form.ncb_percentage}
                    onChange={(e) => setForm({ ...form, ncb_percentage: e.target.value })} />
                </div>
                <div>
                  <label className="label-field">IDV Amount (₹)</label>
                  <input type="number" className="input-field" value={form.idv_amount}
                    onChange={(e) => setForm({ ...form, idv_amount: e.target.value })} />
                </div>
              </div>
            </>
          )}

          {/* Health fields - shown conditionally */}
          {isHealthType && (
            <>
              <h3 className="text-md font-semibold mt-6 mb-3 text-gray-700">Health Policy Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="label-field">Deductible (₹)</label>
                  <input type="number" className="input-field" value={form.deductible}
                    onChange={(e) => setForm({ ...form, deductible: e.target.value })} />
                </div>
                <div>
                  <label className="label-field">Co-pay %</label>
                  <input type="number" className="input-field" value={form.copay_percentage}
                    onChange={(e) => setForm({ ...form, copay_percentage: e.target.value })} />
                </div>
                <div>
                  <label className="label-field">Hospital Network</label>
                  <input type="text" className="input-field" value={form.hospital_network}
                    onChange={(e) => setForm({ ...form, hospital_network: e.target.value })} />
                </div>
              </div>
            </>
          )}

          {/* Agent & Other */}
          <h3 className="text-md font-semibold mt-6 mb-3 text-gray-700">Agent & Other Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label-field">Riders / Add-ons</label>
              <input type="text" className="input-field" value={form.riders}
                onChange={(e) => setForm({ ...form, riders: e.target.value })}
                placeholder="Comma-separated riders" />
            </div>
            <div>
              <label className="label-field">Agent Name</label>
              <input type="text" className="input-field" value={form.agent_name}
                onChange={(e) => setForm({ ...form, agent_name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Commission %</label>
              <input type="number" className="input-field" value={form.commission_percentage}
                onChange={(e) => setForm({ ...form, commission_percentage: e.target.value })} />
            </div>
            <div className="lg:col-span-3 md:col-span-2">
              <label className="label-field">Notes</label>
              <textarea className="input-field" rows={2} value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Create Policy"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      {/* Filter bar */}
      {!showForm && (
        <div className="flex flex-wrap gap-4 mb-4">
          <select className="select-field w-auto" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">All Types</option>
            {INSURANCE_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
          </select>
          <select className="select-field w-auto" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {POLICY_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
          {(filterType || filterStatus) && (
            <button onClick={() => { setFilterType(""); setFilterStatus(""); }} className="text-sm text-blue-600 hover:underline">
              Clear filters
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-gray-500">Loading policies...</div>
      ) : filteredPolicies.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">
            {policies.length === 0 ? "No policies yet." : "No policies match the current filters."}
          </p>
          {policies.length === 0 && (
            <button onClick={() => setShowForm(true)} className="btn-primary">+ Add Policy</button>
          )}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2 font-medium">Policy #</th>
                <th className="pb-2 font-medium">Client</th>
                <th className="pb-2 font-medium">Type</th>
                <th className="pb-2 font-medium">Provider</th>
                <th className="pb-2 font-medium">Premium</th>
                <th className="pb-2 font-medium">Coverage</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredPolicies.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-3">
                    <Link href={`/policies/${p.id}`} className="text-blue-600 hover:underline font-medium">
                      {p.policy_number}
                    </Link>
                  </td>
                  <td className="py-3">
                    {p.client ? (
                      <Link href={`/clients/${p.client.id}`} className="text-blue-600 hover:underline">
                        {p.client.full_name}
                      </Link>
                    ) : "-"}
                  </td>
                  <td className="py-3">{p.insurance_type}</td>
                  <td className="py-3">{p.insurance_provider || "-"}</td>
                  <td className="py-3">
                    {p.premium_amount ? `₹${p.premium_amount.toLocaleString("en-IN")}` : "-"}
                    {p.premium_frequency ? ` / ${p.premium_frequency}` : ""}
                  </td>
                  <td className="py-3">{p.coverage_amount ? `₹${p.coverage_amount.toLocaleString("en-IN")}` : "-"}</td>
                  <td className="py-3">
                    <span className={p.status === "Active" ? "badge-active" : p.status === "Expired" ? "badge-expired" : "badge-pending"}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
