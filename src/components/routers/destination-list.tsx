"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import type { DestinationRow } from "@/lib/types";
import { addDestinationAction } from "@/server/actions/routers";

export function DestinationList({
  destinations,
}: {
  destinations: DestinationRow[];
}) {
  const [email, setEmail] = useState("");
  const { pending, error, run } = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    run(
      () => addDestinationAction(email),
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
            <span
              className={destination.verified ? "text-brand" : "text-warning"}
            >
              {destination.verified ? "Đã xác minh" : "Chờ xác minh"}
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
        <Button type="submit" variant="soft" disabled={pending}>
          Thêm địa chỉ
        </Button>
      </form>
      <p className="text-[13px] text-muted">
        Chưa nối Cloudflare nên hệ thống chưa gửi được thư xác minh.
      </p>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
