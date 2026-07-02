"use client";

import { useMemo, useState } from "react";

type CourseOption = { course_code: string; name: string | null };

export function PrerequisitePicker({
  allCourses,
  excludeCode,
  defaultSelected = [],
}: {
  allCourses: CourseOption[];
  excludeCode?: string;
  defaultSelected?: string[];
}) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set(defaultSelected));

  const options = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCourses
      .filter((c) => c.course_code !== excludeCode)
      .filter(
        (c) =>
          !q ||
          (c.name ?? "").toLowerCase().includes(q) ||
          c.course_code.toLowerCase().includes(q)
      );
  }, [allCourses, search, excludeCode]);

  function toggle(code: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  return (
    <div className="col-span-full">
      <label className="mb-1 block text-sm font-medium text-gray-700">Prerequisites</label>
      <input
        type="text"
        placeholder="Search courses by name or code..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
      />
      <div className="max-h-48 overflow-auto rounded-md border border-gray-200 p-2">
        {options.length === 0 && <p className="text-xs text-gray-500">No courses found.</p>}
        {options.map((c) => (
          <label key={c.course_code} className="flex items-center gap-2 py-1 text-sm text-gray-700">
            <input
              type="checkbox"
              name="prerequisites"
              value={c.course_code}
              checked={selected.has(c.course_code)}
              onChange={() => toggle(c.course_code)}
            />
            <span className="font-medium">{c.course_code}</span>
            <span className="text-gray-500">{c.name}</span>
          </label>
        ))}
      </div>
      {selected.size > 0 && (
        <p className="mt-2 text-xs text-gray-500">Selected: {Array.from(selected).join(", ")}</p>
      )}
    </div>
  );
}
