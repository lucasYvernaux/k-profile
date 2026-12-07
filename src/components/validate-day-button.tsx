"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiSend } from "@/shared/lib/api-client";
import { StatusMessage } from "./status-message";

interface ValidateDayButtonProps {
  day: string;
  label: string;
  className?: string;
  /** Defaults to refreshing the server-rendered page. */
  onValidated?: () => void;
}

/** Validates a day after a confirmation: the step cannot be undone. */
export function ValidateDayButton({ day, label, className = "btn-primary self-start", onValidated }: ValidateDayButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function validate() {
    if (!window.confirm("Valider cette journée ? Plus aucune saisie de ce jour ne pourra être modifiée.")) return;
    setPending(true);
    setError(null);
    const response = await apiSend("/api/day-validation", "POST", { date: day });
    setPending(false);
    if (response.ok) {
      if (onValidated) onValidated();
      else router.refresh();
    } else {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Validation impossible, réessaie.");
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button type="button" className={className} onClick={validate} disabled={pending}>
        {pending ? "Validation…" : label}
      </button>
      <StatusMessage message={error} tone="error" />
    </div>
  );
}
