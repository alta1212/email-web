export function GeneratedPassword({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  return (
    <div role="status" className="flex flex-col gap-3 text-sm leading-relaxed">
      <p>
        Mật khẩu mới của <strong>{email}</strong>:
      </p>
      <code className="rounded-lg border border-field bg-white px-3.5 py-3 font-mono text-[15px] select-all">
        {password}
      </code>
      <p className="text-muted">
        Hãy sao chép và gửi cho người dùng. Mật khẩu này không hiện lại.
      </p>
    </div>
  );
}
