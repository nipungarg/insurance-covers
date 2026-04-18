"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Family, INDIAN_STATES } from "@/types";

export default function FamiliesPage() {
  return (
    <Suspense fallback={<div className="text-gray-500">Loading...</div>}>
      <FamiliesContent />
    </Suspense>
  );
}

function FamiliesContent() {
  const searchParams = useSearchParams();
  const showNew = searchParams.get("new") === "1";
  const [families, setFamilies] = useState<(Family & { member_count: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(showNew);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    family_name: "",
    primary_contact_phone: "",
    primary_contact_email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });

  async function fetchFamilies() {
    const { data } = await supabase
      .from("families")
      .select("*, clients(id)")
      .order("created_at", { ascending: false });

    const withCount = (data || []).map((f: Record<string, unknown>) => ({
      ...f,
      member_count: Array.isArray(f.clients) ? f.clients.length : 0,
      clients: undefined,
    })) as (Family & { member_count: number })[];

    setFamilies(withCount);
    setLoading(false);
  }

  useEffect(() => {
    fetchFamilies();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase.from("families").insert({
      family_name: form.family_name,
      primary_contact_phone: form.primary_contact_phone || null,
      primary_contact_email: form.primary_contact_email || null,
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      pincode: form.pincode || null,
      notes: form.notes || null,
    });

    if (error) {
      alert("Error creating family: " + error.message);
    } else {
      setForm({
        family_name: "",
        primary_contact_phone: "",
        primary_contact_email: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        notes: "",
      });
      setShowForm(false);
      fetchFamilies();
    }
    setSaving(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">Families</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? "Cancel" : "+ New Family"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">Create New Family</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-field">
                Family Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                className="input-field"
                value={form.family_name}
                onChange={(e) => setForm({ ...form, family_name: e.target.value })}
                placeholder="e.g. Sharma Family"
              />
            </div>
            <div>
              <label className="label-field">Primary Contact Phone</label>
              <input
                type="tel"
                className="input-field"
                value={form.primary_contact_phone}
                onChange={(e) => setForm({ ...form, primary_contact_phone: e.target.value })}
                placeholder="e.g. 9876543210"
              />
            </div>
            <div>
              <label className="label-field">Primary Contact Email</label>
              <input
                type="email"
                className="input-field"
                value={form.primary_contact_email}
                onChange={(e) => setForm({ ...form, primary_contact_email: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">City</label>
              <input
                type="text"
                className="input-field"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">State</label>
              <select
                className="select-field"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              >
                <option value="">Select State</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Pincode</label>
              <input
                type="text"
                className="input-field"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                maxLength={6}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label-field">Address</label>
              <textarea
                className="input-field"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label-field">Notes</label>
              <textarea
                className="input-field"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Create Family"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-gray-500">Loading families...</div>
      ) : families.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">No families yet. Create your first family to get started.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            + Create Family
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {families.map((family) => (
            <Link key={family.id} href={`/families/${family.id}`} className="card hover:shadow-md transition-shadow">
              <h3 className="text-lg font-semibold text-blue-600">{family.family_name}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {family.member_count} member{family.member_count !== 1 ? "s" : ""}
              </p>
              {family.primary_contact_phone && (
                <p className="text-sm text-gray-600 mt-2">Phone: {family.primary_contact_phone}</p>
              )}
              {family.city && (
                <p className="text-sm text-gray-600">
                  {family.city}{family.state ? `, ${family.state}` : ""}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
