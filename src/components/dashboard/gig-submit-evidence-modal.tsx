
'use client';
import { useState, useRef, useEffect, type ReactNode } from 'react';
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
  Upload,
  Camera,
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle,
  File as FileIcon,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { verifyProof } from '@/ai/flows/proof-verification-engine';
import { cn } from '@/lib/utils';
import { useFirestore, useUser } from "@/firebase";
import { collection, serverTimestamp, doc, increment } from "firebase/firestore";
import type { Gig, GigTemplate } from "@/lib/types";
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

interface GigSubmitEvidenceModalProps {
    gig?: Gig;
    gigTemplate?: Omit<GigTemplate, 'id'>;
    children: ReactNode;
    onGigAccepted?: (gigName: string) => void;
}


export default function GigSubmitEvidenceModal({ gig, gigTemplate, children, onGigAccepted }: GigSubmitEvidenceModalProps) {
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

  const firestore = useFirestore();
  const { user } = useUser();

  const task = 'verify-gig';
  
  const currentGigDetails = gig ? {
      title: gig.title,
      reward: gig.reward,
      description: gig.instructions || ''
  } : gigTemplate ? {
      title: gigTemplate.name,
      reward: gigTemplate.rewardAmount,
      description: gigTemplate.description
  } : null;


  const getCameraPermission = async () => {
    if (hasCameraPermission !== undefined) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasCameraPermission(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description:
          'Please enable camera permissions in your browser settings.',
      });
    }
  };

  useEffect(() => {
    if (open && useCamera && hasCameraPermission === undefined) {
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

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [open, useCamera, hasCameraPermission, getCameraPermission]); 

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

    if (!firestore || !user || !currentGigDetails) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to submit.' });
        setIsSubmitting(false);
        return;
    }

    let currentPhotoDataUri = photoDataUri;
    if (useCamera && !currentPhotoDataUri) {
      const canvas = document.createElement('canvas');
      if (videoRef.current) {
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
          context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          currentPhotoDataUri = canvas.toDataURL('image/jpeg');
          setPhotoDataUri(currentPhotoDataUri);
        }
      }
    }

    if (!currentPhotoDataUri) {
      toast({ variant: 'destructive', title: 'No Photo', description: 'Please upload or take a photo.' });
      setIsSubmitting(false);
      return;
    }

    if (!location) {
      toast({ variant: 'destructive', title: 'No Location', description: 'Could not determine location.' });
      setIsSubmitting(false);
      return;
    }
    
    try {
      let gigId: string;
      let gigRef: any;

      if (gig) {
        // This is an existing gig, just update its status
        gigId = gig.id;
        gigRef = doc(firestore, 'gigs', gigId);
        updateDocumentNonBlocking(gigRef, { status: 'submitted' });

      } else if (gigTemplate) {
        // This is a new gig from a template, create it first
        const newGigData: Omit<Gig, 'id'> = {
          title: currentGigDetails.title,
          reward: currentGigDetails.reward,
          instructions: currentGigDetails.description,
          status: 'submitted',
          farmerId: user.uid,
          createdAt: serverTimestamp(),
        };
        // We await here because we need the gigId for the next steps.
        const gigDocRef = await addDocumentNonBlocking(collection(firestore, 'gigs'), newGigData);
        gigId = gigDocRef.id;
        gigRef = gigDocRef;
        onGigAccepted?.(currentGigDetails.title);
      } else {
        throw new Error("No gig or gig template provided");
      }


      // 2. Run AI verification
      const result = await verifyProof({
        gigId: gigId,
        photoDataUri: currentPhotoDataUri,
        gpsData: `${location.lat}, ${location.lng}`,
        sensorData: 'temp: 25C, humidity: 60%',
        task: task,
      });

      // 3. Create the submission document
      addDocumentNonBlocking(
        collection(firestore, `gigs/${gigId}/submissions`), {
          submissionDate: serverTimestamp(),
          proofs: {
            photo: 'stored_in_ai_flow', 
            gps: `${location.lat}, ${location.lng}`
          },
          verificationResult: result
      });

      // 4. Update status and award points if verified
      if (result.isVerified) {
        updateDocumentNonBlocking(gigRef, { status: 'verified' });
        
        const farmerRef = doc(firestore, 'farmers', user.uid);
        updateDocumentNonBlocking(farmerRef, {
            walletBalance: increment(currentGigDetails.reward)
        });

        // Create a transaction document
        const transactionRef = collection(firestore, `farmers/${user.uid}/transactions`);
        addDocumentNonBlocking(transactionRef, {
            farmerId: user.uid,
            type: 'award',
            amount: currentGigDetails.reward,
            description: `Reward for: ${currentGigDetails.title}`,
            createdAt: serverTimestamp(),
        });

        toast({
          title: 'Evidence Submitted & Verified!',
          description: (
            <div className="flex items-start gap-2">
              <CheckCircle className="text-green-500" />
              <div>
                <p>+ {currentGigDetails.reward} points awarded!</p>
                <p className="text-xs">{result.reason}</p>
              </div>
            </div>
          ),
        });
      } else {
        updateDocumentNonBlocking(gigRef, { status: 'rejected' });
        toast({
          variant: 'destructive',
          title: 'Evidence Submitted, But Rejected',
          description: (
            <div className="flex items-start gap-2">
              <XCircle className="text-red-500" />
              <div>
                <p>Confidence: {(result.confidenceScore * 100).toFixed(0)}%</p>
                <p>{result.reason}</p>
              </div>
            </div>
          ),
        });
      }
      setOpen(false);
    } catch (error) {
      console.error('Submission or AI analysis failed', error);
      toast({
        variant: 'destructive',
        title: 'Submission Error',
        description: (
          <div className="flex items-start gap-2">
            <AlertCircle />
            <p>An unexpected error occurred. Please try again.</p>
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
    getCameraPermission();
  }

  if (!currentGigDetails) {
      return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild>{children}</DialogTrigger><DialogContent><p>Error: No gig information provided.</p></DialogContent></Dialog>;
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
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Submit Evidence for: {currentGigDetails.title}</DialogTitle>
          <DialogDescription>
            Provide proof for completing this gig. AI verification will run automatically.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
             <div className="flex justify-center space-x-4">
              <Button
                type="button"
                variant={!useCamera ? 'default' : 'outline'}
                onClick={() => { setUseCamera(false); resetState(); }}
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
                <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={resetState}>
                  Clear
                </Button>
              </div>
            ) : (
              <div>
                {useCamera ? (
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
                        <AlertDescription>Please allow camera access to use this feature.</AlertDescription>
                      </Alert>
                    )}
                    {hasCameraPermission === true && (
                      <Button type="button" className="w-full" onClick={capturePhoto}>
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
              </div>
            )}

            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">GPS</Label>
              <div className="col-span-3 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>
                  {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Fetching location...'}
                </span>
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
            <Button type="submit" disabled={isSubmitting || !photoDataUri || !location}>
              {isSubmitting ? 'Submitting...' : 'Submit for Analysis'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
