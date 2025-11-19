'use client';
import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Camera, MapPin } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


export default function SubmitEvidenceModal() {
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [useCamera, setUseCamera] = useState(false);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (open && useCamera && hasCameraPermission === undefined) {
          const getCameraPermission = async () => {
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ video: true });
              setHasCameraPermission(true);
      
              if (videoRef.current) {
                videoRef.current.srcObject = stream;
              }
            } catch (error) {
              console.error('Error accessing camera:', error);
              setHasCameraPermission(false);
              toast({
                variant: 'destructive',
                title: 'Camera Access Denied',
                description: 'Please enable camera permissions in your browser settings.',
              });
            }
          };
      
          getCameraPermission();
        }
      
        if (open && !location) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                setLocation({
                  lat: position.coords.latitude,
                  lng: position.coords.longitude,
                });
              },
              (error) => {
                console.error("Error getting location:", error);
                toast({
                  variant: "destructive",
                  title: "Location Access Denied",
                  description: "Please enable location access to submit evidence.",
                });
              }
            );
        }

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
              const stream = videoRef.current.srcObject as MediaStream;
              stream.getTracks().forEach(track => track.stop());
            }
        };

    }, [open, useCamera, toast, hasCameraPermission, location]);
    

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    //
    // TODO: Handle form submission, e.g., send data to a server.
    //
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setOpen(false);
    toast({
      title: "Evidence Submitted",
      description: "Your proof has been submitted for verification.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Submit Evidence
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Submit Evidence</DialogTitle>
          <DialogDescription>
            Provide proof for your completed micro-gig.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="gig-id" className="text-right">
                    Gig ID
                </Label>
                <Input id="gig-id" defaultValue="GIG-001" className="col-span-3" readOnly />
                </div>
                
                <div className="flex justify-center space-x-4">
                    <Button type="button" variant={useCamera ? 'outline' : 'default'} onClick={() => setUseCamera(false)}>
                        <Upload className="mr-2 h-4 w-4" /> Upload Photo
                    </Button>
                    <Button type="button" variant={useCamera ? 'default' : 'outline'} onClick={() => setUseCamera(true)}>
                        <Camera className="mr-2 h-4 w-4" /> Use Camera
                    </Button>
                </div>

                {useCamera ? (
                <div className="space-y-2">
                    <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted />
                    {hasCameraPermission === false && (
                         <Alert variant="destructive">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Please allow camera access to use this feature.
                            </AlertDescription>
                        </Alert>
                    )}
                </div>
                ) : (
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="picture">Picture</Label>
                    <Input id="picture" type="file" accept="image/*" />
                </div>
                )}


                <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">
                        GPS
                    </Label>
                    <div className="col-span-3 flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Fetching location...'}</span>
                    </div>
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="notes" className="text-right">
                        Notes
                    </Label>
                    <Textarea id="notes" placeholder="Optional notes..." className="col-span-3" />
                </div>
            </div>
            <DialogFooter>
                <Button type="submit" disabled={isSubmitting || (useCamera && !hasCameraPermission) || !location}>
                {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
