'use client';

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

export default function LoginPage() {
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
            <CardHeader>
              <CardTitle>Farmer Login</CardTitle>
              <CardDescription>
                Access your dashboard to manage micro-gigs and track your rewards.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="farmer-email">Email</Label>
                <Input id="farmer-email" type="email" placeholder="farmer@agrigigs.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="farmer-password">Password</Label>
                <Input id="farmer-password" type="password" />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full">Sign In</Button>
              <p className="text-xs text-center text-muted-foreground">
                Don't have an account?{' '}
                <Link href="#" className="underline">
                  Sign up
                </Link>
              </p>
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="admin">
          <Card>
            <CardHeader>
              <CardTitle>Admin Login</CardTitle>
              <CardDescription>
                Access the admin panel to manage the platform.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input id="admin-email" type="email" placeholder="admin@agrigigs.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input id="admin-password" type="password" />
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Sign In</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
