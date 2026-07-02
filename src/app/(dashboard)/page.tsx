import { createAdminClient } from "@/lib/supabase/admin";

export default async function OverviewPage() {
  const supabase = createAdminClient();

  const [{ count: studentCount }, { count: parentCount }, { count: paidCount }] = await Promise.all([
    supabase.from("students").select("*", { count: "exact", head: true }),
    supabase.from("parents").select("*", { count: "exact", head: true }),
    supabase.from("students").select("*", { count: "exact", head: true }).eq("paid", true),
  ]);

  const stats = [
    { label: "Students", value: studentCount ?? 0 },
    { label: "Parents", value: parentCount ?? 0 },
    { label: "Paid students", value: paidCount ?? 0 },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Overview</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-cyan-100 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
