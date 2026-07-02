"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadCourses, type CourseUploadResult } from "@/lib/actions/course-upload";

export function CourseUploadForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CourseUploadResult | null>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await uploadCourses(formData);
      setResult(res);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to process file");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <form
        action={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-cyan-100 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Excel file</label>
          <input
            type="file"
            name="file"
            accept=".xlsx,.xls,.csv"
            required
            className="block w-full text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-cyan-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-cyan-700"
          />
          <p className="mt-1 text-xs text-gray-500">
            Expected columns: course code, course name, year, term, track, prerequisites
            (comma-separated course codes), credit, Lec/Tut/Lab hours. Existing course codes are
            updated in place.
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Upload courses"}
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-4 flex flex-col gap-4">
          <div className="rounded-md bg-cyan-50 p-3 text-sm text-gray-700">
            Processed {result.totalRows} row(s), saved {result.saved} course(s).
          </div>

          {result.invalidRows.length > 0 && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm">
              <p className="font-medium text-red-800">
                {result.invalidRows.length} row(s) were skipped:
              </p>
              <ul className="mt-2 list-inside list-disc text-xs text-red-700">
                {result.invalidRows.map((r) => (
                  <li key={r.row}>
                    Row {r.row}: {r.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.unmatchedPrerequisites.length > 0 && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm">
              <p className="font-medium text-amber-800">
                {result.unmatchedPrerequisites.length} row(s) referenced prerequisite codes that
                don&apos;t exist:
              </p>
              <ul className="mt-2 list-inside list-disc text-xs text-amber-700">
                {result.unmatchedPrerequisites.map((r) => (
                  <li key={r.row}>
                    Row {r.row} ({r.courseCode}): {r.missing.join(", ")}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
