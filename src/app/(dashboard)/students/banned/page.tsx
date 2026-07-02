import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { StudentsFilterBar } from "@/components/students-filter-bar";
import { ConfirmButton } from "@/components/confirm-button";
import { setStudentActive, deleteStudent } from "@/lib/actions/students";
import { displayTrack } from "@/lib/track";
import { filterStudents, type StudentSearchParams } from "@/lib/student-filters";

export default async function BannedStudentsPage({
  searchParams,
}: {
  searchParams: Promise<StudentSearchParams>;
}) {
  const params = await searchParams;
  const supabase = createAdminClient();

  const { data: students, error } = await supabase
    .from("students")
    .select("id, student_id, first_name, last_name, university_year, track, gpa, is_active")
    .eq("is_active", false)
    .order("last_name", { ascending: true });

  if (error) {
    return <p className="text-sm text-red-600">Failed to load students: {error.message}</p>;
  }

  const filtered = filterStudents(students ?? [], params);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Banned students</h1>
        <Link
          href="/students"
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-cyan-50"
        >
          Back to students
        </Link>
      </div>

      <StudentsFilterBar defaults={params} bannedView />

      <div className="overflow-hidden rounded-xl border border-cyan-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cyan-100 bg-cyan-50 text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">Student ID</th>
              <th className="px-4 py-3 font-medium">First name</th>
              <th className="px-4 py-3 font-medium">Last name</th>
              <th className="px-4 py-3 font-medium">Year</th>
              <th className="px-4 py-3 font-medium">Track</th>
              <th className="px-4 py-3 font-medium">GPA</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((student) => (
              <tr key={student.id} className="border-b border-gray-100 last:border-0 hover:bg-cyan-50">
                <td className="px-4 py-3 text-gray-600">{student.student_id ?? "—"}</td>
                <td className="px-4 py-3 text-gray-900">{student.first_name}</td>
                <td className="px-4 py-3 text-gray-900">{student.last_name}</td>
                <td className="px-4 py-3 text-gray-600">{student.university_year ?? "—"}</td>
                <td className="px-4 py-3 text-gray-600">{displayTrack(student)}</td>
                <td className="px-4 py-3 text-gray-600">{student.gpa ?? "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/students/${student.id}`}
                      className="rounded-md px-2 py-1 text-xs font-medium text-cyan-700 hover:bg-cyan-50"
                    >
                      Detailed info
                    </Link>
                    <ConfirmButton
                      label="Reactivate"
                      confirmText={`Reactivate ${student.first_name} ${student.last_name}?`}
                      action={setStudentActive.bind(null, student.id, true)}
                    />
                    <ConfirmButton
                      label="Delete"
                      variant="danger"
                      confirmText={`Permanently delete ${student.first_name} ${student.last_name}? This cannot be undone.`}
                      action={deleteStudent.bind(null, student.id)}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                  No banned students.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
