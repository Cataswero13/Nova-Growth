import Link from "next/link";
import { CupIcon } from "@/components/icons";
import { APP_NAME } from "@/lib/app";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-10">
      <Link href="/" className="mb-8 flex items-center gap-2 self-center text-cafe">
        <CupIcon className="h-7 w-7" />
        <span className="text-xl font-bold">{APP_NAME}</span>
      </Link>
      {children}
    </main>
  );
}
