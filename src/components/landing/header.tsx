"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/landing/icons";

export default function Header() {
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
           <Button asChild>
              <Link href="/dashboard">Dashboard</Link>
            </Button>
        </div>
      </div>
    </header>
  );
}
