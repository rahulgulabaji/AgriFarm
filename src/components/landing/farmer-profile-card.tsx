import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';

const farmerAvatar = PlaceHolderImages.find(img => img.id === 'farmer-avatar');

export default function FarmerProfileCard() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-0">
        <div className="relative h-32 w-full bg-muted">
            <Image 
                src="https://picsum.photos/seed/32/400/150" 
                alt="Farmer's field" 
                layout="fill" 
                objectFit="cover" 
                data-ai-hint="farm landscape"
            />
        </div>
      </CardHeader>
      <CardContent className="p-6 text-center">
        <div className="-mt-16 mb-4 flex justify-center">
          <Avatar className="h-24 w-24 border-4 border-card">
            <AvatarImage src={farmerAvatar?.imageUrl} alt="Farmer Avatar" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
        </div>
        <h3 className="font-headline text-xl font-bold">Javier Hernandez</h3>
        <div className="mt-1 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>Valle del Cauca, Colombia</span>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Badge variant="secondary">Soil Tillage</Badge>
          <Badge variant="secondary">Crop Rotation</Badge>
          <Badge variant="secondary">Water Wise</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
