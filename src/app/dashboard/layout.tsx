'use client';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Coins, LogOut, Loader2 } from "lucide-react";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUser } from "@/firebase";
import { useEffect } from "react";

const farmerAvatar = PlaceHolderImages.find(img => img.id === 'farmer-avatar');

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [isUserLoading, user, router]);


  const navLinks = [
    { href: "/dashboard", label: "Overview" },
    { href: "/dashboard/gigs", label: "Micro-gigs" },
    { href: "/dashboard/submissions", label: "Submissions" },
    { href: "/dashboard/wallet", label: "Wallet" },
    { href: "/dashboard/map", label: "Map" },
    { href: "/dashboard/devices", label: "Devices" },
    { href: "/dashboard/smart-farming", label: "Smart Farming" },
    { href: "/dashboard/profile", label: "Profile" },
  ];

  if (isUserLoading || !user) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground mt-4">Loading your dashboard...</p>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
       <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <span className="font-headline text-xl font-bold text-foreground">AgriGigs</span>
          </Link>
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "transition-colors hover:text-foreground",
                pathname === link.href ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex-1 sm:flex-initial">
             <div className="relative">
                {/* Search can go here */}
            </div>
          </div>
           <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 font-semibold">
                <Coins className="h-5 w-5 text-yellow-500" />
                <span>420 pts</span>
             </div>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Toggle notifications</span>
            </Button>
            <Avatar className="h-9 w-9">
                <AvatarImage src={farmerAvatar?.imageUrl} alt="Farmer Avatar" />
                <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <Link href="/">
                <Button variant="outline" size="icon">
                    <LogOut className="h-5 w-5" />
                </Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {children}
      </main>
    </div>
  )
}
