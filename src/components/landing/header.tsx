"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/landing/icons";
import { useAuth } from "@/firebase";
import { signInAnonymously } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function Header() {
  const auth = useAuth();
  const router = useRouter();

  const handleDashboardClick = async () => {
    if (!auth) {
      console.error("Auth service is not available.");
      // Optionally show a user-facing error message
      return;
    }
    try {
      await signInAnonymously(auth);
      router.push('/dashboard');
    } catch (error) {
      console.error("Anonymous sign-in failed", error);
      // Optionally handle the error, e.g., show a toast message
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo />
          </Link>
        </div>
        <div className="hidden flex-1 items-center space-x-2 md:flex">
           <nav className="flex items-center space-x-2">
            <Button variant="ghost" asChild>
              <Link href="/#features">Features</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="#">For NGOs</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="#">For Buyers</Link>
            </Button>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
           <Button onClick={handleDashboardClick}>
              Dashboard
            </Button>
        </div>
      </div>
    </header>
  );
}
