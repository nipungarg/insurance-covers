"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Client, Family, GENDERS, RELATIONS, INDIAN_STATES } from "@/types";

export default function ClientsPage() {
  return (
    <Suspense fallback={<div className="text-gray-500">Loading...</div>}>
      <ClientsContent />
    </Suspense>
  );
}

function ClientsContent() {
  const searchParams = useSearchParams();
  const showNew = searchParams.get("new") === "1";
  const preselectedFamilyId = searchParams.get("family_id") || "";

  const [clients, setClients] = useState<(Client & { family: Family | null })[]>([]);
  const [families, setFamilies] = useState<Family[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(showNew);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    family_id: preselectedFamilyId,
    phone: "",
    email: "",
    date_of_birth: "",
    gender: "",
    relation: "",
    aadhar_number: "",
    pan_number: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    occupation: "",
    annual_income: "",
    notes: "",
  });

  async function fetchData() {
    const [clientRes, familyRes] = await Promise.all([
      supabase
        .from("clients")
        .select("*, family:families(*)")
        .order("created_at", { ascending: false }),
      supabase.from("families").select("*").order("family_name"),
    ]);
    setClients((clientRes.data || []) as (Client & { family: Family | null })[]);
    setFamilies((familyRes.data || []) as Family[]);
    setLoading(false);
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase.from("clients").insert({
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
    });

    if (error) {
      alert("Error creating client: " + error.message);
    } else {
      setForm({
        full_name: "", family_id: "", phone: "", email: "", date_of_birth: "",
        gender: "", relation: "", aadhar_number: "", pan_number: "",
        address: "", city: "", state: "", pincode: "", occupation: "",
        annual_income: "", notes: "",
      });
      setShowForm(false);
      fetchData();
    }
    setSaving(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">Clients</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? "Cancel" : "+ New Client"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">Add New Client</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label-field">Full Name <span className="text-red-500">*</span></label>
              <input type="text" required className="input-field" value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Family</label>
              <select className="select-field" value={form.family_id}
                onChange={(e) => setForm({ ...form, family_id: e.target.value })}>
                <option value="">No Family / Create Later</option>
                {families.map((f) => (
                  <option key={f.id} value={f.id}>{f.family_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Relation in Family</label>
              <select className="select-field" value={form.relation}
                onChange={(e) => setForm({ ...form, relation: e.target.value })}>
                <option value="">Select</option>
                {RELATIONS.map((r) => (<option key={r} value={r}>{r}</option>))}
              </select>
            </div>
            <div>
              <label className="label-field">Phone</label>
              <input type="tel" className="input-field" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" />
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
                <option value="">Select State</option>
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
          <div className="mt-4 flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Create Client"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-gray-500">Loading clients...</div>
      ) : clients.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">No clients yet.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">+ Add Client</button>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Phone</th>
                <th className="pb-2 font-medium">Email</th>
                <th className="pb-2 font-medium">Family</th>
                <th className="pb-2 font-medium">City</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-3">
                    <Link href={`/clients/${client.id}`} className="text-blue-600 hover:underline font-medium">
                      {client.full_name}
                    </Link>
                  </td>
                  <td className="py-3">{client.phone || "-"}</td>
                  <td className="py-3">{client.email || "-"}</td>
                  <td className="py-3">
                    {client.family ? (
                      <Link href={`/families/${client.family.id}`} className="text-blue-600 hover:underline">
                        {client.family.family_name}
                      </Link>
                    ) : "-"}
                  </td>
                  <td className="py-3">{client.city || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
