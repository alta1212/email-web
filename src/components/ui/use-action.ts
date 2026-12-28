"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/types";

const FAILED = "Có lỗi xảy ra, vui lòng thử lại.";

/** Runs a server action while tracking its pending and error state. */
export function useAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function run<Result extends ActionResult>(
    action: () => Promise<Result>,
    onSuccess?: (result: Extract<Result, { ok: true }>) => void,
  ) {
    setError("");
    startTransition(async () => {
      try {
        const result = await action();
        if (isSuccess(result)) onSuccess?.(result);
        else if (!result.ok) setError(result.error);
      } catch {
        setError(FAILED);
      }
    });
  }

  return { pending, error, setError, run };
}

function isSuccess<Result extends ActionResult>(
  result: Result,
): result is Extract<Result, { ok: true }> {
  return result.ok;
}
