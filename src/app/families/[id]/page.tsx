"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Family, Client, Policy, INDIAN_STATES } from "@/types";

export default function FamilyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const familyId = params.id as string;

  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<(Client & { policies: Policy[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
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

  async function fetchFamily() {
    const { data: familyData } = await supabase
      .from("families")
      .select("*")
      .eq("id", familyId)
      .single();

    if (!familyData) {
      router.push("/families");
      return;
    }

    const { data: membersData } = await supabase
      .from("clients")
      .select("*, policies(*)")
      .eq("family_id", familyId)
      .order("created_at", { ascending: true });

    setFamily(familyData);
    setMembers((membersData || []) as (Client & { policies: Policy[] })[]);
    setForm({
      family_name: familyData.family_name || "",
      primary_contact_phone: familyData.primary_contact_phone || "",
      primary_contact_email: familyData.primary_contact_email || "",
      address: familyData.address || "",
      city: familyData.city || "",
      state: familyData.state || "",
      pincode: familyData.pincode || "",
      notes: familyData.notes || "",
    });
    setLoading(false);
  }

  useEffect(() => {
    fetchFamily();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [familyId]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase
      .from("families")
      .update({
        family_name: form.family_name,
        primary_contact_phone: form.primary_contact_phone || null,
        primary_contact_email: form.primary_contact_email || null,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        pincode: form.pincode || null,
        notes: form.notes || null,
      })
      .eq("id", familyId);

    if (error) {
      alert("Error updating: " + error.message);
    } else {
      setEditing(false);
      fetchFamily();
    }
    setSaving(false);
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this family? Members will be unlinked but not deleted.")) return;

    const { error } = await supabase.from("families").delete().eq("id", familyId);
    if (error) {
      alert("Error deleting: " + error.message);
    } else {
      router.push("/families");
    }
  }

  if (loading) {
    return <div className="text-gray-500">Loading family details...</div>;
  }

  if (!family) return null;

  const totalPolicies = members.reduce((sum, m) => sum + m.policies.length, 0);
  const activePolicies = members.reduce(
    (sum, m) => sum + m.policies.filter((p) => p.status === "Active").length,
    0
  );
  const totalPremium = members.reduce(
    (sum, m) =>
      sum +
      m.policies
        .filter((p) => p.status === "Active")
        .reduce((s, p) => s + (p.premium_amount || 0), 0),
    0
  );

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/families" className="hover:text-blue-600">Families</Link>
        <span>/</span>
        <span>{family.family_name}</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">{family.family_name}</h1>
        <div className="flex gap-3">
          <button onClick={() => setEditing(!editing)} className="btn-secondary">
            {editing ? "Cancel" : "Edit"}
          </button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleUpdate} className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">Edit Family</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-field">Family Name *</label>
              <input type="text" required className="input-field" value={form.family_name}
                onChange={(e) => setForm({ ...form, family_name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Primary Contact Phone</label>
              <input type="tel" className="input-field" value={form.primary_contact_phone}
                onChange={(e) => setForm({ ...form, primary_contact_phone: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Primary Contact Email</label>
              <input type="email" className="input-field" value={form.primary_contact_email}
                onChange={(e) => setForm({ ...form, primary_contact_email: e.target.value })} />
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
            <div className="md:col-span-2">
              <label className="label-field">Address</label>
              <textarea className="input-field" rows={2} value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="label-field">Notes</label>
              <textarea className="input-field" rows={2} value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div className="mt-4">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Update Family"}
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <div className="text-sm text-gray-500">Members</div>
            <div className="text-2xl font-bold">{members.length}</div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-500">Active Policies</div>
            <div className="text-2xl font-bold">{activePolicies} / {totalPolicies}</div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-500">Total Active Premium</div>
            <div className="text-2xl font-bold">₹{totalPremium.toLocaleString("en-IN")}</div>
          </div>
        </div>
      )}

      {!editing && family.primary_contact_phone && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-3">Contact Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            {family.primary_contact_phone && <div><span className="text-gray-500">Phone:</span> {family.primary_contact_phone}</div>}
            {family.primary_contact_email && <div><span className="text-gray-500">Email:</span> {family.primary_contact_email}</div>}
            {family.address && <div><span className="text-gray-500">Address:</span> {family.address}</div>}
            {family.city && <div><span className="text-gray-500">City:</span> {family.city}</div>}
            {family.state && <div><span className="text-gray-500">State:</span> {family.state}</div>}
            {family.pincode && <div><span className="text-gray-500">Pincode:</span> {family.pincode}</div>}
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Family Members</h2>
          <Link href={`/clients?new=1&family_id=${familyId}`} className="btn-primary text-sm">
            + Add Member
          </Link>
        </div>
        {members.length === 0 ? (
          <p className="text-gray-500">No members yet. Add a client and link them to this family.</p>
        ) : (
          <div className="space-y-4">
            {members.map((member) => (
              <div key={member.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <Link href={`/clients/${member.id}`} className="text-blue-600 hover:underline font-medium">
                    {member.full_name}
                  </Link>
                  <span className="text-sm text-gray-500">{member.relation || ""}</span>
                </div>
                {member.phone && <p className="text-sm text-gray-600 mt-1">Phone: {member.phone}</p>}
                {member.policies.length > 0 && (
                  <div className="mt-2">
                    <div className="flex flex-wrap gap-2">
                      {member.policies.map((policy) => (
                        <Link
                          key={policy.id}
                          href={`/policies/${policy.id}`}
                          className={`text-xs px-2 py-1 rounded-full ${
                            policy.status === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {policy.insurance_type} - {policy.policy_number}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
