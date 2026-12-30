import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";

// No access check here: layouts do not re-run on every navigation.
export default function ProtectedLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 p-4">
          <Link href="/projects" className="font-medium">
            Kanopy Projects
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/account" className="text-sm hover:underline">
              Account
            </Link>
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl p-4">{children}</main>
    </>
  );
}
