export function ParentsFilterBar({
  defaults,
  bannedView = false,
}: {
  defaults: { q?: string; year?: string };
  bannedView?: boolean;
}) {
  const action = bannedView ? "/parents/banned" : "/parents";

  return (
    <form
      action={action}
      method="get"
      className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-cyan-100 bg-white p-4 shadow-sm"
    >
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Search (phone, student ID, or student name)
        </label>
        <input
          type="text"
          name="q"
          defaultValue={defaults.q}
          placeholder="e.g. 010..., 12345, or Maher"
          className="w-64 rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Student year
        </label>
        <select
          name="year"
          defaultValue={defaults.year ?? ""}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        >
          <option value="">All</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
        </select>
      </div>

      <button
        type="submit"
        className="rounded-md bg-cyan-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-cyan-700"
      >
        Apply
      </button>
      <a
        href={action}
        className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-cyan-50"
      >
        Reset
      </a>
    </form>
  );
}
