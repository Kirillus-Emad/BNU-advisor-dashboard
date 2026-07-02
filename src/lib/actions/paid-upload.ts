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

export type UploadPaidResult = {
  totalRows: number;
  matched: number;
  redundant: { row: number; studentId: number; dbId: number }[];
  unmatched: { row: number; studentId: string; data: Record<string, unknown> }[];
  invalidStatus: { row: number; studentId: string; value: string }[];
};

export async function uploadPaidStudents(formData: FormData): Promise<UploadPaidResult> {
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

  const idKey = findKey(rows[0], (k) => k.includes("studentid") || k === "id");
  const statusKey = findKey(rows[0], (k) => k.includes("paid") || k.includes("status"));

  if (!idKey) {
    throw new Error("Could not find a student ID column in the file.");
  }
  if (!statusKey) {
    throw new Error("Could not find a paid status column in the file.");
  }

  const parsed = rows
    .map((row, i) => {
      const studentIdRaw = String(row[idKey] ?? "").trim();
      const studentIdNum = Number(studentIdRaw);
      const statusRaw = String(row[statusKey] ?? "").trim().toLowerCase();

      let paid: boolean | null;
      if (statusRaw === "true") paid = true;
      else if (statusRaw === "false") paid = false;
      else paid = null;

      return {
        row: i + 2,
        studentIdRaw,
        studentId: studentIdRaw && Number.isFinite(studentIdNum) && studentIdNum > 0 ? studentIdNum : null,
        paid,
        statusRaw,
        data: row,
      };
    })
    .filter((r) => r.studentIdRaw !== "");

  if (parsed.length === 0) {
    throw new Error("No rows with a student ID were found.");
  }

  const supabase = createAdminClient();
  const { data: students, error } = await supabase.from("students").select("id, student_id, paid");
  if (error) throw new Error(error.message);

  const byStudentId = new Map(
    (students ?? []).filter((s) => s.student_id !== null).map((s) => [s.student_id as number, s])
  );

  let matched = 0;
  const redundant: UploadPaidResult["redundant"] = [];
  const unmatched: UploadPaidResult["unmatched"] = [];
  const invalidStatus: UploadPaidResult["invalidStatus"] = [];

  for (const r of parsed) {
    if (r.paid === null) {
      invalidStatus.push({ row: r.row, studentId: r.studentIdRaw, value: r.statusRaw });
      continue;
    }

    const student = r.studentId !== null ? byStudentId.get(r.studentId) : undefined;
    if (!student) {
      unmatched.push({ row: r.row, studentId: r.studentIdRaw, data: r.data });
      continue;
    }

    if (r.paid && student.paid) {
      redundant.push({ row: r.row, studentId: r.studentId as number, dbId: student.id });
      continue;
    }

    const { error: updateError } = await supabase
      .from("students")
      .update({ paid: r.paid })
      .eq("id", student.id);

    if (updateError) throw new Error(updateError.message);
    matched++;
  }

  revalidatePath("/students");

  return {
    totalRows: parsed.length,
    matched,
    redundant,
    unmatched,
    invalidStatus,
  };
}

export async function resetAllPaid() {
  const supabase = createAdminClient();

  const { error } = await supabase.from("students").update({ paid: false }).neq("id", 0);
  if (error) throw new Error(error.message);

  revalidatePath("/students");
}
