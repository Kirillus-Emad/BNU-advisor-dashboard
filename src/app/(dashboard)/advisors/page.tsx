import { createAdminClient } from "@/lib/supabase/admin";

export default async function AdvisorsPage() {
  const supabase = createAdminClient();

  const [{ data: advisors, error: advisorsError }, { data: assignments, error: assignmentsError }] =
    await Promise.all([
      supabase.from("advisors").select("id, full_name, email").order("full_name", { ascending: true }),
      supabase.from("track_advisors").select("track, university_year, advisor_id"),
    ]);

  if (advisorsError) {
    return <p className="text-sm text-red-600">Failed to load advisors: {advisorsError.message}</p>;
  }
  if (assignmentsError) {
    return <p className="text-sm text-red-600">Failed to load track assignments: {assignmentsError.message}</p>;
  }

  const assignmentsByAdvisor = new Map<string, { track: string; university_year: number }[]>();
  for (const a of assignments ?? []) {
    const list = assignmentsByAdvisor.get(a.advisor_id) ?? [];
    list.push({ track: a.track, university_year: a.university_year });
    assignmentsByAdvisor.set(a.advisor_id, list);
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Advisors</h1>

      <div className="overflow-hidden rounded-xl border border-cyan-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cyan-100 bg-cyan-50 text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Tracks / years</th>
            </tr>
          </thead>
          <tbody>
            {(advisors ?? []).map((advisor) => {
              const assigned = (assignmentsByAdvisor.get(advisor.id) ?? []).sort(
                (a, b) => a.track.localeCompare(b.track) || a.university_year - b.university_year
              );
              return (
                <tr key={advisor.id} className="border-b border-gray-100 last:border-0 hover:bg-cyan-50">
                  <td className="px-4 py-3 text-gray-900">{advisor.full_name}</td>
                  <td className="px-4 py-3 text-gray-600">{advisor.email ?? "—"}</td>
                  <td className="px-4 py-3">
                    {assigned.length === 0 ? (
                      <span className="text-gray-400">—</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {assigned.map((a) => (
                          <span
                            key={`${a.track}-${a.university_year}`}
                            className="rounded-full bg-cyan-100 px-2 py-0.5 text-xs font-medium text-cyan-700"
                          >
                            {a.track} · Y{a.university_year}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
            {(advisors ?? []).length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-gray-500">
                  No advisors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
