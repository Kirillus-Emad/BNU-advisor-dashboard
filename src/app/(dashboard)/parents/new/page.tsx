import { createParent } from "@/lib/actions/parents";

export default function NewParentPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Add parent</h1>

      <form action={createParent} className="grid grid-cols-1 gap-4 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm sm:grid-cols-2">
        <Field label="First name" name="first_name" required />
        <Field label="Last name" name="last_name" required />
        <Field label="Email" name="email" type="email" />
        <Field label="Phone" name="phone" />
        <Field label="Link to student ID (optional)" name="link_student_id" type="number" />
        <Field label="Relation (e.g. Father, Mother)" name="relation" />

        <div className="col-span-full">
          <button
            type="submit"
            className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700"
          >
            Create parent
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
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
      />
    </div>
  );
}
