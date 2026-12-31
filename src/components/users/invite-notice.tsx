export function InviteNotice({
  email,
  sent,
}: {
  email: string;
  sent: boolean;
}) {
  return (
    <div role="status" className="flex flex-col gap-3 text-sm leading-relaxed">
      {sent ? (
        <p>
          Đã tạo user và gửi link tạo mật khẩu tới{" "}
          <strong className="wrap-anywhere">{email}</strong>.
        </p>
      ) : (
        <p className="text-warning">
          Đã tạo user, nhưng chưa rõ email tới{" "}
          <strong className="wrap-anywhere">{email}</strong> đã gửi được hay
          chưa. Hãy kiểm tra trên Resend.
        </p>
      )}
      <p className="text-muted">
        Link dùng được trong 3 ngày. Nếu không nhận được hoặc link hết hạn, user
        bấm “Quên mật khẩu?” ở trang đăng nhập để lấy link mới.
      </p>
    </div>
  );
}
