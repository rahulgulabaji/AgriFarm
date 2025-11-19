import { Logo } from "@/components/landing/icons";
import { Button } from "@/components/ui/button";
import { Facebook, Instagram, Twitter } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-muted-foreground">
              Gigifying Farming for a Sustainable Future.
            </p>
          </div>
          <div>
            <h3 className="font-headline font-semibold">Platform</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Micro-gigs</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Verification</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Rewards</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Marketplace</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline font-semibold">Company</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">About Us</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Contact</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Careers</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between border-t pt-8">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} AgriGigs. All rights reserved.
          </p>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href="#"><Twitter /></Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href="#"><Facebook /></Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href="#"><Instagram /></Link>
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
