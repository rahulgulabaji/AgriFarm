'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import { ListFilter, Map } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function GigsPage() {
    const gigs = [
        {id:"g1",title:"Plant 10 saplings",reward:50,distance_km:1.2,proof_types:["photo","qr"], tags: ['reforestation', 'carbon-credit'] },
        {id:"g2",title:"Drip irrigation check",reward:20,distance_km:0.5,proof_types:["photo"], tags: ['water-saving'] },
        {id:"g3",title:"Pest Scouting",reward:30,distance_km:2.1,proof_types:["photo"], tags: ['crop-health'] },
        {id:"g4",title:"Soil Sample Collection",reward:25,distance_km:3.5,proof_types:["photo", "gps"], tags: ['soil-health'] },
    ]

  return (
    <div>
        <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Browse Micro-gigs</h1>
            <div className="flex items-center gap-4">
                <Input placeholder="Search gigs..." className="w-64" />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                            <ListFilter className="mr-2"/>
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
                    <Map className="mr-2"/>
                    Map View
                </Button>
            </div>
        </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {gigs.map(gig => (
            <Card key={gig.id}>
                <CardHeader>
                    <CardTitle>{gig.title}</CardTitle>
                    <CardDescription>Distance: {gig.distance_km} km</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="font-bold text-lg text-primary">{gig.reward} Points</div>
                    <div className="flex gap-2 mt-2">
                        {gig.proof_types.map(pt => <Badge key={pt} variant="secondary">{pt}</Badge>)}
                    </div>
                     <div className="flex gap-2 mt-2">
                        {gig.tags.map(tag => <Badge key={tag} variant="outline">{tag}</Badge>)}
                    </div>
                    <Button className="w-full mt-4">View Details</Button>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  )
}
