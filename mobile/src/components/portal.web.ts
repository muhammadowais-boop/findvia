import type { ReactNode } from "react";
// @ts-ignore react-dom ships without types in this project; only createPortal is used.
import { createPortal } from "react-dom";

/** Web: render into a DOM node (the iPhone frame's overlay host in the desktop preview). */
export function portal(node: ReactNode, host: unknown): ReactNode {
  return createPortal(node, host as Element);
}
