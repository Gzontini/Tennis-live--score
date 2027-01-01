import "./globals.css";
export const metadata = { title: "Tennis Performance Live" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="it"><body><main className="mx-auto max-w-md">{children}</main></body></html>;
}
