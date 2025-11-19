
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
import { ListFilter, Map, Upload, CheckCircle, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Gig, GigTemplate } from '@/lib/types';
import GigSubmitEvidenceModal from '@/components/dashboard/gig-submit-evidence-modal';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where, writeBatch, doc } from 'firebase/firestore';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const gigTemplates: Omit<GigTemplate, 'id'>[] = [
    {
      name: 'Drip Irrigation Line Check',
      description: 'Inspect all drip lines and confirm every dripper is working.',
      rewardAmount: 20,
      requiredProofTypes: ['Photo', 'GPS', 'Sensor (Optional)'],
      verificationRules: 'Time must be 6 AM-6 PM. Location inside field. Photo not blurry/duplicate.',
    },
    {
      name: 'Compost Application Check',
      description: 'Apply organic compost to crop rows as recommended.',
      rewardAmount: 30,
      requiredProofTypes: ['Photo', 'GPS'],
      verificationRules: 'AI verifies soil color change. EXIF time consistency.',
    },
    {
      name: 'Water-Saving Gig',
      description: 'Reduce water usage for today based on weather prediction.',
      rewardAmount: 40,
      requiredProofTypes: ['Sensor Reading', 'Photo (Optional)'],
      verificationRules: 'Sensor data shows reduction vs baseline. Device belongs to farmer.',
    },
    {
      name: 'Weeding Micro-Gig',
      description: 'Remove weeds from a defined 10m x 10m plot.',
      rewardAmount: 25,
      requiredProofTypes: ['Before/After Photos', 'GPS'],
      verificationRules: 'AI detects >40% weed reduction. Photos from same location.',
    },
    {
      name: 'Sowing Verification',
      description: 'Confirm seed sowing for a specific plot.',
      rewardAmount: 35,
      requiredProofTypes: ['Photo', 'GPS', 'Manual Input (Optional)'],
      verificationRules: 'Location inside plot. AI verifies soil pattern. Photo unique.',
    },
    {
      name: 'Fertigation Mix Check',
      description: 'Show fertigation tank mixing & application.',
      rewardAmount: 45,
      requiredProofTypes: ['Photo', 'GPS', 'Sensor (Optional)'],
      verificationRules: 'AI detects tank & solution. Sensor timestamp matches. GPS inside farm.',
    },
    {
      name: 'Soil Moisture Verification',
      description: 'Measure and report soil moisture level.',
      rewardAmount: 15,
      requiredProofTypes: ['Sensor Reading', 'GPS', 'Photo'],
      verificationRules: 'Telemetry matches device ID. Timestamp within 30 mins. Photo shows soil/sensor.',
    },
    {
      name: 'Organic Pesticide Preparation',
      description: 'Prepare neem/organic pesticide solution.',
      rewardAmount: 25,
      requiredProofTypes: ['Photo', 'GPS'],
      verificationRules: 'AI detects container & mixture. GPS in boundary. Photo unique.',
    },
    {
      name: 'Tree Sapling Planting',
      description: 'Plant 1–3 tree saplings.',
      rewardAmount: 30, 
      requiredProofTypes: ['Photo', 'GPS'],
      verificationRules: 'AI detects sapling. +10 bonus for 3 photos. GPS in planting zone.',
    },
    {
      name: 'Filter Cleaning (Drip/Water System)',
      description: 'Clean irrigation filter to improve water flow.',
      rewardAmount: 20,
      requiredProofTypes: ['Before/After Photos', 'GPS'],
      verificationRules: 'AI detects dirt reduction. Timestamp diff < 2hrs. Location near water tank.',
    },
    {
      name: 'Weather-Based Action Gig',
      description: 'Delay irrigation due to rain prediction.',
      rewardAmount: 15,
      requiredProofTypes: ['Weather API', 'Sensor', 'Photo (Optional)'],
      verificationRules: 'Weather API confirms rain. Sensor shows no water flow.',
    },
    {
      name: 'Pest Monitoring Gig',
      description: 'Take 2 photos of sticky traps or crop leaves.',
      rewardAmount: 30,
      requiredProofTypes: ['Photos', 'GPS'],
      verificationRules: 'AI counts pests. Alert sent if count > threshold. Photos unique.',
    },
    {
      name: 'Equipment Maintenance Gig',
      description: 'Sharpen tools, clean sprayer, check pipes.',
      rewardAmount: 15,
      requiredProofTypes: ['Before/After Photos', 'GPS'],
      verificationRules: 'AI detects tool shapes and before/after difference.',
    },
    {
      name: 'Organic Manure Prep',
      description: 'Prepare and store organic manure (cow dung/compost tea).',
      rewardAmount: 30,
      requiredProofTypes: ['Photo', 'GPS'],
      verificationRules: 'AI detects manure container. Location matches farmer premises.',
    },
    {
      name: 'Crop Residue Management',
      description: 'Show residue mulching instead of burning.',
      rewardAmount: 50,
      requiredProofTypes: ['Photo', 'GPS'],
      verificationRules: 'AI detects mulch pattern. No fire/ash visible.',
    },
];

