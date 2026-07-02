export function StudentsFilterBar({
  defaults,
  bannedView = false,
}: {
  defaults: {
    q?: string;
    year?: string;
    track?: string;
    gpaMin?: string;
    gpaMax?: string;
    paid?: string;
  };
  bannedView?: boolean;
}) {
  const action = bannedView ? "/students/banned" : "/students";

  return (
    <form
      action={action}
      method="get"
      className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-cyan-100 bg-white p-4 shadow-sm"
    >
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Search (name or student ID)
        </label>
        <input
          type="text"
          name="q"
          defaultValue={defaults.q}
          placeholder="e.g. Maher or 12345"
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Year</label>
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

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Track</label>
        <select
          name="track"
          defaultValue={defaults.track ?? ""}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        >
          <option value="">All</option>
          <option value="GEN">GEN</option>
          <option value="SAD">SAD</option>
          <option value="AIM">AIM</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">GPA min</label>
        <input
          type="number"
          step="0.01"
          name="gpaMin"
          defaultValue={defaults.gpaMin}
          className="w-24 rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">GPA max</label>
        <input
          type="number"
          step="0.01"
          name="gpaMax"
          defaultValue={defaults.gpaMax}
          className="w-24 rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Paid</label>
        <select
          name="paid"
          defaultValue={defaults.paid ?? ""}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        >
          <option value="">All</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Not paid</option>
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
