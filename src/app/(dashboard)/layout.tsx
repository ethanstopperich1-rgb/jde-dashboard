import { NavBar } from "@/components/ui/nav-bar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="mx-auto max-w-[1520px] px-5 py-6">
        {children}
      </main>
    </div>
  );
}
