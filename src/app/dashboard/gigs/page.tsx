'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { ListFilter, Map } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { GigTemplate } from '@/lib/types';

export default function GigsPage() {
  const firestore = useFirestore();

  const gigsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'gigTemplates')) : null),
    [firestore]
  );

  const { data: gigs, isLoading } = useCollection<GigTemplate>(gigsQuery);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Browse Micro-gigs</h1>
        <div className="flex items-center gap-4">
          <Input placeholder="Search gigs..." className="w-64" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <ListFilter className="mr-2" />
                Filters
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Proof Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem>Photo</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>GPS</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>QR Scan</DropdownMenuCheckboxItem>
              <DropdownMenuLabel>Reward</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem>High to Low</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>Low to High</DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline">
            <Map className="mr-2" />
            Map View
          </Button>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-6 bg-muted rounded w-2/3"></div>
                <div className="h-4 bg-muted rounded w-1/3 mt-2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/4"></div>
                <div className="flex gap-2 mt-2">
                  <div className="h-6 w-16 bg-muted rounded-full"></div>
                  <div className="h-6 w-16 bg-muted rounded-full"></div>
                </div>
                <div className="h-10 bg-muted rounded w-full mt-4"></div>
              </CardContent>
            </Card>
          ))}
        {gigs?.map((gig) => (
          <Card key={gig.id}>
            <CardHeader>
              <CardTitle>{gig.name}</CardTitle>
              {/* Assuming distance is added to the model later */}
              <CardDescription>Distance: 2.5 km</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="font-bold text-lg text-primary">
                {gig.rewardAmount} Points
              </div>
              <div className="flex gap-2 mt-2">
                {gig.requiredProofTypes.map((pt: string) => (
                  <Badge key={pt} variant="secondary">
                    {pt}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2 mt-2">
                {/* Assuming tags are added later */}
                {['sustainability', 'local'].map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
              <Button className="w-full mt-4">View Details</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
