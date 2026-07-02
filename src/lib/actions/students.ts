"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

export async function updateStudent(id: number, formData: FormData) {
  const supabase = createAdminClient();

  const gpaRaw = formData.get("gpa") as string;
  const yearRaw = formData.get("university_year") as string;
  const hoursRaw = formData.get("total_hours_earned") as string;

  const { error } = await supabase
    .from("students")
    .update({
      first_name: formData.get("first_name") as string,
      last_name: formData.get("last_name") as string,
      email: formData.get("email") as string,
      track: formData.get("track") as string,
      current_term: formData.get("current_term") as string,
      university_year: yearRaw ? Number(yearRaw) : null,
      gpa: gpaRaw ? Number(gpaRaw) : null,
      total_hours_earned: hoursRaw ? Number(hoursRaw) : null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/students/${id}`);
  revalidatePath("/students");
}

export async function createStudent(formData: FormData) {
  const supabase = createAdminClient();

  const studentIdRaw = formData.get("student_id") as string;
  const yearRaw = formData.get("university_year") as string;
  const gpaRaw = formData.get("gpa") as string;
  const hoursRaw = formData.get("total_hours_earned") as string;

  const { data, error } = await supabase
    .from("students")
    .insert({
      student_id: studentIdRaw ? Number(studentIdRaw) : null,
      first_name: formData.get("first_name") as string,
      last_name: formData.get("last_name") as string,
      email: formData.get("email") as string,
      track: (formData.get("track") as string) || null,
      current_term: (formData.get("current_term") as string) || null,
      university_year: yearRaw ? Number(yearRaw) : null,
      gpa: gpaRaw ? Number(gpaRaw) : null,
      total_hours_earned: hoursRaw ? Number(hoursRaw) : null,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/students");
  redirect(`/students/${data.id}`);
}

export async function deleteStudent(id: number) {
  const supabase = createAdminClient();

  const { error } = await supabase.from("students").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/students");
  revalidatePath("/students/banned");
  redirect("/students");
}

export async function setStudentActive(id: number, active: boolean) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("students")
    .update({ is_active: active })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  const { data: links } = await supabase
    .from("parent_students")
    .select("parent_id")
    .eq("student_id", id);

  const parentIds = (links ?? []).map((l) => l.parent_id);

  for (const parentId of parentIds) {
    if (active) {
      await supabase.from("parents").update({ is_active: true }).eq("id", parentId);
      continue;
    }

    const { data: siblingLinks } = await supabase
      .from("parent_students")
      .select("student_id")
      .eq("parent_id", parentId);

    const siblingIds = (siblingLinks ?? []).map((l) => l.student_id).filter((sid) => sid !== id);

    let hasActiveSibling = false;
    if (siblingIds.length > 0) {
      const { data: siblings } = await supabase
        .from("students")
        .select("is_active")
        .in("id", siblingIds);
      hasActiveSibling = (siblings ?? []).some((s) => s.is_active);
    }

    if (!hasActiveSibling) {
      await supabase.from("parents").update({ is_active: false }).eq("id", parentId);
    }
  }

  revalidatePath("/students");
  revalidatePath("/students/banned");
  revalidatePath(`/students/${id}`);
  revalidatePath("/parents");
  revalidatePath("/parents/banned");
}
