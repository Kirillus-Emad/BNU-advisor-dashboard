"use client";

import { useState } from "react";

export function ConfirmButton({
  action,
  confirmText,
  label,
  variant = "default",
}: {
  action: () => Promise<void>;
  confirmText: string;
  label: string;
  variant?: "default" | "danger";
}) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (!window.confirm(confirmText)) return;
    setLoading(true);
    try {
      await action();
    } finally {
      setLoading(false);
    }
  }

  const colors =
    variant === "danger"
      ? "text-red-600 hover:bg-red-50"
      : "text-gray-700 hover:bg-cyan-50";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={`rounded-md px-2 py-1 text-xs font-medium ${colors} disabled:opacity-50`}
    >
      {loading ? "..." : label}
    </button>
  );
}
