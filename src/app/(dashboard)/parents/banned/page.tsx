import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { ParentsFilterBar } from "@/components/parents-filter-bar";
import { ConfirmButton } from "@/components/confirm-button";
import { setParentActive, deleteParent } from "@/lib/actions/parents";
import { filterParents, type ParentSearchParams } from "@/lib/parent-filters";

export default async function BannedParentsPage({
  searchParams,
}: {
  searchParams: Promise<ParentSearchParams>;
}) {
  const params = await searchParams;
  const supabase = createAdminClient();

  const { data: parents, error } = await supabase
    .from("parents")
    .select(
      "id, first_name, last_name, email, phone, is_active, parent_students(student_id, students(student_id, university_year, first_name, last_name, is_active))"
    )
    .order("last_name", { ascending: true });

  if (error) {
    return <p className="text-sm text-red-600">Failed to load parents: {error.message}</p>;
  }

  const enriched = (parents ?? []).map((parent) => {
    const links = (parent.parent_students ?? []).flatMap((ps) => {
      const student = Array.isArray(ps.students) ? ps.students[0] : ps.students;
      return student ? [student] : [];
    });
    return { ...parent, links };
  });

  const banned = enriched.filter(
    (p) => !p.is_active || (p.links.length > 0 && !p.links.some((l) => l.is_active))
  );

  const filtered = filterParents(banned, params);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Banned parents</h1>
        <Link
          href="/parents"
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-cyan-50"
        >
          Back to parents
        </Link>
      </div>

      <ParentsFilterBar defaults={params} bannedView />

      <div className="overflow-hidden rounded-xl border border-cyan-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cyan-100 bg-cyan-50 text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Linked students</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((parent) => (
              <tr key={parent.id} className="border-b border-gray-100 last:border-0 hover:bg-cyan-50">
                <td className="px-4 py-3 text-gray-900">
                  {parent.first_name} {parent.last_name}
                </td>
                <td className="px-4 py-3 text-gray-600">{parent.email}</td>
                <td className="px-4 py-3 text-gray-600">{parent.phone ?? "—"}</td>
                <td className="px-4 py-3 text-gray-600">
                  {parent.links.length
                    ? parent.links.map((l) => `${l.first_name} ${l.last_name}`).join(", ")
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/parents/${parent.id}`}
                      className="rounded-md px-2 py-1 text-xs font-medium text-cyan-700 hover:bg-cyan-50"
                    >
                      Detailed info
                    </Link>
                    <ConfirmButton
                      label="Reactivate"
                      confirmText={`Reactivate ${parent.first_name} ${parent.last_name}?`}
                      action={setParentActive.bind(null, parent.id, true)}
                    />
                    <ConfirmButton
                      label="Delete"
                      variant="danger"
                      confirmText={`Permanently delete ${parent.first_name} ${parent.last_name}? This cannot be undone.`}
                      action={deleteParent.bind(null, parent.id)}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  No banned parents.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
