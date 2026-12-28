const ROUTES = [
  { address: "lienhe@tramthu.dev", y: 50, color: "#86B8FF", path: "M232 50 C 370 50 370 214 492 214" },
  { address: "hoadon@tramthu.dev", y: 135, color: "#86B8FF", path: "M232 135 C 350 135 370 218 492 218" },
  { address: "donhang@banhmi.shop", y: 220, color: "#FFB26B", path: "M232 220 L 492 222" },
  { address: "chao@gocnho.vn", y: 305, color: "#D0ABFF", path: "M232 305 C 350 305 370 226 492 226" },
  { address: "sale@quatang.store", y: 390, color: "#FF9DC0", path: "M232 390 C 370 390 370 230 492 230" },
];

export function LoginIllustration() {
  return (
    <section
      aria-label="Minh họa"
      className="flex min-w-0 flex-[1.3_1_460px] flex-col justify-center gap-6 bg-brand-deep px-10 py-12 text-white"
    >
      <svg
        role="img"
        aria-label="Thư từ nhiều địa chỉ trên nhiều domain đi về cùng một hộp thư"
        viewBox="0 0 640 440"
        className="mx-auto h-auto w-full max-w-[700px]"
      >
        {ROUTES.map(({ address, y, color, path }) => (
          <g key={address} strokeWidth="4" strokeLinecap="round">
            <path d={path} fill="none" stroke={color} />
            <circle cx="226" cy={y} r="7" fill="#0E3A2E" stroke={color} />
            <text
              x="206"
              y={y + 6}
              fill="#FFFFFF"
              strokeWidth="0"
              fontSize="17"
              fontWeight="500"
              textAnchor="end"
            >
              {address}
            </text>
          </g>
        ))}
        <rect x="488" y="172" width="136" height="100" rx="14" fill="#FFFFFF" />
        <path
          d="M512 200l44 32 44-32"
          fill="none"
          stroke="#0B5D47"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h2 className="mx-auto w-full max-w-[700px] text-[28px] leading-[1.35] font-semibold tracking-[-0.01em]">
        Thư của mọi domain, về một chỗ.
      </h2>
    </section>
  );
}
