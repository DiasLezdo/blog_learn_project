"use client";
import { usePathname } from "next/navigation";

/** Routes that render their own distraction-free chrome (the editor). */
const EDITOR_ROUTES = [/^\/post\/?$/, /^\/home\/[^/]+\/edit\/?$/];

export function isEditorRoute(pathname: string) {
  return EDITOR_ROUTES.some((r) => r.test(pathname));
}

/** Hides global navbar/footer on editor routes. */
export function Chrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isEditorRoute(pathname)) return null;
  return <>{children}</>;
}

export default Chrome;
