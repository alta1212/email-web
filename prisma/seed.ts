import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { parseMime } from "../src/server/mime";
import { hashPassword } from "../src/server/password";
import { DESTINATIONS, DOMAINS, EMAILS, ROUTERS, USERS } from "./demo-data";

const HOUR_MS = 60 * 60 * 1000;
const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const hoursBefore = (hours: number) => new Date(Date.now() - hours * HOUR_MS);
const encodeWord = (text: string) =>
  `=?utf-8?B?${Buffer.from(text).toString("base64")}?=`;

function buildMime(mail: (typeof EMAILS)[number]) {
  const boundary = "demo-boundary";
  const lines = [
    `From: ${encodeWord(mail.from)} <${mail.fromAddress}>`,
    `To: ${mail.to}`,
    `Subject: ${encodeWord(mail.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "",
    mail.body.join("\r\n\r\n"),
  ];
  if (mail.file) {
    lines.push(
      `--${boundary}`,
      "Content-Type: application/octet-stream",
      `Content-Disposition: attachment; filename="${mail.file.name}"`,
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.alloc(mail.file.kb * 1024, "demo ").toString("base64"),
    );
  }
  lines.push(`--${boundary}--`, "");
  return new Uint8Array(Buffer.from(lines.join("\r\n")));
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required to seed.");
  }
  // An existing account keeps its current password.
  return db.user.upsert({
    where: { email },
    create: {
      email,
      name: process.env.ADMIN_NAME || "Admin",
      role: "ADMIN",
      passwordHash: await hashPassword(password),
    },
    update: {},
  });
}

async function seedDemo(adminId: string, passwordHash: string) {
  for (const { email, verified } of DESTINATIONS) {
    await db.destination.create({
      data: { email, verifiedAt: verified ? new Date() : null },
    });
  }
  for (const domain of DOMAINS) await db.domain.create({ data: domain });

  for (const [index, router] of ROUTERS.entries()) {
    const [localPart, domain] = router.address.split("@");
    await db.router.create({
      data: {
        localPart,
        action: router.action,
        enabled: router.enabled ?? true,
        domain: { connect: { name: domain } },
        destinations: { connect: router.to.map((email) => ({ email })) },
        events: {
          create: Array.from({ length: router.weekly }, (_, n) => ({
            id: `demo-event-${index}-${n}`,
            receivedAt: hoursBefore((n % 160) + 1),
          })),
        },
      },
    });
  }

  for (const user of USERS) {
    await db.user.create({
      data: {
        name: user.name,
        email: user.email,
        // Same password as the admin; demo data is for local use only.
        passwordHash,
        domains: { connect: user.domains.map((name) => ({ name })) },
      },
    });
  }

  for (const [index, mail] of EMAILS.entries()) {
    const raw = buildMime(mail);
    const { attachments, ...content } = await parseMime(raw);
    const receivedAt = hoursBefore(mail.hoursAgo);
    await db.email.create({
      data: {
        ...content,
        raw,
        recipient: mail.to,
        status: mail.status,
        receivedAt,
        event: { create: { id: `demo-email-${index}`, receivedAt } },
        domain: { connect: { name: mail.to.split("@")[1] } },
        attachments: { create: attachments },
        reads: mail.unread ? undefined : { create: { userId: adminId } },
      },
    });
  }
}

async function main() {
  const admin = await seedAdmin();
  const wantsDemo = process.env.SEED_DEMO === "true";
  if (wantsDemo && (await db.domain.count()) === 0) {
    await seedDemo(admin.id, admin.passwordHash);
    console.log("Seeded admin and demo data.");
  } else {
    console.log("Seeded admin.");
  }
}

main().finally(() => db.$disconnect());
