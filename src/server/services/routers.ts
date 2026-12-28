import "server-only";
import { Prisma } from "@/generated/prisma/client";
import type {
  ActionResult,
  DestinationRow,
  RouterInput,
  RouterRow,
} from "@/lib/types";
import { removeRule, saveRule } from "../cloudflare/email-routing";
import { db } from "../db";
import { findZone } from "./cloudflare";

const ADDRESS_TAKEN = "Địa chỉ này đã có router. Hãy sửa router đó.";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const destinationSelect = { id: true, email: true, verifiedAt: true } as const;

const toDestination = (row: {
  id: string;
  email: string;
  verifiedAt: Date | null;
}): DestinationRow => ({
  id: row.id,
  email: row.email,
  verified: row.verifiedAt !== null,
});

export async function listRouters(): Promise<RouterRow[]> {
  const since = new Date(Date.now() - WEEK_MS);
  const routers = await db.router.findMany({
    where: { domain: { isManaged: true } },
    orderBy: [{ domain: { createdAt: "asc" } }, { createdAt: "asc" }],
    select: {
      id: true,
      localPart: true,
      domainId: true,
      action: true,
      enabled: true,
      domain: { select: { name: true, color: true } },
      destinations: { select: destinationSelect },
      _count: {
        select: { events: { where: { receivedAt: { gte: since } } } },
      },
    },
  });
  return routers.map(({ domain, destinations, _count, ...router }) => ({
    ...router,
    domainName: domain.name,
    color: domain.color,
    destinations: destinations.map(toDestination),
    weeklyCount: _count.events,
  }));
}

export async function listDestinations(): Promise<DestinationRow[]> {
  const rows = await db.destination.findMany({
    orderBy: { createdAt: "asc" },
    select: destinationSelect,
  });
  return rows.map(toDestination);
}

/** Creates a router, or updates it when an id is given. */
export async function saveRouter(
  id: string | null,
  input: RouterInput,
): Promise<ActionResult> {
  const { localPart, domainId, action } = input;
  const destinationIds =
    action === "FORWARD" ? [...new Set(input.destinationIds)] : [];

  if (action === "FORWARD") {
    if (destinationIds.length === 0) {
      return { ok: false, error: "Chọn ít nhất một địa chỉ đích." };
    }
    const verified = await db.destination.count({
      where: { id: { in: destinationIds }, verifiedAt: { not: null } },
    });
    if (verified !== destinationIds.length) {
      return { ok: false, error: "Có địa chỉ đích chưa được xác minh." };
    }
  }

  const previous = id
    ? await db.router.findUnique({
        where: { id },
        select: { localPart: true, domainId: true, enabled: true },
      })
    : null;
  if (id && !previous) {
    return { ok: false, error: "Router không còn tồn tại." };
  }
  const taken = await db.router.count({
    where: { domainId, localPart, id: id ? { not: id } : undefined },
  });
  if (taken > 0) return { ok: false, error: ADDRESS_TAKEN };

  // Cloudflare goes first: if it refuses, nothing changes here either.
  const zone = await findZone(domainId);
  if (zone) await saveRule(zone, localPart, previous?.enabled ?? true);
  if (
    previous &&
    (previous.localPart !== localPart || previous.domainId !== domainId)
  ) {
    const oldZone = await findZone(previous.domainId);
    if (oldZone) await removeRule(oldZone, previous.localPart);
  }

  const connect = destinationIds.map((destinationId) => ({
    id: destinationId,
  }));
  const data = { localPart, domainId, action };
  try {
    if (id) {
      await db.router.update({
        where: { id },
        data: { ...data, destinations: { set: connect } },
      });
    } else {
      await db.router.create({ data: { ...data, destinations: { connect } } });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return { ok: false, error: ADDRESS_TAKEN };
      }
      if (error.code === "P2025" || error.code === "P2003") {
        return { ok: false, error: "Router hoặc domain không còn tồn tại." };
      }
    }
    throw error;
  }
  return { ok: true };
}

const findAddress = (id: string) =>
  db.router.findUnique({
    where: { id },
    select: { localPart: true, domainId: true },
  });

export async function setRouterEnabled(id: string, enabled: boolean) {
  const router = await findAddress(id);
  if (!router) return;
  const zone = await findZone(router.domainId);
  if (zone) await saveRule(zone, router.localPart, enabled);
  await db.router.updateMany({ where: { id }, data: { enabled } });
}

export async function deleteRouter(id: string) {
  const router = await findAddress(id);
  if (!router) return;
  const zone = await findZone(router.domainId);
  if (zone) await removeRule(zone, router.localPart);
  await db.router.deleteMany({ where: { id } });
}
