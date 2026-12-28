import type { DeliveryStatus } from "@/generated/prisma/enums";
import type { EmailListItem } from "@/lib/types";

export type InboxFilters = {
  query: string;
  domainIds: string[];
  address: string | null;
  status: DeliveryStatus | "ALL";
  maxDaysAgo: "ALL" | "0" | "7";
  unreadOnly: boolean;
};

export const NO_FILTERS: InboxFilters = {
  query: "",
  domainIds: [],
  address: null,
  status: "ALL",
  maxDaysAgo: "ALL",
  unreadOnly: false,
};

export function filterEmails(emails: EmailListItem[], filters: InboxFilters) {
  const query = filters.query.trim().toLowerCase();
  return emails.filter((email) => {
    const { fromName, fromAddress, subject, recipient } = email;
    return (
      (filters.domainIds.length === 0 ||
        filters.domainIds.includes(email.domainId)) &&
      (filters.address === null || recipient === filters.address) &&
      (filters.status === "ALL" || email.status === filters.status) &&
      (filters.maxDaysAgo === "ALL" ||
        email.daysAgo <= Number(filters.maxDaysAgo)) &&
      (!filters.unreadOnly || email.unread) &&
      `${fromName} ${fromAddress} ${subject} ${recipient}`
        .toLowerCase()
        .includes(query)
    );
  });
}
