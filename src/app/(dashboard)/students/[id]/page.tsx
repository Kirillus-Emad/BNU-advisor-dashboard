import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { StudentEditForm } from "@/components/student-edit-form";
import { ConfirmButton } from "@/components/confirm-button";
import { setStudentActive, deleteStudent } from "@/lib/actions/students";
import { displayTrack } from "@/lib/track";
import { getAdvisorMap, findAdvisor } from "@/lib/advisors";

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .single();

  if (!student) {
    notFound();
  }

  const advisorMap = await getAdvisorMap();
  const advisor = findAdvisor(advisorMap, student);

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {student.first_name} {student.last_name}
            {!student.is_active && (
              <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                Inactive
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500">Student ID: {student.student_id ?? "—"}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/students"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-cyan-50"
          >
            Back
          </Link>
          {student.is_active ? (
            <ConfirmButton
              label="Deactivate"
              confirmText={`Deactivate ${student.first_name} ${student.last_name}?`}
              action={setStudentActive.bind(null, student.id, false)}
            />
          ) : (
            <ConfirmButton
              label="Reactivate"
              confirmText={`Reactivate ${student.first_name} ${student.last_name}?`}
              action={setStudentActive.bind(null, student.id, true)}
            />
          )}
          <ConfirmButton
            label="Delete"
            variant="danger"
            confirmText={`Permanently delete ${student.first_name} ${student.last_name}? This cannot be undone.`}
            action={deleteStudent.bind(null, student.id)}
          />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryStat label="University year" value={student.university_year ?? "—"} />
        <SummaryStat label="Track" value={displayTrack(student)} />
        <SummaryStat label="GPA" value={student.gpa ?? "—"} />
        <SummaryStat label="Total hours earned" value={student.total_hours_earned ?? "—"} />
        <SummaryStat label="Advisor" value={advisor?.full_name ?? "—"} />
      </div>

      <div className="mb-8 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <StudentEditForm student={student} />
      </div>

      <div className="mb-6 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Chat history</h2>
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-cyan-50 p-3 text-xs text-gray-700">
          {student.chat_history
            ? JSON.stringify(student.chat_history, null, 2)
            : "No chat history."}
        </pre>
      </div>

      <div className="space-y-4">
        <DrillDown title="Current assigned courses" value={student.current_assigned_courses} />
        <DrillDown title="Courses / degrees (grades)" value={student.courses_degrees} />
        <DrillDown title="Available electives" value={student.available_electives} />
        <DrillDown title="Semester GPAs" value={student.semester_gpas} />
      </div>
    </div>
  );
}

function SummaryStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-4 shadow-sm">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function DrillDown({ title, value }: { title: string; value: unknown }) {
  return (
    <details className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <summary className="cursor-pointer text-sm font-semibold text-gray-900">
        {title}
      </summary>
      <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-md bg-cyan-50 p-3 text-xs text-gray-700">
        {value ? JSON.stringify(value, null, 2) : "—"}
      </pre>
    </details>
  );
}
