import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="invitation-theme min-h-dvh font-serif">
      {children}
    </div>
  );
}
