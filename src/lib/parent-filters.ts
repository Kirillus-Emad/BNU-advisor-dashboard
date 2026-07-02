type LinkedStudent = {
  student_id: number | null;
  university_year: number | null;
  first_name: string | null;
  last_name: string | null;
};

type ParentRow = {
  phone: string | null;
  links: LinkedStudent[];
};

export type ParentSearchParams = {
  q?: string;
  year?: string;
};

export function filterParents<T extends ParentRow>(
  parents: T[],
  params: ParentSearchParams
): T[] {
  const q = params.q?.trim().toLowerCase();
  const year = params.year ? Number(params.year) : null;

  return parents.filter((p) => {
    if (year !== null) {
      const hasYear = p.links.some((l) => l.university_year === year);
      if (!hasYear) return false;
    }

    if (q) {
      const matchesPhone = (p.phone ?? "").toLowerCase().includes(q);
      const matchesStudent = p.links.some((l) => {
        const fullName = `${l.first_name ?? ""} ${l.last_name ?? ""}`.toLowerCase();
        const matchesId = l.student_id !== null && String(l.student_id).includes(q);
        return fullName.includes(q) || matchesId;
      });
      if (!matchesPhone && !matchesStudent) return false;
    }

    return true;
  });
}
