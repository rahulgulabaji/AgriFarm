'use client';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Coins, LogOut, Loader2, Menu, Sprout } from "lucide-react";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from "@/firebase";
import { useEffect, useState } from "react";
import { doc } from 'firebase/firestore';
import type { Farmer } from "@/lib/types";
import { setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { signOut } from "firebase/auth";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const farmerAvatar = PlaceHolderImages.find(img => img.id === 'farmer-avatar');

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const firestore = useFirestore();
  const [open, setOpen] = useState(false);


  const farmerRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'farmers', user.uid);
  }, [user, firestore]);
  const { data: farmer, isLoading: isLoadingFarmer } = useDoc<Farmer>(farmerRef);


  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    if (user && !isUserLoading && !isLoadingFarmer && farmerRef) {
      // If the farmer document exists but walletBalance is missing, fix it.
      if (farmer && farmer.walletBalance === undefined) {
         updateDocumentNonBlocking(farmerRef, { walletBalance: 0 });
      }
      // If the farmer document doesn't exist at all, create it.
      else if (!farmer) {
        const initialFarmerData: Partial<Farmer> = {
          name: user.displayName || 'New Farmer',
          avatarUrl: user.photoURL || '',
          walletBalance: 0,
          kycStatus: 'pending',
        };
        setDocumentNonBlocking(farmerRef, initialFarmerData, { merge: true });
      }
    }
  }, [user, isUserLoading, isLoadingFarmer, farmer, farmerRef]);


  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/');
    }
  };


  const navLinks = [
    { href: "/dashboard", label: "Overview" },
    { href: "/dashboard/gigs", label: "Micro-gigs" },
    { href: "/dashboard/submissions", label: "Submissions" },
    { href: "/dashboard/wallet", label: "Wallet" },
    { href: "/dashboard/devices", label: "Devices" },
    { href: "/dashboard/smart-farming", label: "Smart Farming" },
  ];

  if (isUserLoading || !user || isLoadingFarmer) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-background items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground mt-4">Loading your dashboard...</p>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/20">
       <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
        <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <Sprout className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg text-foreground">AgriGigs</span>
          </Link>
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "transition-colors hover:text-foreground",
                pathname === link.href ? "text-foreground font-semibold" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
         <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <nav className="grid gap-6 text-lg font-medium">
              <Link
                href="#"
                className="flex items-center gap-2 text-lg font-semibold"
              >
                <Sprout className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg text-foreground">AgriGigs</span>
              </Link>
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                   onClick={() => setOpen(false)}
                  className={cn(
                    "transition-colors hover:text-foreground",
                    pathname === link.href ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex-1 sm:flex-initial">
             <div className="relative">
            </div>
          </div>
           <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 font-semibold">
                <Coins className="h-5 w-5 text-yellow-500" />
                <span>{farmer?.walletBalance || 0} pts</span>
             </div>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Toggle notifications</span>
            </Button>
            <Link href="/dashboard/profile">
                <Avatar className="h-9 w-9 cursor-pointer border-2 border-transparent hover:border-primary transition-colors">
                    <AvatarImage src={farmer?.avatarUrl || farmerAvatar?.imageUrl} alt="Farmer Avatar" />
                    <AvatarFallback>{farmer?.name?.charAt(0) || 'F'}</AvatarFallback>
                </Avatar>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
                <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {children}
      </main>
    </div>
  )
}
