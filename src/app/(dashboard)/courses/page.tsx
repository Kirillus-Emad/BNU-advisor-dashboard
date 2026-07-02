import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { CoursesFilterBar } from "@/components/courses-filter-bar";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteCourse } from "@/lib/actions/courses";
import { filterCourses, type CourseSearchParams } from "@/lib/course-filters";
import { getAdvisorMap, findAdvisor } from "@/lib/advisors";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<CourseSearchParams>;
}) {
  const params = await searchParams;
  const supabase = createAdminClient();

  const [{ data: courses, error }, { data: prereqLinks }] = await Promise.all([
    supabase.from("courses").select("*").order("course_code", { ascending: true }),
    supabase.from("course_prerequisites").select("course_code, prerequisite_code"),
  ]);

  if (error) {
    return <p className="text-sm text-red-600">Failed to load courses: {error.message}</p>;
  }

  const prereqsByCourse = new Map<string, string[]>();
  for (const link of prereqLinks ?? []) {
    const list = prereqsByCourse.get(link.course_code) ?? [];
    list.push(link.prerequisite_code);
    prereqsByCourse.set(link.course_code, list);
  }

  const filtered = filterCourses(courses ?? [], params);
  const advisorMap = await getAdvisorMap();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Courses</h1>
        <div className="flex gap-2">
          <Link
            href="/courses/upload"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-cyan-50"
          >
            Upload courses
          </Link>
          <Link
            href="/courses/new"
            className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700"
          >
            Add course
          </Link>
        </div>
      </div>

      <CoursesFilterBar defaults={params} />

      <div className="overflow-x-auto rounded-xl border border-cyan-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cyan-100 bg-cyan-50 text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Year</th>
              <th className="px-4 py-3 font-medium">Term</th>
              <th className="px-4 py-3 font-medium">Track</th>
              <th className="px-4 py-3 font-medium">Credit</th>
              <th className="px-4 py-3 font-medium">Lec/Tut/Lab</th>
              <th className="px-4 py-3 font-medium">Prerequisites</th>
              <th className="px-4 py-3 font-medium">Advisor</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((course) => {
              const prereqs = prereqsByCourse.get(course.course_code) ?? [];
              const advisor = findAdvisor(advisorMap, course);
              return (
                <tr
                  key={course.course_code}
                  className="border-b border-gray-100 last:border-0 hover:bg-cyan-50"
                >
                  <td className="px-4 py-3 text-gray-900">{course.course_code}</td>
                  <td className="px-4 py-3 text-gray-900">{course.name}</td>
                  <td className="px-4 py-3 text-gray-600">{course.university_year ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{course.term ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{course.track ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{course.credit_hours ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {course.lec_hours ?? "—"}/{course.tut_hours ?? "—"}/{course.lab_hours ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {prereqs.length > 0 ? prereqs.join(", ") : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{advisor?.full_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/courses/${encodeURIComponent(course.course_code)}`}
                        className="rounded-md px-2 py-1 text-xs font-medium text-cyan-700 hover:bg-cyan-50"
                      >
                        Detailed info
                      </Link>
                      <ConfirmButton
                        label="Delete"
                        variant="danger"
                        confirmText={`Permanently delete ${course.course_code}? This cannot be undone.`}
                        action={deleteCourse.bind(null, course.course_code)}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-6 text-center text-gray-500">
                  No courses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
