import type {
  DeliveryStatus,
  MxStatus,
  Role,
  RouterAction,
} from "@/generated/prisma/enums";

export type ActionResult = { ok: true } | { ok: false; error: string };
/** `sent` is false when it is unknown whether the invitation went out. */
export type InviteResult =
  | { ok: true; sent: boolean }
  | { ok: false; error: string };

export type PasswordResult =
  { ok: true; password: string } | { ok: false; error: string };

export type DomainOption = {
  id: string;
  name: string;
  color: string;
  /** Has a Cloudflare key, so its routers become real routing rules. */
  connected: boolean;
  routerCount: number;
};

export type TokenPermissions = {
  zones: boolean;
  rules: boolean;
  addresses: boolean;
  settings: boolean;
};

export type TokenCheckResult =
  | { ok: true; permissions: TokenPermissions; zoneCount: number }
  | { ok: false; error: string };

export type EmailListItem = {
  id: string;
  fromName: string;
  fromAddress: string;
  subject: string;
  recipient: string;
  domainId: string;
  color: string;
  time: string;
  daysAgo: number;
  status: DeliveryStatus;
  unread: boolean;
};

export type AttachmentInfo = {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
};

export type EmailDetail = {
  id: string;
  fromName: string;
  fromAddress: string;
  recipient: string;
  subject: string;
  receivedAt: string;
  textBody: string | null;
  htmlBody: string | null;
  rawHeaders: string;
  attachments: AttachmentInfo[];
};

export type RouterRow = {
  id: string;
  localPart: string;
  domainId: string;
  domainName: string;
  color: string;
  action: RouterAction;
  enabled: boolean;
  destinations: DestinationRow[];
  weeklyCount: number;
};

export type DestinationRow = { id: string; email: string; verified: boolean };

export type RouterInput = {
  localPart: string;
  domainId: string;
  action: RouterAction;
  destinationIds: string[];
};

export type StorageOverview = {
  bucket: string;
  used: number;
  fileCount: number;
  waitingCount: number;
};

export type DomainRow = {
  id: string;
  /** Set for subdomains only. */
  parentId: string | null;
  name: string;
  color: string;
  keyName: string | null;
  mxStatus: MxStatus;
  routerCount: number;
  userCount: number;
  isManaged: boolean;
};

export type CloudflareKeyRow = {
  id: string;
  name: string;
  last4: string;
  domainCount: number;
};

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  domainIds: string[];
  senderIds: string[];
  lastLogin: string;
};

export type UserInput = {
  name: string;
  email: string;
  role: Role;
  domainIds: string[];
  senderIds: string[];
};

export type SenderInput = { address: string; name: string };

export type SenderOption = SenderInput & { id: string };

export type SenderRow = SenderOption & {
  userCount: number;
  /** Its domain is verified on Resend. */
  ready: boolean;
};

export type ResendDomainRow = {
  id: string;
  name: string;
  verified: boolean;
  /** Adds the records at the DNS provider, when it supports that. */
  connect: { url: string; provider: string } | null;
  /** DNS records the domain needs; empty once it is verified. */
  records: {
    type: string;
    name: string;
    value: string;
    priority?: number;
    verified: boolean;
  }[];
};

export type SenderOverview = {
  keyLast4: string | null;
  error: string;
  domains: ResendDomainRow[];
  senders: SenderRow[];
};

export type ComposeInput = {
  senderId: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  text: string;
  html: string;
  replyToId: string | null;
};

export type ComposeDraft = {
  replyToId: string;
  from: string;
  to: string;
  subject: string;
  html: string;
};

export type SentRow = {
  id: string;
  /** The person who sent it. */
  sentBy: string;
  fromAddress: string;
  to: string;
  subject: string;
  fileCount: number;
  time: string;
  /** False when it is unknown whether the email went out. */
  confirmed: boolean;
};

export type SentDetail = Omit<SentRow, "fileCount" | "fromAddress"> & {
  from: string;
  cc: string;
  bcc: string;
  text: string;
  html: string | null;
  attachments: string[];
};
