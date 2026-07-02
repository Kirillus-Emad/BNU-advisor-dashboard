"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

function readCourseFields(formData: FormData) {
  const yearRaw = formData.get("university_year") as string;
  const creditRaw = formData.get("credit_hours") as string;
  const lecRaw = formData.get("lec_hours") as string;
  const tutRaw = formData.get("tut_hours") as string;
  const labRaw = formData.get("lab_hours") as string;

  return {
    name: (formData.get("name") as string)?.trim(),
    university_year: yearRaw ? Number(yearRaw) : null,
    term: (formData.get("term") as string)?.trim() || null,
    track: (formData.get("track") as string) || null,
    credit_hours: creditRaw ? Number(creditRaw) : null,
    lec_hours: lecRaw ? Number(lecRaw) : null,
    tut_hours: tutRaw ? Number(tutRaw) : null,
    lab_hours: labRaw ? Number(labRaw) : null,
  };
}

async function setPrerequisites(courseCode: string, prerequisites: string[]) {
  const supabase = createAdminClient();

  const { error: deleteError } = await supabase
    .from("course_prerequisites")
    .delete()
    .eq("course_code", courseCode);
  if (deleteError) throw new Error(deleteError.message);

  if (prerequisites.length === 0) return;

  const { error: insertError } = await supabase
    .from("course_prerequisites")
    .insert(prerequisites.map((code) => ({ course_code: courseCode, prerequisite_code: code })));
  if (insertError) throw new Error(insertError.message);
}

export async function createCourse(formData: FormData) {
  const supabase = createAdminClient();

  const courseCode = (formData.get("course_code") as string)?.trim();
  if (!courseCode) {
    throw new Error("Course code is required.");
  }

  const prerequisites = formData.getAll("prerequisites") as string[];

  const { error } = await supabase.from("courses").insert({
    course_code: courseCode,
    ...readCourseFields(formData),
  });

  if (error) {
    throw new Error(error.message);
  }

  await setPrerequisites(courseCode, prerequisites);

  revalidatePath("/courses");
  redirect(`/courses/${encodeURIComponent(courseCode)}`);
}

export async function updateCourse(courseCode: string, formData: FormData) {
  const supabase = createAdminClient();

  const prerequisites = formData.getAll("prerequisites") as string[];

  const { error } = await supabase
    .from("courses")
    .update(readCourseFields(formData))
    .eq("course_code", courseCode);

  if (error) {
    throw new Error(error.message);
  }

  await setPrerequisites(courseCode, prerequisites);

  revalidatePath(`/courses/${encodeURIComponent(courseCode)}`);
  revalidatePath("/courses");
}

export async function deleteCourse(courseCode: string) {
  const supabase = createAdminClient();

  const { error } = await supabase.from("courses").delete().eq("course_code", courseCode);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/courses");
  redirect("/courses");
}
