"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { uploadPaidStudents, type UploadPaidResult } from "@/lib/actions/paid-upload";

export function PaidUploadForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadPaidResult | null>(null);
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    setResult(null);
    setExpandedRow(null);
    try {
      const res = await uploadPaidStudents(formData);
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
            Expected columns: student ID, paid status (values must be True or False). Matching
            students marked True will be flagged as paid.
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Upload and match"}
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-4 flex flex-col gap-4">
          <div className="rounded-md bg-cyan-50 p-3 text-sm text-gray-700">
            Processed {result.totalRows} row(s), updated {result.matched} student(s).
          </div>

          {result.redundant.length > 0 && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm">
              <p className="font-medium text-amber-800">
                {result.redundant.length} ID(s) were already marked paid before (skipped as
                redundant). Click one to view the student:
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {result.redundant.map((r) => (
                  <li key={r.row}>
                    <Link
                      href={`/students/${r.dbId}`}
                      className="rounded-md bg-white px-2 py-1 text-xs font-medium text-amber-700 underline hover:bg-amber-100"
                    >
                      Row {r.row}: {r.studentId}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.unmatched.length > 0 && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm">
              <p className="font-medium text-red-800">
                {result.unmatched.length} ID(s) from the file were not found in the student
                database. Click one to see that row&apos;s data:
              </p>
              <ul className="mt-2 flex flex-col gap-1">
                {result.unmatched.map((u) => (
                  <li key={u.row}>
                    <button
                      type="button"
                      onClick={() => setExpandedRow(expandedRow === u.row ? null : u.row)}
                      className="rounded-md bg-white px-2 py-1 text-xs font-medium text-red-700 underline hover:bg-red-100"
                    >
                      Row {u.row}: {u.studentId || "(empty)"}
                    </button>
                    {expandedRow === u.row && (
                      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-md bg-white p-2 text-xs text-gray-700">
                        {Object.entries(u.data).map(([key, value]) => (
                          <Fragment key={key}>
                            <dt className="font-medium text-gray-500">{key}</dt>
                            <dd>{String(value ?? "")}</dd>
                          </Fragment>
                        ))}
                      </dl>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.invalidStatus.length > 0 && (
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm">
              <p className="font-medium text-gray-700">
                {result.invalidStatus.length} row(s) had a paid status that wasn&apos;t True or
                False and were skipped:
              </p>
              <ul className="mt-2 list-inside list-disc text-xs text-gray-600">
                {result.invalidStatus.map((s) => (
                  <li key={s.row}>
                    Row {s.row} (ID {s.studentId || "(empty)"}): got &quot;{s.value}&quot;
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
