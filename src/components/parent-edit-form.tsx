"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateParent } from "@/lib/actions/parents";

type Parent = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
};

export function ParentEditForm({ parent }: { parent: Parent }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    setError(null);
    try {
      await updateParent(parent.id, formData);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form action={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="First name" name="first_name" defaultValue={parent.first_name ?? ""} />
      <Field label="Last name" name="last_name" defaultValue={parent.last_name ?? ""} />
      <Field label="Email" name="email" type="email" defaultValue={parent.email ?? ""} />
      <Field label="Phone" name="phone" defaultValue={parent.phone ?? ""} />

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
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
      />
    </div>
  );
}
