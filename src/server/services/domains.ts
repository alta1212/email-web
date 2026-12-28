import "server-only";
import { fullTime } from "@/lib/format";
import type { CloudflareKeyRow, DomainOption, DomainRow } from "@/lib/types";
import { db } from "../db";
import type { CurrentUser } from "../session";
import { readableDomains } from "./emails";

export async function listDomainOptions(
  user: CurrentUser,
): Promise<DomainOption[]> {
  const domains = await db.domain.findMany({
    where: readableDomains(user),
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      color: true,
      cloudflareKeyId: true,
      _count: { select: { routers: true } },
    },
  });
  return domains.map(({ _count, cloudflareKeyId, ...domain }) => ({
    ...domain,
    connected: cloudflareKeyId !== null,
    routerCount: _count.routers,
  }));
}

export async function listDomains(): Promise<DomainRow[]> {
  const domains = await db.domain.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      parentId: true,
      name: true,
      color: true,
      mxStatus: true,
      isManaged: true,
      cloudflareKey: { select: { name: true } },
      _count: {
        select: { routers: true, users: { where: { role: "USER" } } },
      },
    },
  });
  return domains.map(({ cloudflareKey, _count, ...domain }) => ({
    ...domain,
    keyName: cloudflareKey?.name ?? null,
    routerCount: _count.routers,
    userCount: _count.users,
  }));
}

export async function lastSyncTime() {
  const { _max } = await db.domain.aggregate({ _max: { lastSyncedAt: true } });
  return _max.lastSyncedAt && fullTime(_max.lastSyncedAt);
}

export async function setDomainManaged(id: string, isManaged: boolean) {
  await db.domain.updateMany({ where: { id }, data: { isManaged } });
}

export async function listCloudflareKeys(): Promise<CloudflareKeyRow[]> {
  const keys = await db.cloudflareKey.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      tokenLast4: true,
      _count: { select: { domains: true } },
    },
  });
  return keys.map((key) => ({
    id: key.id,
    name: key.name,
    last4: key.tokenLast4,
    domainCount: key._count.domains,
  }));
}

export async function deleteCloudflareKey(id: string) {
  await db.cloudflareKey.deleteMany({ where: { id } });
}
