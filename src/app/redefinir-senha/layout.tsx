import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nova senha",
  robots: { index: false, follow: false },
};

export default function RedefinirLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
