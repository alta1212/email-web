import { fileSize } from "@/lib/format";
import type { StorageOverview } from "@/lib/types";

/** Monthly amount Cloudflare R2 includes for free; above it storage is billed. */
const FREE_BYTES = 10 * 1000 ** 3;

export function StorageUsage({ storage }: { storage: StorageOverview }) {
  const { bucket, used, fileCount, waitingCount } = storage;
  const left = FREE_BYTES - used;
  const details = [
    ["Bucket", bucket],
    ["Số tệp trên R2", fileCount.toLocaleString("vi-VN")],
    ["Tệp đang chờ chuyển lên", waitingCount.toLocaleString("vi-VN")],
  ];
  return (
    <div className="flex max-w-[560px] flex-col gap-6">
      <section className="flex flex-col gap-2 rounded-[10px] border border-line-strong px-4.5 py-4">
        <h2 id="storage-label" className="text-[15px] font-semibold">
          Dung lượng
        </h2>
        <meter
          aria-labelledby="storage-label"
          min={0}
          max={FREE_BYTES}
          high={FREE_BYTES * 0.8}
          optimum={0}
          value={used}
          className="h-3 w-full"
        >
          {fileSize(used)}
        </meter>
        <div className="flex flex-wrap justify-between gap-x-4 text-sm">
          <span>Đã dùng {fileSize(used)}</span>
          <span className={left > 0 ? "text-muted" : "text-danger"}>
            {left > 0
              ? `Còn ${fileSize(left)} miễn phí`
              : `Vượt mức miễn phí ${fileSize(-left)}`}
          </span>
        </div>
      </section>
      <dl className="flex flex-col text-sm">
        {details.map(([label, value]) => (
          <div
            key={label}
            className="flex min-h-11 items-center justify-between gap-4 border-b border-line-soft"
          >
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[13px] leading-relaxed text-muted">
        Chỉ tính tệp của MailPost. Mức 10 GB miễn phí dùng chung cho mọi bucket
        trong tài khoản Cloudflare; vượt mức thì Cloudflare tính phí.
      </p>
    </div>
  );
}
