'use client';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, PlusCircle, ShieldCheck, Smartphone, Loader2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Map from '@/components/dashboard/map';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import type { Farmer, Farm, Gig } from '@/lib/types';
import EditProfileModal from '@/components/dashboard/edit-profile-modal';

const farmerAvatar = PlaceHolderImages.find(img => img.id === 'farmer-avatar');

const ProfileCard = ({ farmer, isLoading }: { farmer: Farmer | null, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card>
                <CardHeader className="flex flex-row items-center gap-4">
                     <Avatar className="h-20 w-20"><AvatarFallback>...</AvatarFallback></Avatar>
                    <div className='space-y-2'>
                        <div className="h-6 bg-muted rounded w-32"></div>
                        <div className="h-4 bg-muted rounded w-24"></div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-2">
                   <div className="h-4 bg-muted rounded w-full"></div>
                   <div className="h-4 bg-muted rounded w-full"></div>
                   <div className="h-10 bg-muted rounded w-full mt-4"></div>
                </CardContent>
            </Card>
        )
    }

    return (
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={farmer?.avatarUrl || farmerAvatar?.imageUrl} alt="Farmer Avatar" />
            <AvatarFallback>{farmer?.name?.charAt(0) || 'F'}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl">{farmer?.name || 'Farmer'}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              KYC Verified
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
           <div className="flex items-center gap-2 text-sm">
                <Smartphone className="w-4 h-4 text-muted-foreground" />
                <span>{farmer?.phoneNumber || 'Not available'}</span>
           </div>
           <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{farmer?.location || 'Not available'}</span>
           </div>
           <EditProfileModal farmer={farmer} />
        </CardContent>
      </Card>
    )
};

const FarmList = ({ farms, selectedFarm, onSelectFarm, isLoading }: { farms: Farm[] | null, selectedFarm: Farm | null, onSelectFarm: (farm: Farm) => void, isLoading: boolean }) => (
    <Card>
        <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle>My Farms</CardTitle>
                <Button variant="ghost" size="sm">
                    <PlusCircle className="mr-2 h-4 w-4"/> Add Farm
                </Button>
            </div>
        </CardHeader>
        <CardContent className="space-y-4">
            {isLoading && Array.from({length: 2}).map((_, i) => (
                 <div key={i} className="w-full p-4 rounded-lg border space-y-2">
                    <div className="h-5 bg-muted rounded w-1/2"></div>
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                </div>
            ))}
            {farms?.map(farm => (
                <button key={farm.id} onClick={() => onSelectFarm(farm)} className={`w-full text-left p-4 rounded-lg border ${selectedFarm?.id === farm.id ? 'bg-muted border-primary' : 'hover:bg-muted/50'}`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-semibold">{farm.name}</p>
                            <p className="text-sm text-muted-foreground">{farm.area} ha - {farm.crop}</p>
                        </div>
                        {/* <Badge variant="secondary">{farm.gigs.length} Gigs</Badge> */}
                    </div>
                </button>
            ))}
        </CardContent>
    </Card>
)

const GigList = ({ gigs }: { gigs: any[] }) => (
    <div>
        <h3 className="text-lg font-semibold mb-4">Today's Gigs ({gigs.length})</h3>
        <div className="space-y-3">
            {gigs.map((gig:any) => (
                <Card key={gig.id} className="bg-background">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <CardTitle className="text-base">{gig.title}</CardTitle>
                            <div className="font-bold text-primary">{gig.reward} pts</div>
                        </div>
                        <CardDescription className="text-xs">{gig.reason}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button size="sm" className="w-full">Accept Gig</Button>
                    </CardContent>
                </Card>
            ))}
        </div>
    </div>
);

const FarmDetails = ({ farm }: { farm: Farm | null }) => {
    if (!farm) {
        return (
            <Card className="flex-1 flex items-center justify-center min-h-[600px]">
                <div className="text-center text-muted-foreground">
                    <p>Select a farm to see its details.</p>
                </div>
            </Card>
        )
    }

    const mockGigs = [
      { id: 'g-1', title: 'Drip Irrigation Line Check', priority: 90, reward: 20, reason: 'Last check 2 days ago' },
      { id: 'g-2', title: 'Soil Moisture Reading', priority: 70, reward: 15, reason: 'Crop is in vegetative stage' },
    ];

    return (
     <Card className="flex-1">
        <CardHeader>
            <CardTitle className="text-2xl">{farm.name}</CardTitle>
            <CardDescription>{farm.area} ha • {farm.crop} ({farm.stage}) • {farm.irrigation} Irrigation</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="gigs">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="gigs">Today's Gigs</TabsTrigger>
                    <TabsTrigger value="map">Map</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
                <TabsContent value="gigs" className="mt-4">
                    <GigList gigs={mockGigs} />
                </TabsContent>
                <TabsContent value="map">
                     <div className="h-[400px] w-full rounded-md overflow-hidden mt-4">
                        <Map />
                    </div>
                </TabsContent>
                <TabsContent value="history">
                    <p className="text-muted-foreground mt-4 text-center">Past gig history will be shown here.</p>
                </TabsContent>
            </Tabs>
        </CardContent>
    </Card>
    )
}


export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const farmerRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'farmers', user.uid);
  }, [user, firestore]);
  const { data: farmer, isLoading: isLoadingFarmer } = useDoc<Farmer>(farmerRef);

  const farmsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `farmers/${user.uid}/farms`);
  }, [user, firestore]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsRef);

  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);

  useState(() => {
    if (farms && farms.length > 0 && !selectedFarm) {
        setSelectedFarm(farms[0]);
    }
  });

  if (isUserLoading) {
      return (
        <div className="flex w-full items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )
  }

  return (
    <div className="grid gap-8 md:grid-cols-12">
        <aside className="md:col-span-4 lg:col-span-3 space-y-8">
            <ProfileCard farmer={farmer} isLoading={isLoadingFarmer} />
            <FarmList farms={farms} selectedFarm={selectedFarm} onSelectFarm={setSelectedFarm} isLoading={isLoadingFarms} />
        </aside>
        <main className="md:col-span-8 lg:col-span-9">
            <FarmDetails farm={selectedFarm} />
        </main>
    </div>
  );
}
