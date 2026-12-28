import { fileSize } from "@/lib/format";

/** Monthly amount Cloudflare R2 includes for free; above it storage is billed. */
const FREE_BYTES = 10 * 1000 ** 3;

export function StorageUsage({ used }: { used: number }) {
  const left = FREE_BYTES - used;
  return (
    <div className="flex flex-col gap-1.5 px-3 text-[13px] text-[#4A5751]">
      <span id="storage-label" className="font-semibold text-ink">
        Tệp trên R2
      </span>
      <meter
        aria-labelledby="storage-label"
        min={0}
        max={FREE_BYTES}
        high={FREE_BYTES * 0.8}
        optimum={0}
        value={used}
        className="h-2.5 w-full"
      >
        {fileSize(used)}
      </meter>
      <span>Đã dùng {fileSize(used)}</span>
      <span>
        {left > 0
          ? `Còn ${fileSize(left)} miễn phí`
          : `Vượt mức miễn phí ${fileSize(-left)}`}
      </span>
    </div>
  );
}
