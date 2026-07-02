import { createAdminClient } from "@/lib/supabase/admin";

export default async function PreferencesPage() {
  const supabase = createAdminClient();

  const { data: prefs, error } = await supabase
    .from("student_preferences")
    .select("id, student_id, degree_preference, user_preference, ai_preference, updated_at")
    .order("updated_at", { ascending: false });

  if (error) {
    return <p className="text-sm text-red-600">Failed to load preferences: {error.message}</p>;
  }

  const studentIds = (prefs ?? [])
    .map((p) => p.student_id)
    .filter((id): id is string => !!id);

  const { data: students } = studentIds.length
    ? await supabase.from("students").select("id, first_name, last_name").in("id", studentIds)
    : { data: [] };

  const studentMap = new Map((students ?? []).map((s) => [String(s.id), s]));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Preferences</h1>

      <div className="space-y-4">
        {prefs?.map((pref) => {
          const student = pref.student_id ? studentMap.get(String(pref.student_id)) : null;
          return (
            <div
              key={pref.id}
              className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">
                  {student ? `${student.first_name} ${student.last_name}` : `Student #${pref.student_id}`}
                </h2>
                <span className="text-xs text-gray-500">
                  Degree preference: {pref.degree_preference ?? "—"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs font-medium text-gray-500">User preference</p>
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-cyan-50 p-3 text-xs text-gray-700">
                    {pref.user_preference ? JSON.stringify(pref.user_preference, null, 2) : "—"}
                  </pre>
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium text-gray-500">AI preference</p>
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-cyan-50 p-3 text-xs text-gray-700">
                    {pref.ai_preference ? JSON.stringify(pref.ai_preference, null, 2) : "—"}
                  </pre>
                </div>
              </div>
            </div>
          );
        })}
        {prefs?.length === 0 && (
          <p className="text-sm text-gray-500">No preferences found.</p>
        )}
      </div>
    </div>
  );
}
