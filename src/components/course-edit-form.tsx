"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateCourse } from "@/lib/actions/courses";
import { PrerequisitePicker } from "@/components/prerequisite-picker";

type Course = {
  course_code: string;
  name: string | null;
  university_year: number | null;
  term: string | null;
  track: string | null;
  credit_hours: number | null;
  lec_hours: number | null;
  tut_hours: number | null;
  lab_hours: number | null;
};

type CourseOption = { course_code: string; name: string | null };

export function CourseEditForm({
  course,
  allCourses,
  selectedPrerequisites,
}: {
  course: Course;
  allCourses: CourseOption[];
  selectedPrerequisites: string[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    setError(null);
    try {
      await updateCourse(course.course_code, formData);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form action={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Course name" name="name" defaultValue={course.name ?? ""} required />

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">University year</label>
        <select
          name="university_year"
          defaultValue={course.university_year?.toString() ?? ""}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        >
          <option value="">—</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
        </select>
      </div>

      <Field label="Term" name="term" defaultValue={course.term ?? ""} />

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Track</label>
        <select
          name="track"
          defaultValue={course.track ?? ""}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        >
          <option value="">—</option>
          <option value="GEN">GEN</option>
          <option value="AIM">AIM</option>
          <option value="SAD">SAD</option>
        </select>
      </div>

      <Field
        label="Credit hours"
        name="credit_hours"
        type="number"
        step="0.5"
        defaultValue={course.credit_hours?.toString() ?? ""}
      />

      <div className="col-span-full grid grid-cols-3 gap-4">
        <Field
          label="Lec. hours"
          name="lec_hours"
          type="number"
          step="0.5"
          defaultValue={course.lec_hours?.toString() ?? ""}
        />
        <Field
          label="Tut. hours"
          name="tut_hours"
          type="number"
          step="0.5"
          defaultValue={course.tut_hours?.toString() ?? ""}
        />
        <Field
          label="Lab. hours"
          name="lab_hours"
          type="number"
          step="0.5"
          defaultValue={course.lab_hours?.toString() ?? ""}
        />
      </div>

      <PrerequisitePicker
        allCourses={allCourses}
        excludeCode={course.course_code}
        defaultSelected={selectedPrerequisites}
      />

      {error && <p className="col-span-full text-sm text-red-600">{error}</p>}

      <div className="col-span-full">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  step,
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  step?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <input
        name={name}
        type={type}
        step={step}
        defaultValue={defaultValue}
        required={required}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
      />
    </div>
  );
}
