import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Área do associado",
  robots: { index: false, follow: false },
};

export default function AssociadoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
