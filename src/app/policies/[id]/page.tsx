"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Policy, Client, INSURANCE_TYPES, PREMIUM_FREQUENCIES, POLICY_STATUSES } from "@/types";

export default function PolicyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const policyId = params.id as string;

  const [policy, setPolicy] = useState<Policy | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    client_id: "", insurance_type: "", policy_number: "", insurance_provider: "",
    plan_name: "", premium_amount: "", premium_frequency: "", sum_assured: "",
    coverage_amount: "", start_date: "", end_date: "", maturity_date: "",
    status: "Active", nominee_name: "", nominee_relation: "", vehicle_number: "",
    vehicle_make_model: "", vehicle_year: "", ncb_percentage: "", idv_amount: "",
    riders: "", deductible: "", copay_percentage: "", hospital_network: "",
    agent_name: "", commission_percentage: "", notes: "",
  });

  async function fetchPolicy() {
    const [policyRes, clientListRes] = await Promise.all([
      supabase.from("policies").select("*, client:clients(*)").eq("id", policyId).single(),
      supabase.from("clients").select("id, full_name").order("full_name"),
    ]);

    if (!policyRes.data) {
      router.push("/policies");
      return;
    }

    const p = policyRes.data as Policy & { client: Client | null };
    setPolicy(p);
    setClient(p.client || null);
    setClients((clientListRes.data || []) as Client[]);
    setForm({
      client_id: p.client_id || "",
      insurance_type: p.insurance_type || "",
      policy_number: p.policy_number || "",
      insurance_provider: p.insurance_provider || "",
      plan_name: p.plan_name || "",
      premium_amount: p.premium_amount?.toString() || "",
      premium_frequency: p.premium_frequency || "",
      sum_assured: p.sum_assured?.toString() || "",
      coverage_amount: p.coverage_amount?.toString() || "",
      start_date: p.start_date || "",
      end_date: p.end_date || "",
      maturity_date: p.maturity_date || "",
      status: p.status || "Active",
      nominee_name: p.nominee_name || "",
      nominee_relation: p.nominee_relation || "",
      vehicle_number: p.vehicle_number || "",
      vehicle_make_model: p.vehicle_make_model || "",
      vehicle_year: p.vehicle_year?.toString() || "",
      ncb_percentage: p.ncb_percentage?.toString() || "",
      idv_amount: p.idv_amount?.toString() || "",
      riders: p.riders || "",
      deductible: p.deductible?.toString() || "",
      copay_percentage: p.copay_percentage?.toString() || "",
      hospital_network: p.hospital_network || "",
      agent_name: p.agent_name || "",
      commission_percentage: p.commission_percentage?.toString() || "",
      notes: p.notes || "",
    });
    setLoading(false);
  }

  useEffect(() => {
    fetchPolicy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [policyId]);

  const isVehicleType = ["Car Insurance", "Two Wheeler Insurance", "Commercial Vehicle Insurance"].includes(form.insurance_type);
  const isHealthType = ["Health Insurance", "Critical Illness Insurance"].includes(form.insurance_type);

  async function handleUpdate(e: React.FormEvent) {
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

    const { error } = await supabase.from("policies").update(payload).eq("id", policyId);
    if (error) {
      alert("Error updating: " + error.message);
    } else {
      setEditing(false);
      fetchPolicy();
    }
    setSaving(false);
  }

  async function handleDelete() {
    if (!confirm("Delete this policy?")) return;
    const { error } = await supabase.from("policies").delete().eq("id", policyId);
    if (error) alert("Error: " + error.message);
    else router.push("/policies");
  }

  if (loading) return <div className="text-gray-500">Loading policy...</div>;
  if (!policy) return null;

  function formatCurrency(val: number | null) {
    return val ? `₹${val.toLocaleString("en-IN")}` : "-";
  }

  function formatDate(val: string | null) {
    return val ? new Date(val).toLocaleDateString("en-IN") : "-";
  }

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/policies" className="hover:text-blue-600">Policies</Link>
        <span>/</span>
        <span>{policy.policy_number}</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">{policy.policy_number}</h1>
          <p className="text-gray-500">{policy.insurance_type}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setEditing(!editing)} className="btn-secondary">
            {editing ? "Cancel" : "Edit"}
          </button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleUpdate} className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">Edit Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label-field">Client *</label>
              <select required className="select-field" value={form.client_id}
                onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                <option value="">Select Client</option>
                {clients.map((c) => (<option key={c.id} value={c.id}>{c.full_name}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Insurance Type *</label>
              <select required className="select-field" value={form.insurance_type}
                onChange={(e) => setForm({ ...form, insurance_type: e.target.value })}>
                <option value="">Select Type</option>
                {INSURANCE_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Policy Number *</label>
              <input type="text" required className="input-field" value={form.policy_number}
                onChange={(e) => setForm({ ...form, policy_number: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Insurance Provider</label>
              <input type="text" className="input-field" value={form.insurance_provider}
                onChange={(e) => setForm({ ...form, insurance_provider: e.target.value })} />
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

            {isVehicleType && (<>
              <div>
                <label className="label-field">Vehicle Number</label>
                <input type="text" className="input-field" value={form.vehicle_number}
                  onChange={(e) => setForm({ ...form, vehicle_number: e.target.value.toUpperCase() })} />
              </div>
              <div>
                <label className="label-field">Make & Model</label>
                <input type="text" className="input-field" value={form.vehicle_make_model}
                  onChange={(e) => setForm({ ...form, vehicle_make_model: e.target.value })} />
              </div>
              <div>
                <label className="label-field">Vehicle Year</label>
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
            </>)}

            {isHealthType && (<>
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
            </>)}

            <div>
              <label className="label-field">Riders / Add-ons</label>
              <input type="text" className="input-field" value={form.riders}
                onChange={(e) => setForm({ ...form, riders: e.target.value })} />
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
          <div className="mt-4">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Update Policy"}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card">
              <div className="text-sm text-gray-500">Status</div>
              <span className={policy.status === "Active" ? "badge-active" : policy.status === "Expired" ? "badge-expired" : "badge-pending"}>
                {policy.status}
              </span>
            </div>
            <div className="card">
              <div className="text-sm text-gray-500">Premium</div>
              <div className="text-lg font-bold">{formatCurrency(policy.premium_amount)}</div>
              {policy.premium_frequency && <div className="text-xs text-gray-500">{policy.premium_frequency}</div>}
            </div>
            <div className="card">
              <div className="text-sm text-gray-500">Coverage / Sum Assured</div>
              <div className="text-lg font-bold">{formatCurrency(policy.coverage_amount || policy.sum_assured)}</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-500">Client</div>
              <div className="text-lg font-bold">
                {client ? (
                  <Link href={`/clients/${client.id}`} className="text-blue-600 hover:underline">
                    {client.full_name}
                  </Link>
                ) : "-"}
              </div>
            </div>
          </div>

          {/* Policy details */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-3">Policy Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              <div><span className="text-gray-500">Provider:</span> {policy.insurance_provider || "-"}</div>
              <div><span className="text-gray-500">Plan:</span> {policy.plan_name || "-"}</div>
              <div><span className="text-gray-500">Start Date:</span> {formatDate(policy.start_date)}</div>
              <div><span className="text-gray-500">End Date:</span> {formatDate(policy.end_date)}</div>
              <div><span className="text-gray-500">Maturity Date:</span> {formatDate(policy.maturity_date)}</div>
              <div><span className="text-gray-500">Nominee:</span> {policy.nominee_name || "-"} {policy.nominee_relation ? `(${policy.nominee_relation})` : ""}</div>
              {policy.riders && <div><span className="text-gray-500">Riders:</span> {policy.riders}</div>}
              {policy.agent_name && <div><span className="text-gray-500">Agent:</span> {policy.agent_name}</div>}
              {policy.commission_percentage && <div><span className="text-gray-500">Commission:</span> {policy.commission_percentage}%</div>}
            </div>
          </div>

          {/* Vehicle details */}
          {policy.vehicle_number && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-3">Vehicle Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <div><span className="text-gray-500">Vehicle Number:</span> {policy.vehicle_number}</div>
                {policy.vehicle_make_model && <div><span className="text-gray-500">Make & Model:</span> {policy.vehicle_make_model}</div>}
                {policy.vehicle_year && <div><span className="text-gray-500">Year:</span> {policy.vehicle_year}</div>}
                {policy.ncb_percentage != null && <div><span className="text-gray-500">NCB:</span> {policy.ncb_percentage}%</div>}
                {policy.idv_amount && <div><span className="text-gray-500">IDV:</span> {formatCurrency(policy.idv_amount)}</div>}
              </div>
            </div>
          )}

          {/* Health details */}
          {(policy.deductible || policy.copay_percentage || policy.hospital_network) && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-3">Health Policy Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                {policy.deductible && <div><span className="text-gray-500">Deductible:</span> {formatCurrency(policy.deductible)}</div>}
                {policy.copay_percentage != null && <div><span className="text-gray-500">Co-pay:</span> {policy.copay_percentage}%</div>}
                {policy.hospital_network && <div><span className="text-gray-500">Hospital Network:</span> {policy.hospital_network}</div>}
              </div>
            </div>
          )}

          {policy.notes && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-2">Notes</h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{policy.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
