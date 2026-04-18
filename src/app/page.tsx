"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface Stats {
  totalFamilies: number;
  totalClients: number;
  totalPolicies: number;
  activePolicies: number;
  expiredPolicies: number;
  totalPremium: number;
}

interface RecentPolicy {
  id: string;
  policy_number: string;
  insurance_type: string;
  status: string;
  premium_amount: number | null;
  created_at: string;
  client: { full_name: string } | null;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalFamilies: 0,
    totalClients: 0,
    totalPolicies: 0,
    activePolicies: 0,
    expiredPolicies: 0,
    totalPremium: 0,
  });
  const [recentPolicies, setRecentPolicies] = useState<RecentPolicy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const [familyRes, clientRes, policyRes, activeRes, expiredRes, recentRes] =
        await Promise.all([
          supabase.from("families").select("id", { count: "exact", head: true }),
          supabase.from("clients").select("id", { count: "exact", head: true }),
          supabase.from("policies").select("id", { count: "exact", head: true }),
          supabase
            .from("policies")
            .select("id", { count: "exact", head: true })
            .eq("status", "Active"),
          supabase
            .from("policies")
            .select("id", { count: "exact", head: true })
            .eq("status", "Expired"),
          supabase
            .from("policies")
            .select("id, policy_number, insurance_type, status, premium_amount, created_at, client:clients(full_name)")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

      const premiumRes = await supabase
        .from("policies")
        .select("premium_amount")
        .eq("status", "Active");

      const totalPremium =
        premiumRes.data?.reduce(
          (sum, p) => sum + (p.premium_amount || 0),
          0
        ) || 0;

      setStats({
        totalFamilies: familyRes.count || 0,
        totalClients: clientRes.count || 0,
        totalPolicies: policyRes.count || 0,
        activePolicies: activeRes.count || 0,
        expiredPolicies: expiredRes.count || 0,
        totalPremium,
      });
      setRecentPolicies((recentRes.data as unknown as RecentPolicy[]) || []);
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Families", value: stats.totalFamilies, href: "/families", color: "bg-purple-50 text-purple-700" },
    { label: "Total Clients", value: stats.totalClients, href: "/clients", color: "bg-blue-50 text-blue-700" },
    { label: "Total Policies", value: stats.totalPolicies, href: "/policies", color: "bg-indigo-50 text-indigo-700" },
    { label: "Active Policies", value: stats.activePolicies, href: "/policies", color: "bg-green-50 text-green-700" },
    { label: "Expired Policies", value: stats.expiredPolicies, href: "/policies", color: "bg-red-50 text-red-700" },
    {
      label: "Total Active Premium",
      value: `₹${stats.totalPremium.toLocaleString("en-IN")}`,
      href: "/policies",
      color: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="page-title">Dashboard</h1>
        <div className="flex gap-3">
          <Link href="/families?new=1" className="btn-primary">
            + New Family
          </Link>
          <Link href="/clients?new=1" className="btn-primary">
            + New Client
          </Link>
          <Link href="/policies?new=1" className="btn-primary">
            + New Policy
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map((card) => (
          <Link key={card.label} href={card.href} className="card hover:shadow-md transition-shadow">
            <div className={`text-sm font-medium ${card.color} inline-block px-2 py-1 rounded mb-2`}>
              {card.label}
            </div>
            <div className="text-3xl font-bold">{card.value}</div>
          </Link>
        ))}
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Recent Policies</h2>
        {recentPolicies.length === 0 ? (
          <p className="text-gray-500">
            No policies yet.{" "}
            <Link href="/policies?new=1" className="text-blue-600 hover:underline">
              Add your first policy
            </Link>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-2 font-medium">Policy #</th>
                  <th className="pb-2 font-medium">Client</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Premium</th>
                </tr>
              </thead>
              <tbody>
                {recentPolicies.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3">
                      <Link href={`/policies/${p.id}`} className="text-blue-600 hover:underline">
                        {p.policy_number}
                      </Link>
                    </td>
                    <td className="py-3">{p.client?.full_name || "-"}</td>
                    <td className="py-3">{p.insurance_type}</td>
                    <td className="py-3">
                      <span
                        className={
                          p.status === "Active"
                            ? "badge-active"
                            : p.status === "Expired"
                            ? "badge-expired"
                            : "badge-pending"
                        }
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3">
                      {p.premium_amount
                        ? `₹${p.premium_amount.toLocaleString("en-IN")}`
                        : "-"}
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
