"use client";

import { useOptimistic } from "react";
import { Checkbox } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import { setAutoLoadImagesAction } from "@/server/actions/settings";

export function ImageSetting({ autoLoad }: { autoLoad: boolean }) {
  const [checked, setChecked] = useOptimistic(autoLoad);
  const { pending, error, run } = useAction();

  function change(next: boolean) {
    run(() => {
      setChecked(next);
      return setAutoLoadImagesAction(next);
    });
  }

  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-lg font-bold">Đọc thư</h2>
      <label className="flex min-h-11 items-center gap-2.5 text-sm">
        <Checkbox
          checked={checked}
          disabled={pending}
          aria-describedby="auto-load-images-hint"
          onChange={({ target }) => change(target.checked)}
        />
        Tự động tải ảnh trong email
      </label>
      <p id="auto-load-images-hint" className="text-[13px] text-muted">
        Khi bật, người gửi có thể biết bạn đã mở thư.
      </p>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
