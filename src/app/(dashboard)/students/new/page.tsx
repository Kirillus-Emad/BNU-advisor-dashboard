import { createStudent } from "@/lib/actions/students";

export default function NewStudentPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Add student</h1>

      <form action={createStudent} className="grid grid-cols-1 gap-4 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm sm:grid-cols-2">
        <Field label="Student ID" name="student_id" type="number" required />
        <Field label="First name" name="first_name" required />
        <Field label="Last name" name="last_name" required />
        <Field label="Email" name="email" type="email" required />
        <Field label="University year" name="university_year" type="number" />
        <Field label="Track (SAD / AIM, leave blank if year 1-2)" name="track" />
        <Field label="GPA" name="gpa" type="number" step="0.01" />
        <Field label="Total hours earned" name="total_hours_earned" type="number" />
        <Field label="Current term" name="current_term" />

        <div className="col-span-full">
          <button
            type="submit"
            className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700"
          >
            Create student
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
