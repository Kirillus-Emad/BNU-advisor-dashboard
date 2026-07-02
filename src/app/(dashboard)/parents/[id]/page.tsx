import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { ParentEditForm } from "@/components/parent-edit-form";
import { ConfirmButton } from "@/components/confirm-button";
import { setParentActive, deleteParent } from "@/lib/actions/parents";

export default async function ParentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: parent } = await supabase
    .from("parents")
    .select("*")
    .eq("id", id)
    .single();

  if (!parent) {
    notFound();
  }

  const { data: links } = await supabase
    .from("parent_students")
    .select("id, relation, student_id, students(id, first_name, last_name, email)")
    .eq("parent_id", id);

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          {parent.first_name} {parent.last_name}
          {!parent.is_active && (
            <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
              Inactive
            </span>
          )}
        </h1>
        <div className="flex gap-2">
          <Link
            href="/parents"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-cyan-50"
          >
            Back
          </Link>
          {parent.is_active ? (
            <ConfirmButton
              label="Deactivate"
              confirmText={`Deactivate ${parent.first_name} ${parent.last_name}?`}
              action={setParentActive.bind(null, parent.id, false)}
            />
          ) : (
            <ConfirmButton
              label="Reactivate"
              confirmText={`Reactivate ${parent.first_name} ${parent.last_name}?`}
              action={setParentActive.bind(null, parent.id, true)}
            />
          )}
          <ConfirmButton
            label="Delete"
            variant="danger"
            confirmText={`Permanently delete ${parent.first_name} ${parent.last_name}? This cannot be undone.`}
            action={deleteParent.bind(null, parent.id)}
          />
        </div>
      </div>

      <div className="mb-8 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <ParentEditForm parent={parent} />
      </div>

      <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Linked students</h2>
        <ul className="divide-y divide-gray-100">
          {links?.map((link) => {
            const student = Array.isArray(link.students) ? link.students[0] : link.students;
            return (
              <li key={link.id} className="flex items-center justify-between py-2 text-sm">
                <Link
                  href={`/students/${link.student_id}`}
                  className="font-medium text-gray-900 hover:underline"
                >
                  {student ? `${student.first_name} ${student.last_name}` : `Student #${link.student_id}`}
                </Link>
                <span className="text-gray-500">{link.relation ?? "—"}</span>
              </li>
            );
          })}
          {(!links || links.length === 0) && (
            <li className="py-2 text-sm text-gray-500">No linked students.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
