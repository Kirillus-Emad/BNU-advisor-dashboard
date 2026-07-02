"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

export async function updateParent(id: string, formData: FormData) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("parents")
    .update({
      first_name: formData.get("first_name") as string,
      last_name: formData.get("last_name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/parents/${id}`);
  revalidatePath("/parents");
}

export async function createParent(formData: FormData) {
  const supabase = createAdminClient();

  const { data: parent, error } = await supabase
    .from("parents")
    .insert({
      first_name: formData.get("first_name") as string,
      last_name: formData.get("last_name") as string,
      email: (formData.get("email") as string) || null,
      phone: (formData.get("phone") as string) || null,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const linkStudentId = formData.get("link_student_id") as string;
  if (linkStudentId) {
    const { data: student } = await supabase
      .from("students")
      .select("id")
      .eq("student_id", Number(linkStudentId))
      .maybeSingle();

    if (student) {
      await supabase.from("parent_students").insert({
        parent_id: parent.id,
        student_id: student.id,
        relation: (formData.get("relation") as string) || null,
      });
    }
  }

  revalidatePath("/parents");
  redirect(`/parents/${parent.id}`);
}

export async function deleteParent(id: string) {
  const supabase = createAdminClient();

  const { error } = await supabase.from("parents").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/parents");
  revalidatePath("/parents/banned");
  redirect("/parents");
}

export async function setParentActive(id: string, active: boolean) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("parents")
    .update({ is_active: active })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/parents");
  revalidatePath("/parents/banned");
  revalidatePath(`/parents/${id}`);
}
