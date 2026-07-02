import { createAdminClient } from "@/lib/supabase/admin";
import { createCourse } from "@/lib/actions/courses";
import { PrerequisitePicker } from "@/components/prerequisite-picker";

export default async function NewCoursePage() {
  const supabase = createAdminClient();
  const { data: courses } = await supabase
    .from("courses")
    .select("course_code, name")
    .order("course_code", { ascending: true });

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Add course</h1>

      <form
        action={createCourse}
        className="grid grid-cols-1 gap-4 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm sm:grid-cols-2"
      >
        <Field label="Course code" name="course_code" required />
        <Field label="Course name" name="name" required />

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">University year</label>
          <select
            name="university_year"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="">—</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
        </div>

        <Field label="Term" name="term" />

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Track</label>
          <select
            name="track"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="">—</option>
            <option value="GEN">GEN</option>
            <option value="AIM">AIM</option>
            <option value="SAD">SAD</option>
          </select>
        </div>

        <Field label="Credit hours" name="credit_hours" type="number" step="0.5" />

        <div className="col-span-full grid grid-cols-3 gap-4">
          <Field label="Lec. hours" name="lec_hours" type="number" step="0.5" />
          <Field label="Tut. hours" name="tut_hours" type="number" step="0.5" />
          <Field label="Lab. hours" name="lab_hours" type="number" step="0.5" />
        </div>

        <PrerequisitePicker allCourses={courses ?? []} />

        <div className="col-span-full">
          <button
            type="submit"
            className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700"
          >
            Create course
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  step,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  step?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <input
        name={name}
        type={type}
        step={step}
        required={required}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
      />
    </div>
  );
}
