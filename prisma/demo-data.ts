import type { DeliveryStatus, MxStatus, RouterAction } from "../src/generated/prisma/enums";

export const DESTINATIONS = [
  { email: "admin.tramthu@gmail.com", verified: true },
  { email: "ketoan.tramthu@gmail.com", verified: true },
  { email: "mai.gocnho@gmail.com", verified: false },
];
const [ME, ACCOUNTANT, MAI] = DESTINATIONS.map(({ email }) => email);

export const DOMAINS: { name: string; color: string; mxStatus: MxStatus; isManaged: boolean }[] = [
  { name: "tramthu.dev", color: "#2563C9", mxStatus: "ACTIVE", isManaged: true },
  { name: "banhmi.shop", color: "#C45A00", mxStatus: "ACTIVE", isManaged: true },
  { name: "gocnho.vn", color: "#8440C4", mxStatus: "ACTIVE", isManaged: true },
  { name: "quatang.store", color: "#C02667", mxStatus: "ACTIVE", isManaged: true },
  { name: "lopve.art", color: "#0E7C86", mxStatus: "MISSING", isManaged: false },
  { name: "thungiay.app", color: "#6B7A12", mxStatus: "OTHER_PROVIDER", isManaged: false },
];

export const ROUTERS: {
  address: string;
  action: RouterAction;
  to: string[];
  weekly: number;
  enabled?: boolean;
}[] = [
  { address: "lienhe@tramthu.dev", action: "FORWARD", to: [ME], weekly: 38 },
  { address: "hoadon@tramthu.dev", action: "STORE", to: [], weekly: 12 },
  { address: "donhang@banhmi.shop", action: "FORWARD", to: [ME], weekly: 64 },
  { address: "hoadon@banhmi.shop", action: "FORWARD", to: [ME, ACCOUNTANT], weekly: 9 },
  { address: "*@banhmi.shop", action: "DROP", to: [], weekly: 121 },
  { address: "chao@gocnho.vn", action: "FORWARD", to: [MAI], weekly: 17 },
  { address: "sale@quatang.store", action: "FORWARD", to: [ME], weekly: 26 },
  { address: "admin@quatang.store", action: "FORWARD", to: [ME], weekly: 3, enabled: false },
];

export const USERS = [
  { name: "Mai Phương", email: "mai@gocnho.vn", domains: ["banhmi.shop", "gocnho.vn"] },
  { name: "Quang Huy", email: "huy@banhmi.shop", domains: ["banhmi.shop"] },
  { name: "Thảo Vy", email: "vy@quatang.store", domains: ["quatang.store"] },
  { name: "Đức Long", email: "long@tramthu.dev", domains: [] },
];

export const EMAILS: {
  from: string;
  fromAddress: string;
  to: string;
  subject: string;
  hoursAgo: number;
  status: DeliveryStatus;
  unread?: boolean;
  body: string[];
  file?: { name: string; kb: number };
}[] = [
  { from: "Lê Hoàng Nam", fromAddress: "nam.le@congtyabc.vn", to: "donhang@banhmi.shop", subject: "Đặt 40 ổ bánh mì cho sáng thứ Tư", hoursAgo: 0.2, status: "FORWARDED", unread: true, body: ["Chào shop,", "Bên mình cần 40 ổ bánh mì thịt giao lúc 7 giờ 30 sáng thứ Tư, 30/12, cho buổi họp cuối năm. Trong đó có 6 ổ chay và 4 ổ không cay.", "Shop xác nhận giúp mình tổng tiền và cách chuyển khoản nhé. Danh sách chi tiết mình gửi kèm.", "Cảm ơn shop,", "Nam"], file: { name: "danh-sach-dat-banh.xlsx", kb: 18 } },
  { from: "GitHub", fromAddress: "noreply@github.com", to: "lienhe@tramthu.dev", subject: "Có pull request mới trong repo của bạn", hoursAgo: 0.6, status: "FORWARDED", unread: true, body: ['Một người đóng góp vừa mở pull request "Thêm bộ lọc theo router".', "Bạn có thể xem thay đổi và để lại nhận xét trên GitHub."] },
  { from: "Trần Thu Hà", fromAddress: "thuha.tran@gmail.com", to: "chao@gocnho.vn", subject: "Hỏi thuê phòng đọc chiều Chủ nhật", hoursAgo: 1, status: "FAILED", unread: true, body: ["Chào Góc Nhỏ,", "Nhóm mình có 8 người muốn thuê phòng đọc từ 14 giờ đến 17 giờ Chủ nhật tuần này. Phòng còn trống không ạ?", "Hà"] },
  { from: "Ngân hàng", fromAddress: "thongbao@nganhang.vn", to: "hoadon@tramthu.dev", subject: "Sao kê tài khoản tháng 12", hoursAgo: 2, status: "STORED", body: ["Sao kê tháng 12 của quý khách đã sẵn sàng trong tệp đính kèm."], file: { name: "sao-ke-12.pdf", kb: 212 } },
  { from: "Phạm Quốc Bảo", fromAddress: "bao.pham@outlook.com", to: "sale@quatang.store", subject: "Báo giá 200 hộp quà Tết", hoursAgo: 24, status: "FORWARDED", body: ["Chào bạn,", "Mình cần báo giá 200 hộp quà Tết có in logo công ty, giao trước ngày 20/01.", "Bạn gửi giúp mình vài mẫu hộp và mức giá theo số lượng nhé."] },
  { from: "Nguyễn Minh Châu", fromAddress: "chau.nm@gmail.com", to: "donhang@banhmi.shop", subject: "Đổi địa chỉ giao đơn sáng mai", hoursAgo: 25, status: "FORWARDED", body: ["Shop ơi, đơn sáng mai của mình đổi giúp sang giao ở sảnh toà B nhé.", "Mình cảm ơn."] },
  { from: "Cloudflare", fromAddress: "noreply@notify.cloudflare.com", to: "lienhe@tramthu.dev", subject: "Xác minh địa chỉ đích mới", hoursAgo: 26, status: "FORWARDED", body: ["Một địa chỉ đích vừa được thêm vào tài khoản của bạn và đang chờ xác minh."] },
  { from: "Đỗ Lan Anh", fromAddress: "lananh.do@gmail.com", to: "chao@gocnho.vn", subject: "Gửi bài viết cho góc chia sẻ sách", hoursAgo: 48, status: "STORED", body: ["Mình gửi bài giới thiệu sách tháng này. Nhờ Góc Nhỏ xem và góp ý."], file: { name: "bai-viet-thang-12.docx", kb: 34 } },
  { from: "Vận chuyển Nhanh", fromAddress: "doisoat@vcnhanh.vn", to: "hoadon@banhmi.shop", subject: "Đối soát phí giao hàng tuần 52", hoursAgo: 72, status: "FORWARDED", body: ["Bảng đối soát phí giao hàng tuần 52 đã có. Vui lòng phản hồi trước thứ Sáu nếu có sai lệch."], file: { name: "doi-soat-t52.pdf", kb: 96 } },
  { from: "Hỗ trợ tên miền", fromAddress: "giahan@tenmien.vn", to: "admin@quatang.store", subject: "Tên miền sắp đến hạn gia hạn", hoursAgo: 384, status: "FORWARDED", body: ["Tên miền quatang.store sẽ hết hạn sau 45 ngày.", "Hãy gia hạn sớm để thư không bị gián đoạn."] },
];
