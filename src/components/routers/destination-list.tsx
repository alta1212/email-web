"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import type { DestinationRow } from "@/lib/types";
import {
  requestVerificationAction,
  syncDestinationsAction,
} from "@/server/actions/routers";

export function DestinationList({
  destinations,
  connected,
}: {
  destinations: DestinationRow[];
  connected: boolean;
}) {
  const [email, setEmail] = useState("");
  const { pending, error, run } = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    run(
      () => requestVerificationAction(email),
      () => setEmail(""),
    );
  }

  return (
    <section className="mt-3 flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold">Địa chỉ đích</h2>
        <p className="text-sm leading-relaxed text-muted">
          Cloudflare chỉ chuyển thư tới địa chỉ đã bấm link xác minh.
        </p>
      </div>
      <ul>
        {destinations.map((destination) => (
          <li
            key={destination.id}
            className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line-soft text-sm"
          >
            <span className="font-medium wrap-anywhere">
              {destination.email}
            </span>
            <span className="flex items-center gap-3.5">
              <span
                className={destination.verified ? "text-brand" : "text-warning"}
              >
                {destination.verified ? "Đã xác minh" : "Chờ xác minh"}
              </span>
              {!destination.verified && (
                <Button
                  variant="soft"
                  disabled={pending || !connected}
                  onClick={() =>
                    run(() => requestVerificationAction(destination.email))
                  }
                >
                  Gửi lại
                </Button>
              )}
            </span>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <TextInput
          type="email"
          name="destination"
          autoComplete="off"
          required
          aria-label="Địa chỉ đích mới"
          placeholder="email@cua-ban.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="max-w-90 flex-[1_1_220px]"
        />
        <Button type="submit" variant="soft" disabled={pending || !connected}>
          Thêm và gửi thư xác minh
        </Button>
        <Button
          variant="neutral"
          disabled={pending || !connected}
          onClick={() => run(syncDestinationsAction)}
        >
          Cập nhật trạng thái
        </Button>
      </form>
      {!connected && (
        <p className="text-[13px] text-warning">
          Thêm key Cloudflare ở trang Domain để dùng phần này.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
