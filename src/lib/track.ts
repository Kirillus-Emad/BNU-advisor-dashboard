export function displayTrack(student: { university_year: number | null; track: string | null }) {
  if (student.university_year !== null && student.university_year <= 2) {
    return "GEN";
  }
  return student.track ?? "—";
}
