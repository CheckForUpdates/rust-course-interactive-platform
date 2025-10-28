import type { ReactNode } from "react";

interface LayoutProps {
  sidebar: ReactNode;
  main: ReactNode;
}

export function Layout({ sidebar, main }: LayoutProps) {
  return (
    <div className="layout">
      {sidebar}
      <main className="main">{main}</main>
    </div>
  );
}
