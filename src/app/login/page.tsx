'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Logo } from '@/components/landing/icons';
import Link from 'next/link';
import { useAuth } from '@/firebase';
import { initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

  const [farmerEmail, setFarmerEmail] = useState('');
  const [farmerPassword, setFarmerPassword] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const handleFarmerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    initiateEmailSignIn(auth, farmerEmail, farmerPassword);
    // For now, we assume login is successful and redirect.
    // In a real app, you'd listen for auth state changes.
    toast({ title: 'Logging in as Farmer...' });
    router.push('/farmer/dashboard');
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    initiateEmailSignIn(auth, adminEmail, adminPassword);
    toast({ title: 'Logging in as Admin...' });
    router.push('/admin/dashboard');
  };


  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Tabs defaultValue="farmer" className="w-full max-w-md">
        <div className="flex justify-center mb-6">
            <Logo />
        </div>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="farmer">Farmer</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="farmer">
          <Card>
            <form onSubmit={handleFarmerLogin}>
              <CardHeader>
                <CardTitle>Farmer Login</CardTitle>
                <CardDescription>
                  Access your dashboard to manage micro-gigs and track your rewards.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="farmer-email">Email</Label>
                  <Input 
                    id="farmer-email" 
                    type="email" 
                    placeholder="farmer@agrigigs.com" 
                    value={farmerEmail}
                    onChange={(e) => setFarmerEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="farmer-password">Password</Label>
                  <Input 
                    id="farmer-password" 
                    type="password"
                    value={farmerPassword}
                    onChange={(e) => setFarmerPassword(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit">Sign In</Button>
                <p className="text-xs text-center text-muted-foreground">
                  Don't have an account?{' '}
                  <Link href="#" className="underline">
                    Sign up
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
        <TabsContent value="admin">
          <Card>
            <form onSubmit={handleAdminLogin}>
              <CardHeader>
                <CardTitle>Admin Login</CardTitle>
                <CardDescription>
                  Access the admin panel to manage the platform.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Email</Label>
                  <Input 
                    id="admin-email" 
                    type="email" 
                    placeholder="admin@agrigigs.com"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input 
                    id="admin-password" 
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" type="submit">Sign In</Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
