import { Button } from "@/components/ui/button";
import type { CloudflareKeyRow } from "@/lib/types";

type KeyListProps = {
  keys: CloudflareKeyRow[];
  pending: boolean;
  onDelete: (id: string) => void;
};

export function KeyList({ keys, pending, onDelete }: KeyListProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Key Cloudflare đã kết nối</h2>
      {keys.length === 0 && (
        <p className="text-[15px] leading-relaxed">
          Chưa có key nào. Thêm API token để lấy danh sách domain.
        </p>
      )}
      {keys.map((key) => (
        <div
          key={key.id}
          className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-[10px] border border-line-strong px-4.5 py-4"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-[15px] font-semibold">{key.name}</span>
            <span className="font-mono text-[13px] text-muted">
              ••••••••••••{key.last4}
            </span>
          </div>
          <span className="text-sm text-brand">{key.domainCount} domain</span>
          <Button
            variant="danger"
            disabled={pending}
            onClick={() => onDelete(key.id)}
          >
            Gỡ key
          </Button>
        </div>
      ))}
    </section>
  );
}
