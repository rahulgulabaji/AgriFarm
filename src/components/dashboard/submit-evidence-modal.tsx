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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Upload,
  Camera,
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle,
  WandSparkles,
  File as FileIcon,
  Loader2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { verifyProof } from '@/ai/flows/proof-verification-engine';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { Gig } from "@/lib/types";

export default function SubmitEvidenceModal({ task = 'verify-gig' }: { task?: string }) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [useCamera, setUseCamera] = useState(true);
  const [hasCameraPermission, setHasCameraPermission] = useState<
    boolean | undefined
  >(undefined);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const [selectedGigId, setSelectedGigId] = useState<string | undefined>(undefined);
  
  const firestore = useFirestore();
  const { user } = useUser();

  const openGigsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, 'gigs'), 
        where("farmerId", "==", user.uid),
        where("status", "==", "open")
    );
  }, [firestore, user, open]);

  const { data: openGigs, isLoading: isLoadingGigs } = useCollection<Gig>(openGigsQuery);


  const isVerification = task === 'verify-gig';

  const getCameraPermission = async () => {
    // If permission status is already known, don't ask again.
    if (hasCameraPermission !== undefined) return;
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
        description:
          'Please enable camera permissions in your browser settings to use this app.',
      });
    }
  };

  useEffect(() => {
    if (open && useCamera) {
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
          console.error('Error getting location:', error);
          toast({
            variant: 'destructive',
            title: 'Location Access Denied',
            description: 'Please enable location access to submit evidence.',
          });
        }
      );
    }

    // When the modal opens, if there's only one open gig, pre-select it.
    if (open && openGigs && openGigs.length === 1 && !selectedGigId) {
        setSelectedGigId(openGigs[0].id);
    }


    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        setHasCameraPermission(undefined);
      }
    };
  }, [open, useCamera]);


  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        setPhotoDataUri(dataUri);
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoDataUri(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    if (isVerification && !selectedGigId) {
        toast({
            variant: 'destructive',
            title: 'No Gig Selected',
            description: 'Please select the gig you are submitting evidence for.',
        });
        setIsSubmitting(false);
        return;
    }

    let currentPhotoDataUri = photoDataUri;
    if (useCamera && !currentPhotoDataUri) {
      // capture photo if one hasn't been captured already
      const canvas = document.createElement('canvas');
      if (videoRef.current) {
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
          context.drawImage(
            videoRef.current,
            0,
            0,
            canvas.width,
            canvas.height
          );
          currentPhotoDataUri = canvas.toDataURL('image/jpeg');
          setPhotoDataUri(currentPhotoDataUri);
        }
      }
    }

    if (!currentPhotoDataUri) {
      toast({
        variant: 'destructive',
        title: 'No Photo',
        description: 'Please upload or take a photo.',
      });
      setIsSubmitting(false);
      return;
    }

    if (!location) {
      toast({
        variant: 'destructive',
        title: 'No Location',
        description: 'Could not determine location.',
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await verifyProof({
        gigId: selectedGigId,
        photoDataUri: currentPhotoDataUri,
        gpsData: `${location.lat}, ${location.lng}`,
        sensorData: 'temp: 25C, humidity: 60%', // Mock sensor data
        task: task,
      });

      if (result.isVerified) {
        toast({
          title: 'Analysis Complete!',
          description: (
            <div className="flex items-start gap-2">
              <CheckCircle className="text-green-500" />
              <div>
                <p>
                  Confidence: {(result.confidenceScore * 100).toFixed(0)}%
                </p>
                <p>{result.reason}</p>
              </div>
            </div>
          ),
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Analysis Complete',
          description: (
            <div className="flex items-start gap-2">
              <XCircle className="text-red-500" />
              <div>
                <p>
                  Confidence: {(result.confidenceScore * 100).toFixed(0)}%
                </p>
                <p>{result.reason}</p>
              </div>
            </div>
          ),
        });
      }
      setOpen(false);
    } catch (error) {
      console.error('AI analysis failed', error);
      toast({
        variant: 'destructive',
        title: 'AI Analysis Error',
        description: (
          <div className="flex items-start gap-2">
            <AlertCircle />
            <p>An unexpected error occurred during AI analysis.</p>
          </div>
        ),
      });
    }

    setIsSubmitting(false);
  };
  
  const resetState = () => {
    setPhotoDataUri(null);
    setSelectedFile(null);
  }

  const handleUseCameraClick = () => {
    setUseCamera(true);
    resetState();
    getCameraPermission(); // Request permission on click
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!isSubmitting) {
            setOpen(o);
            if (!o) {
                resetState();
            }
        };
      }}
    >
      <DialogTrigger asChild>
        {isVerification ? (
          <Button>
            <Upload className="mr-2 h-4 w-4" />
            Submit Evidence
          </Button>
        ) : (
          <Button>
            <WandSparkles className="mr-2 h-4 w-4" />
            Run AI Analysis
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isVerification ? 'Submit Evidence' : 'Run AI Analysis'}
          </DialogTitle>
          <DialogDescription>
            {isVerification
              ? 'Provide proof for your completed micro-gig. AI verification will run automatically.'
              : 'Upload a photo for AI analysis based on the selected smart farming feature.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {isVerification && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="gig-id" className="text-right">
                  Gig
                </Label>
                <div className="col-span-3">
                 <Select onValueChange={setSelectedGigId} value={selectedGigId}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a gig..." />
                    </SelectTrigger>
                    <SelectContent>
                        {isLoadingGigs && (
                            <div className="flex items-center justify-center p-4">
                                <Loader2 className="h-5 w-5 animate-spin" />
                            </div>
                        )}
                        {openGigs && openGigs.length > 0 ? openGigs.map(gig => (
                           <SelectItem key={gig.id} value={gig.id}>{gig.title}</SelectItem>
                        )) : (
                            !isLoadingGigs && <p className="p-4 text-sm text-muted-foreground">No open gigs found.</p>
                        )}
                    </SelectContent>
                 </Select>
                </div>
              </div>
            )}

            <div className="flex justify-center space-x-4">
              <Button
                type="button"
                variant={!useCamera ? 'default' : 'outline'}
                onClick={() => {
                  setUseCamera(false);
                  resetState();
                }}
              >
                <Upload className="mr-2 h-4 w-4" /> Upload
              </Button>
              <Button
                type="button"
                variant={useCamera ? 'default' : 'outline'}
                onClick={handleUseCameraClick}
              >
                <Camera className="mr-2 h-4 w-4" /> Camera
              </Button>
            </div>

            {photoDataUri ? (
              <div className="relative">
                <img
                  src={photoDataUri}
                  alt="Proof"
                  className="w-full aspect-video rounded-md object-cover"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={resetState}
                >
                  Clear
                </Button>
              </div>
            ) : useCamera ? (
              <div className="space-y-2">
                 <video
                  ref={videoRef}
                  className="w-full aspect-video rounded-md bg-muted"
                  autoPlay
                  muted
                  playsInline
                />
                {hasCameraPermission === false && (
                  <Alert variant="destructive">
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                      Please allow camera access to use this feature.
                    </AlertDescription>
                  </Alert>
                )}
                {hasCameraPermission === true && (
                  <Button
                    type="button"
                    className="w-full"
                    onClick={capturePhoto}
                  >
                    <Camera className="mr-2 h-4 w-4" /> Capture Photo
                  </Button>
                )}
              </div>
            ) : (
                <div>
                    <Label
                      htmlFor="picture"
                      className={cn(
                        "flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/75",
                        "text-muted-foreground"
                      )}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-4" />
                        <p className="mb-2 text-sm"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                        <p className="text-xs">PNG, JPG or GIF</p>
                      </div>
                      <Input id="picture" type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
                    </Label>
                    {selectedFile && (
                        <div className="mt-2 text-sm text-muted-foreground flex items-center gap-2">
                            <FileIcon className="h-4 w-4" />
                            <span>{selectedFile.name}</span>
                        </div>
                    )}
                </div>
            )}

            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">GPS</Label>
              <div className="col-span-3 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>
                  {location
                    ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
                    : 'Fetching location...'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="notes" className="text-right">
                Notes
              </Label>
              <Textarea
                id="notes"
                placeholder="Optional notes..."
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={
                isSubmitting || !photoDataUri || !location || (isVerification && !selectedGigId)
              }
            >
              {isSubmitting ? 'Analyzing...' : 'Submit for Analysis'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
