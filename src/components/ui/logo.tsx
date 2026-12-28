export function Logo({ size = 26 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5 text-[17px] font-bold">
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
      >
        <rect x="1" y="5" width="26" height="18" rx="4" fill="#0B5D47" />
        <path
          d="M6 11l8 6 8-6"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>MailPost</span>
    </div>
  );
}
