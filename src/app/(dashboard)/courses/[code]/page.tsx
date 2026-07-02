import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { CourseEditForm } from "@/components/course-edit-form";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteCourse } from "@/lib/actions/courses";
import { getAdvisorMap, findAdvisor } from "@/lib/advisors";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const courseCode = decodeURIComponent(code);
  const supabase = createAdminClient();

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("course_code", courseCode)
    .single();

  if (!course) {
    notFound();
  }

  const [{ data: allCourses }, { data: prereqLinks }] = await Promise.all([
    supabase.from("courses").select("course_code, name").order("course_code", { ascending: true }),
    supabase.from("course_prerequisites").select("prerequisite_code").eq("course_code", courseCode),
  ]);

  const selectedPrerequisites = (prereqLinks ?? []).map((p) => p.prerequisite_code);

  const advisorMap = await getAdvisorMap();
  const advisor = findAdvisor(advisorMap, course);

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{course.name}</h1>
          <p className="text-sm text-gray-500">Course code: {course.course_code}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/courses"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-cyan-50"
          >
            Back
          </Link>
          <ConfirmButton
            label="Delete"
            variant="danger"
            confirmText={`Permanently delete ${course.course_code}? This cannot be undone.`}
            action={deleteCourse.bind(null, course.course_code)}
          />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryStat label="Year" value={course.university_year ?? "—"} />
        <SummaryStat label="Track" value={course.track ?? "—"} />
        <SummaryStat label="Credit hours" value={course.credit_hours ?? "—"} />
        <SummaryStat label="Advisor" value={advisor?.full_name ?? "—"} />
      </div>

      <div className="mb-6 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <CourseEditForm
          course={course}
          allCourses={allCourses ?? []}
          selectedPrerequisites={selectedPrerequisites}
        />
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
