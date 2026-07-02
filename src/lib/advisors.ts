import { createAdminClient } from "@/lib/supabase/admin";

export type Advisor = { id: string; full_name: string | null; email: string | null };
export type AdvisorMap = Map<string, Advisor>;

export async function getAdvisorMap(): Promise<AdvisorMap> {
  const supabase = createAdminClient();

  const [{ data: advisors }, { data: assignments }] = await Promise.all([
    supabase.from("advisors").select("id, full_name, email"),
    supabase.from("track_advisors").select("track, university_year, advisor_id"),
  ]);

  const advisorById = new Map((advisors ?? []).map((a) => [a.id, a]));

  const map: AdvisorMap = new Map();
  for (const a of assignments ?? []) {
    const advisor = advisorById.get(a.advisor_id);
    if (advisor) {
      map.set(`${a.track}-${a.university_year}`, advisor);
    }
  }
  return map;
}

export function findAdvisor(
  map: AdvisorMap,
  student: { university_year: number | null; track: string | null }
): Advisor | null {
  if (student.university_year === null || !student.track) return null;
  return map.get(`${student.track}-${student.university_year}`) ?? null;
}
