import type { ReactNode } from "react";

/** Native: no DOM portals (sheets use <Modal>). The web build uses portal.web.ts. */
export function portal(_node: ReactNode, _host: unknown): ReactNode {
  return null;
}
