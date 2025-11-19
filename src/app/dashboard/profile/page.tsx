'use client';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, MapPin, PlusCircle, ShieldCheck, Smartphone } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Map from '@/components/dashboard/map';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const farmerAvatar = PlaceHolderImages.find(img => img.id === 'farmer-avatar');

const mockFarms = [
  {
    id: 'farm-001',
    name: 'North Field',
    area: 1.2,
    crop: 'Maize',
    stage: 'Vegetative',
    irrigation: 'Drip',
    soil: 'Loamy',
    gigs: [
      { id: 'g-1', title: 'Drip Irrigation Line Check', priority: 90, reward: 20, reason: 'Last check 2 days ago' },
      { id: 'g-2', title: 'Soil Moisture Reading', priority: 70, reward: 15, reason: 'Crop is in vegetative stage' },
    ],
  },
  {
    id: 'farm-002',
    name: 'River Bank Plot',
    area: 2.5,
    crop: 'Sugarcane',
    stage: 'Maturity',
    irrigation: 'Flood',
    soil: 'Clay',
    gigs: [
      { id: 'g-3', title: 'Weed Control', priority: 80, reward: 25, reason: 'High weed density detected' },
      { id: 'g-4', title: 'Pest Monitoring', priority: 65, reward: 30, reason: 'Seasonal pest risk' },
    ],
  },
];

const ProfileCard = () => (
  <Card>
    <CardHeader className="flex flex-row items-center gap-4">
      <Avatar className="h-20 w-20">
        <AvatarImage src={farmerAvatar?.imageUrl} alt="Farmer Avatar" />
        <AvatarFallback>RK</AvatarFallback>
      </Avatar>
      <div>
        <CardTitle className="text-2xl">Ramesh Kumar</CardTitle>
        <CardDescription className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-green-500" />
          KYC Verified
        </CardDescription>
      </div>
    </CardHeader>
    <CardContent className="space-y-2">
       <div className="flex items-center gap-2 text-sm">
            <Smartphone className="w-4 h-4 text-muted-foreground" />
            <span>+91-98xxxxxxx</span>
       </div>
       <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <span>Karnataka Village</span>
       </div>
       <Button variant="outline" size="sm" className="w-full mt-4">
            <Edit className="mr-2 h-4 w-4"/>
            Edit Profile
        </Button>
    </CardContent>
  </Card>
);

const FarmList = ({ farms, selectedFarm, onSelectFarm }: { farms: any[], selectedFarm: any, onSelectFarm: (farm: any) => void }) => (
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
            {farms.map(farm => (
                <button key={farm.id} onClick={() => onSelectFarm(farm)} className={`w-full text-left p-4 rounded-lg border ${selectedFarm.id === farm.id ? 'bg-muted border-primary' : 'hover:bg-muted/50'}`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-semibold">{farm.name}</p>
                            <p className="text-sm text-muted-foreground">{farm.area} ha - {farm.crop}</p>
                        </div>
                        <Badge variant="secondary">{farm.gigs.length} Gigs</Badge>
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
            {gigs.map(gig => (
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

const FarmDetails = ({ farm }: { farm: any }) => (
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
                    <GigList gigs={farm.gigs} />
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


export default function ProfilePage() {
  const [selectedFarm, setSelectedFarm] = useState(mockFarms[0]);

  return (
    <div className="grid gap-8 md:grid-cols-12">
        <aside className="md:col-span-4 lg:col-span-3 space-y-8">
            <ProfileCard />
            <FarmList farms={mockFarms} selectedFarm={selectedFarm} onSelectFarm={setSelectedFarm} />
        </aside>
        <main className="md:col-span-8 lg:col-span-9">
            <FarmDetails farm={selectedFarm} />
        </main>
    </div>
  );
}
