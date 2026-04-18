"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Client, Family, Policy, GENDERS, RELATIONS, INDIAN_STATES } from "@/types";

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;

  const [client, setClient] = useState<Client | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [families, setFamilies] = useState<Family[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: "", family_id: "", phone: "", email: "", date_of_birth: "",
    gender: "", relation: "", aadhar_number: "", pan_number: "",
    address: "", city: "", state: "", pincode: "", occupation: "",
    annual_income: "", notes: "",
  });

  async function fetchClient() {
    const [clientRes, familyListRes] = await Promise.all([
      supabase.from("clients").select("*, family:families(*), policies(*)").eq("id", clientId).single(),
      supabase.from("families").select("*").order("family_name"),
    ]);

    if (!clientRes.data) {
      router.push("/clients");
      return;
    }

    const c = clientRes.data as Client & { family: Family | null; policies: Policy[] };
    setClient(c);
    setFamily(c.family || null);
    setPolicies(c.policies || []);
    setFamilies((familyListRes.data || []) as Family[]);
    setForm({
      full_name: c.full_name || "",
      family_id: c.family_id || "",
      phone: c.phone || "",
      email: c.email || "",
      date_of_birth: c.date_of_birth || "",
      gender: c.gender || "",
      relation: c.relation || "",
      aadhar_number: c.aadhar_number || "",
      pan_number: c.pan_number || "",
      address: c.address || "",
      city: c.city || "",
      state: c.state || "",
      pincode: c.pincode || "",
      occupation: c.occupation || "",
      annual_income: c.annual_income?.toString() || "",
      notes: c.notes || "",
    });
    setLoading(false);
  }

  useEffect(() => {
    fetchClient();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase
      .from("clients")
      .update({
        full_name: form.full_name,
        family_id: form.family_id || null,
        phone: form.phone || null,
        email: form.email || null,
        date_of_birth: form.date_of_birth || null,
        gender: form.gender || null,
        relation: form.relation || null,
        aadhar_number: form.aadhar_number || null,
        pan_number: form.pan_number || null,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        pincode: form.pincode || null,
        occupation: form.occupation || null,
        annual_income: form.annual_income ? parseFloat(form.annual_income) : null,
        notes: form.notes || null,
      })
      .eq("id", clientId);

    if (error) {
      alert("Error updating: " + error.message);
    } else {
      setEditing(false);
      fetchClient();
    }
    setSaving(false);
  }

  async function handleDelete() {
    if (!confirm("Delete this client? All their policies will also be deleted.")) return;
    const { error } = await supabase.from("clients").delete().eq("id", clientId);
    if (error) alert("Error: " + error.message);
    else router.push("/clients");
  }

  if (loading) return <div className="text-gray-500">Loading client...</div>;
  if (!client) return null;

  const activePolicies = policies.filter((p) => p.status === "Active").length;
  const totalPremium = policies
    .filter((p) => p.status === "Active")
    .reduce((sum, p) => sum + (p.premium_amount || 0), 0);

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/clients" className="hover:text-blue-600">Clients</Link>
        <span>/</span>
        <span>{client.full_name}</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">{client.full_name}</h1>
        <div className="flex gap-3">
          <button onClick={() => setEditing(!editing)} className="btn-secondary">
            {editing ? "Cancel" : "Edit"}
          </button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleUpdate} className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">Edit Client</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label-field">Full Name *</label>
              <input type="text" required className="input-field" value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Family</label>
              <select className="select-field" value={form.family_id}
                onChange={(e) => setForm({ ...form, family_id: e.target.value })}>
                <option value="">No Family</option>
                {families.map((f) => (<option key={f.id} value={f.id}>{f.family_name}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Relation</label>
              <select className="select-field" value={form.relation}
                onChange={(e) => setForm({ ...form, relation: e.target.value })}>
                <option value="">Select</option>
                {RELATIONS.map((r) => (<option key={r} value={r}>{r}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Phone</label>
              <input type="tel" className="input-field" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Email</label>
              <input type="email" className="input-field" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Date of Birth</label>
              <input type="date" className="input-field" value={form.date_of_birth}
                onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Gender</label>
              <select className="select-field" value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="">Select</option>
                {GENDERS.map((g) => (<option key={g} value={g}>{g}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Aadhar Number</label>
              <input type="text" className="input-field" value={form.aadhar_number}
                onChange={(e) => setForm({ ...form, aadhar_number: e.target.value })} maxLength={12} />
            </div>
            <div>
              <label className="label-field">PAN Number</label>
              <input type="text" className="input-field" value={form.pan_number}
                onChange={(e) => setForm({ ...form, pan_number: e.target.value.toUpperCase() })} maxLength={10} />
            </div>
            <div>
              <label className="label-field">Occupation</label>
              <input type="text" className="input-field" value={form.occupation}
                onChange={(e) => setForm({ ...form, occupation: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Annual Income (₹)</label>
              <input type="number" className="input-field" value={form.annual_income}
                onChange={(e) => setForm({ ...form, annual_income: e.target.value })} />
            </div>
            <div>
              <label className="label-field">City</label>
              <input type="text" className="input-field" value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div>
              <label className="label-field">State</label>
              <select className="select-field" value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}>
                <option value="">Select</option>
                {INDIAN_STATES.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Pincode</label>
              <input type="text" className="input-field" value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })} maxLength={6} />
            </div>
            <div className="lg:col-span-3 md:col-span-2">
              <label className="label-field">Address</label>
              <textarea className="input-field" rows={2} value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="lg:col-span-3 md:col-span-2">
              <label className="label-field">Notes</label>
              <textarea className="input-field" rows={2} value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div className="mt-4">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Update Client"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <div className="card">
              <div className="text-sm text-gray-500">Family</div>
              <div className="text-lg font-bold">
                {family ? (
                  <Link href={`/families/${family.id}`} className="text-blue-600 hover:underline">
                    {family.family_name}
                  </Link>
                ) : "Not linked"}
              </div>
              {client.relation && <div className="text-sm text-gray-500">({client.relation})</div>}
            </div>
            <div className="card">
              <div className="text-sm text-gray-500">Active Policies</div>
              <div className="text-2xl font-bold">{activePolicies} / {policies.length}</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-500">Total Active Premium</div>
              <div className="text-2xl font-bold">₹{totalPremium.toLocaleString("en-IN")}</div>
            </div>
          </div>

          <div className="card mb-6">
            <h2 className="text-lg font-semibold mb-3">Personal Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              {client.phone && <div><span className="text-gray-500">Phone:</span> {client.phone}</div>}
              {client.email && <div><span className="text-gray-500">Email:</span> {client.email}</div>}
              {client.date_of_birth && <div><span className="text-gray-500">DOB:</span> {new Date(client.date_of_birth).toLocaleDateString("en-IN")}</div>}
              {client.gender && <div><span className="text-gray-500">Gender:</span> {client.gender}</div>}
              {client.aadhar_number && <div><span className="text-gray-500">Aadhar:</span> {client.aadhar_number}</div>}
              {client.pan_number && <div><span className="text-gray-500">PAN:</span> {client.pan_number}</div>}
              {client.occupation && <div><span className="text-gray-500">Occupation:</span> {client.occupation}</div>}
              {client.annual_income && <div><span className="text-gray-500">Annual Income:</span> ₹{client.annual_income.toLocaleString("en-IN")}</div>}
              {client.address && <div><span className="text-gray-500">Address:</span> {client.address}</div>}
              {client.city && <div><span className="text-gray-500">City:</span> {client.city}</div>}
              {client.state && <div><span className="text-gray-500">State:</span> {client.state}</div>}
              {client.pincode && <div><span className="text-gray-500">Pincode:</span> {client.pincode}</div>}
            </div>
            {client.notes && (
              <div className="mt-3 text-sm"><span className="text-gray-500">Notes:</span> {client.notes}</div>
            )}
          </div>
        </>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Policies</h2>
          <Link href={`/policies?new=1&client_id=${clientId}`} className="btn-primary text-sm">
            + Add Policy
          </Link>
        </div>
        {policies.length === 0 ? (
          <p className="text-gray-500">No policies yet for this client.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-2 font-medium">Policy #</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Provider</th>
                  <th className="pb-2 font-medium">Premium</th>
                  <th className="pb-2 font-medium">Coverage</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {policies.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3">
                      <Link href={`/policies/${p.id}`} className="text-blue-600 hover:underline">
                        {p.policy_number}
                      </Link>
                    </td>
                    <td className="py-3">{p.insurance_type}</td>
                    <td className="py-3">{p.insurance_provider || "-"}</td>
                    <td className="py-3">{p.premium_amount ? `₹${p.premium_amount.toLocaleString("en-IN")}` : "-"}</td>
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
    </div>
  );
}
