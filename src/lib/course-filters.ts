type CourseRow = {
  course_code: string;
  name: string | null;
  university_year: number | null;
  track: string | null;
};

export type CourseSearchParams = {
  q?: string;
  year?: string;
  track?: string;
};

export function filterCourses<T extends CourseRow>(courses: T[], params: CourseSearchParams): T[] {
  const q = params.q?.trim().toLowerCase();
  const year = params.year ? Number(params.year) : null;
  const track = params.track || null;

  return courses.filter((c) => {
    if (q) {
      const matchesName = (c.name ?? "").toLowerCase().includes(q);
      const matchesCode = c.course_code.toLowerCase().includes(q);
      if (!matchesName && !matchesCode) return false;
    }

    if (year !== null && c.university_year !== year) return false;
    if (track && c.track !== track) return false;

    return true;
  });
}
