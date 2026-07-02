type StudentRow = {
  university_year: number | null;
  track: string | null;
  gpa: number | null;
  first_name: string | null;
  last_name: string | null;
  student_id: number | null;
  paid?: boolean | null;
};

export type StudentSearchParams = {
  q?: string;
  year?: string;
  track?: string;
  gpaMin?: string;
  gpaMax?: string;
  paid?: string;
};

export function filterStudents<T extends StudentRow>(
  students: T[],
  params: StudentSearchParams
): T[] {
  const q = params.q?.trim().toLowerCase();
  const year = params.year ? Number(params.year) : null;
  const track = params.track || null;
  const gpaMin = params.gpaMin ? Number(params.gpaMin) : null;
  const gpaMax = params.gpaMax ? Number(params.gpaMax) : null;
  const paid = params.paid || null;

  return students.filter((s) => {
    if (q) {
      const fullName = `${s.first_name ?? ""} ${s.last_name ?? ""}`.toLowerCase();
      const matchesName = fullName.includes(q);
      const matchesId = s.student_id !== null && String(s.student_id).includes(q);
      if (!matchesName && !matchesId) return false;
    }

    if (year !== null && s.university_year !== year) return false;

    if (track) {
      const isGen = s.university_year !== null && s.university_year <= 2;
      if (track === "GEN") {
        if (!isGen) return false;
      } else {
        if (isGen || s.track !== track) return false;
      }
    }

    if (gpaMin !== null && (s.gpa === null || s.gpa < gpaMin)) return false;
    if (gpaMax !== null && (s.gpa === null || s.gpa > gpaMax)) return false;

    if (paid === "paid" && !s.paid) return false;
    if (paid === "unpaid" && s.paid) return false;

    return true;
  });
}
