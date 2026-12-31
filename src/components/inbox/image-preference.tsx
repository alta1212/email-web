"use client";

import { createContext, type ReactNode, useContext } from "react";

const AutoLoadImages = createContext(false);

export const useAutoLoadImages = () => useContext(AutoLoadImages);

/** Tells every mail on the page whether to load remote images right away. */
export function ImagePreferenceProvider({
  autoLoad,
  children,
}: {
  autoLoad: boolean;
  children: ReactNode;
}) {
  return <AutoLoadImages value={autoLoad}>{children}</AutoLoadImages>;
}