export default function GigsPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [acceptedGigs, setAcceptedGigs] = useState<string[]>([]);
  
  const activeGigsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'gigs'), where("farmerId", "==", user.uid));
  }, [firestore, user]);

  const { data: activeGigs } = useCollection<Gig>(activeGigsQuery);
  
  const submittedGigsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'gigs'), where("farmerId", "==", user.uid), where("status", "==", "submitted"));
  }, [firestore, user]);

  const { data: submittedGigs } = useCollection<Gig>(submittedGigsQuery);

  const isGigAccepted = (gigName: string) => {
    if (acceptedGigs.includes(gigName)) return true;
    return activeGigs?.some(ag => ag.title === gigName) ?? false;
  }

  const handleGigAccepted = (gigName: string) => {
    setAcceptedGigs(prev => [...prev, gigName]);
  }
  
  const handleRevokeAll = async () => {
    if (!firestore || !submittedGigs || submittedGigs.length === 0) {
      toast({
        variant: "destructive",
        title: "No Submitted Gigs",
        description: "There are no submissions to revoke.",
      });
      return;
    }
    
    try {
      const batch = writeBatch(firestore);
      submittedGigs.forEach(gig => {
        const gigRef = doc(firestore, 'gigs', gig.id);
        batch.update(gigRef, { status: 'open' });
      });

      await batch.commit();

      toast({
        title: "All Submissions Revoked",
        description: `${submittedGigs.length} gigs have been moved back to 'open' status.`,
      });

    } catch (error) {
       console.error("Failed to revoke all submissions:", error);
       toast({
        variant: "destructive",
        title: "Error",
        description: "Could not revoke submissions. Please try again.",
      });
    }
  };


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
              <DropdownMenuCheckboxItem>Sensor</DropdownMenuCheckboxItem>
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
           <Button variant="destructive" onClick={handleRevokeAll} disabled={!submittedGigs || submittedGigs.length === 0}>
              <RotateCcw className="mr-2 h-4 w-4"/>
              Revoke All
          </Button>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {gigTemplates.map((gig, index) => {
          const accepted = isGigAccepted(gig.name);
          return (
            <Card key={index} className="flex flex-col">
              <CardHeader>
                <CardTitle>{gig.name}</CardTitle>
                <CardDescription>{gig.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                <div className="font-bold text-lg text-primary">
                  {gig.rewardAmount} Points
                </div>
                <div>
                  <p className="text-sm font-semibold mb-2">Proof Needed:</p>
                  <div className="flex flex-wrap gap-2">
                    {gig.requiredProofTypes.map((pt: string) => (
                      <Badge key={pt} variant="secondary">
                        {pt}
                      </Badge>
                    ))}
                  </div>
                </div>
                 <div>
                    <p className="text-sm font-semibold mb-2">Verification Rules:</p>
                    <p className="text-xs text-muted-foreground">{gig.verificationRules}</p>
                </div>
              </CardContent>
              <div className="p-6 pt-0">
                 <GigSubmitEvidenceModal gigTemplate={gig} onGigAccepted={handleGigAccepted}>
                    <Button className="w-full" disabled={accepted}>
                      {accepted ? <> <CheckCircle className="mr-2 h-4 w-4"/> Accepted</> : <><Upload className="mr-2 h-4 w-4" /> Accept Gig</>}
                    </Button>
                 </GigSubmitEvidenceModal>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  );
}
