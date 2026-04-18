"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Client, Policy, Family } from "@/types";

type SearchCategory = "all" | "clients" | "policies" | "families";

interface SearchResults {
  clients: (Client & { family: Family | null })[];
  policies: (Policy & { client: Client | null })[];
  families: Family[];
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchCategory>("all");
  const [results, setResults] = useState<SearchResults>({ clients: [], policies: [], families: [] });
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    setHasSearched(true);
    const q = query.trim();

    const newResults: SearchResults = { clients: [], policies: [], families: [] };

    if (category === "all" || category === "clients") {
      const { data } = await supabase
        .from("clients")
        .select("*, family:families(*)")
        .or(
          `full_name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%,aadhar_number.ilike.%${q}%,pan_number.ilike.%${q}%,city.ilike.%${q}%,address.ilike.%${q}%`
        )
        .order("full_name")
        .limit(50);
      newResults.clients = (data || []) as (Client & { family: Family | null })[];
    }

    if (category === "all" || category === "policies") {
      const { data } = await supabase
        .from("policies")
        .select("*, client:clients(id, full_name)")
        .or(
          `policy_number.ilike.%${q}%,insurance_type.ilike.%${q}%,insurance_provider.ilike.%${q}%,plan_name.ilike.%${q}%,vehicle_number.ilike.%${q}%,nominee_name.ilike.%${q}%,agent_name.ilike.%${q}%`
        )
        .order("created_at", { ascending: false })
        .limit(50);
      newResults.policies = (data || []) as (Policy & { client: Client | null })[];
    }

    if (category === "all" || category === "families") {
      const { data } = await supabase
        .from("families")
        .select("*")
        .or(
          `family_name.ilike.%${q}%,primary_contact_phone.ilike.%${q}%,primary_contact_email.ilike.%${q}%,city.ilike.%${q}%`
        )
        .order("family_name")
        .limit(50);
      newResults.families = (data || []) as Family[];
    }

    setResults(newResults);
    setSearching(false);
  }

  const totalResults =
    results.clients.length + results.policies.length + results.families.length;

  return (
    <div>
      <h1 className="page-title mb-6">Search</h1>

      <form onSubmit={handleSearch} className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            className="input-field flex-1"
            placeholder="Search by name, phone, email, policy number, vehicle number..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="select-field sm:w-40"
            value={category}
            onChange={(e) => setCategory(e.target.value as SearchCategory)}
          >
            <option value="all">All</option>
            <option value="clients">Clients</option>
            <option value="policies">Policies</option>
            <option value="families">Families</option>
          </select>
          <button type="submit" disabled={searching} className="btn-primary">
            {searching ? "Searching..." : "Search"}
          </button>
        </div>
      </form>

      {hasSearched && (
        <div className="text-sm text-gray-500 mb-4">
          Found {totalResults} result{totalResults !== 1 ? "s" : ""} for &quot;{query}&quot;
        </div>
      )}

      {/* Client results */}
      {results.clients.length > 0 && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-3">
            Clients ({results.clients.length})
          </h2>
          <div className="overflow-x-auto">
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
                {results.clients.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2">
                      <Link href={`/clients/${c.id}`} className="text-blue-600 hover:underline font-medium">
                        {c.full_name}
                      </Link>
                    </td>
                    <td className="py-2">{c.phone || "-"}</td>
                    <td className="py-2">{c.email || "-"}</td>
                    <td className="py-2">
                      {c.family ? (
                        <Link href={`/families/${c.family.id}`} className="text-blue-600 hover:underline">
                          {c.family.family_name}
                        </Link>
                      ) : "-"}
                    </td>
                    <td className="py-2">{c.city || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Policy results */}
      {results.policies.length > 0 && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-3">
            Policies ({results.policies.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-2 font-medium">Policy #</th>
                  <th className="pb-2 font-medium">Client</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Provider</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {results.policies.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2">
                      <Link href={`/policies/${p.id}`} className="text-blue-600 hover:underline font-medium">
                        {p.policy_number}
                      </Link>
                    </td>
                    <td className="py-2">
                      {p.client ? (
                        <Link href={`/clients/${p.client.id}`} className="text-blue-600 hover:underline">
                          {p.client.full_name}
                        </Link>
                      ) : "-"}
                    </td>
                    <td className="py-2">{p.insurance_type}</td>
                    <td className="py-2">{p.insurance_provider || "-"}</td>
                    <td className="py-2">
                      <span className={p.status === "Active" ? "badge-active" : p.status === "Expired" ? "badge-expired" : "badge-pending"}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Family results */}
      {results.families.length > 0 && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-3">
            Families ({results.families.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.families.map((f) => (
              <Link key={f.id} href={`/families/${f.id}`} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="font-medium text-blue-600">{f.family_name}</div>
                {f.primary_contact_phone && (
                  <div className="text-sm text-gray-500">{f.primary_contact_phone}</div>
                )}
                {f.city && (
                  <div className="text-sm text-gray-500">{f.city}{f.state ? `, ${f.state}` : ""}</div>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {hasSearched && totalResults === 0 && !searching && (
        <div className="card text-center py-12">
          <p className="text-gray-500">
            No results found for &quot;{query}&quot;. Try a different search term or category.
          </p>
        </div>
      )}
    </div>
  );
}
