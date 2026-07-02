"use server";

import * as XLSX from "xlsx";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

function normalizeKey(key: string) {
  return key.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findKey(row: Record<string, unknown>, matches: (key: string) => boolean) {
  return Object.keys(row).find((k) => matches(normalizeKey(k)));
}

export type CourseUploadResult = {
  totalRows: number;
  saved: number;
  invalidRows: { row: number; reason: string }[];
  unmatchedPrerequisites: { row: number; courseCode: string; missing: string[] }[];
};

export async function uploadCourses(formData: FormData): Promise<CourseUploadResult> {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    throw new Error("Please choose a file to upload.");
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { raw: false });

  if (rows.length === 0) {
    throw new Error("The file has no rows.");
  }

  const sample = rows[0];
  const codeKey = findKey(sample, (k) => k.includes("coursecode") || k === "code");
  const nameKey = findKey(sample, (k) => k.includes("coursename") || k === "name");
  const yearKey = findKey(sample, (k) => k.includes("year"));
  const termKey = findKey(sample, (k) => k.includes("term"));
  const trackKey = findKey(sample, (k) => k.includes("track"));
  const prereqKey = findKey(sample, (k) => k.includes("prerequisite") || k.includes("prereq"));
  const creditKey = findKey(sample, (k) => k.includes("credit"));
  const lecKey = findKey(sample, (k) => k.includes("lec"));
  const tutKey = findKey(sample, (k) => k.includes("tut"));
  const labKey = findKey(sample, (k) => k.includes("lab"));

  if (!codeKey) {
    throw new Error("Could not find a course code column in the file.");
  }
  if (!nameKey) {
    throw new Error("Could not find a course name column in the file.");
  }

  const invalidRows: CourseUploadResult["invalidRows"] = [];
  const parsedRows: {
    row: number;
    courseCode: string;
    name: string;
    universityYear: number | null;
    term: string | null;
    track: string | null;
    creditHours: number | null;
    lecHours: number | null;
    tutHours: number | null;
    labHours: number | null;
    prerequisiteCodes: string[];
  }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    const courseCode = String(row[codeKey] ?? "").trim();
    if (!courseCode) continue;

    const name = String(row[nameKey] ?? "").trim();
    if (!name) {
      invalidRows.push({ row: rowNum, reason: "Missing course name" });
      continue;
    }

    const yearRaw = yearKey ? String(row[yearKey] ?? "").trim() : "";
    const term = termKey ? String(row[termKey] ?? "").trim() || null : null;
    const track = trackKey ? String(row[trackKey] ?? "").trim().toUpperCase() || null : null;
    const creditRaw = creditKey ? String(row[creditKey] ?? "").trim() : "";
    const lecRaw = lecKey ? String(row[lecKey] ?? "").trim() : "";
    const tutRaw = tutKey ? String(row[tutKey] ?? "").trim() : "";
    const labRaw = labKey ? String(row[labKey] ?? "").trim() : "";

    const prerequisiteCodes = prereqKey
      ? String(row[prereqKey] ?? "")
          .split(/[,;|]/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    parsedRows.push({
      row: rowNum,
      courseCode,
      name,
      universityYear: yearRaw ? Number(yearRaw) : null,
      term,
      track,
      creditHours: creditRaw ? Number(creditRaw) : null,
      lecHours: lecRaw ? Number(lecRaw) : null,
      tutHours: tutRaw ? Number(tutRaw) : null,
      labHours: labRaw ? Number(labRaw) : null,
      prerequisiteCodes,
    });
  }

  if (parsedRows.length === 0) {
    throw new Error("No valid rows with a course code were found.");
  }

  const supabase = createAdminClient();

  const { error: upsertError } = await supabase.from("courses").upsert(
    parsedRows.map((r) => ({
      course_code: r.courseCode,
      name: r.name,
      university_year: r.universityYear,
      term: r.term,
      track: r.track,
      credit_hours: r.creditHours,
      lec_hours: r.lecHours,
      tut_hours: r.tutHours,
      lab_hours: r.labHours,
    })),
    { onConflict: "course_code" }
  );
  if (upsertError) {
    throw new Error(upsertError.message);
  }

  const { data: allCourses, error: fetchError } = await supabase.from("courses").select("course_code");
  if (fetchError) {
    throw new Error(fetchError.message);
  }
  const validCodes = new Set((allCourses ?? []).map((c) => c.course_code));

  const uploadedCodes = parsedRows.map((r) => r.courseCode);
  const { error: clearError } = await supabase
    .from("course_prerequisites")
    .delete()
    .in("course_code", uploadedCodes);
  if (clearError) {
    throw new Error(clearError.message);
  }

  const unmatchedPrerequisites: CourseUploadResult["unmatchedPrerequisites"] = [];
  const prereqRows: { course_code: string; prerequisite_code: string }[] = [];

  for (const r of parsedRows) {
    if (r.prerequisiteCodes.length === 0) continue;
    const missing: string[] = [];
    for (const code of r.prerequisiteCodes) {
      if (validCodes.has(code)) {
        prereqRows.push({ course_code: r.courseCode, prerequisite_code: code });
      } else {
        missing.push(code);
      }
    }
    if (missing.length > 0) {
      unmatchedPrerequisites.push({ row: r.row, courseCode: r.courseCode, missing });
    }
  }

  if (prereqRows.length > 0) {
    const { error: prereqError } = await supabase.from("course_prerequisites").insert(prereqRows);
    if (prereqError) {
      throw new Error(prereqError.message);
    }
  }

  revalidatePath("/courses");

  return {
    totalRows: parsedRows.length,
    saved: parsedRows.length,
    invalidRows,
    unmatchedPrerequisites,
  };
}
