"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateStudent } from "@/lib/actions/students";

type Student = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  university_year: number | null;
  track: string | null;
  gpa: number | null;
  total_hours_earned: number | null;
  current_term: string | null;
};

export function StudentEditForm({ student }: { student: Student }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    setError(null);
    try {
      await updateStudent(student.id, formData);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form action={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="First name" name="first_name" defaultValue={student.first_name ?? ""} />
      <Field label="Last name" name="last_name" defaultValue={student.last_name ?? ""} />
      <Field label="Email" name="email" type="email" defaultValue={student.email ?? ""} />
      <Field label="Track" name="track" defaultValue={student.track ?? ""} />
      <Field
        label="University year"
        name="university_year"
        type="number"
        defaultValue={student.university_year?.toString() ?? ""}
      />
      <Field label="GPA" name="gpa" type="number" step="0.01" defaultValue={student.gpa?.toString() ?? ""} />
      <Field
        label="Total hours earned"
        name="total_hours_earned"
        type="number"
        defaultValue={student.total_hours_earned?.toString() ?? ""}
      />
      <Field label="Current term" name="current_term" defaultValue={student.current_term ?? ""} />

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
}: {
  label: string;
  name: string;
  type?: string;
  step?: string;
  defaultValue: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <input
        name={name}
        type={type}
        step={step}
        defaultValue={defaultValue}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
      />
    </div>
  );
}
