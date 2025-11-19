'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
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
import {
  Upload,
  Camera,
  File as FileIcon,
  Loader2,
  Scaling,
  AlertCircle,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { estimateAcreage, type EstimateAcreageOutput } from '@/ai/flows/acreage-estimation';
import { Badge } from '../ui/badge';

export default function AcreageEstimationModal() {
  const [open, setOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [useCamera, setUseCamera] = useState(true);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<EstimateAcreageOutput | null>(null);

  const { toast } = useToast();

  const getCameraPermission = useCallback(async () => {
    if (typeof navigator.mediaDevices === 'undefined' || !navigator.mediaDevices.getUserMedia) {
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Not Supported',
        description: 'Your browser does not support camera access.',
      });
      return;
    }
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
        description: 'Please enable camera permissions in your browser settings.',
      });
    }
  }, [toast]);

  useEffect(() => {
    if (open && useCamera && hasCameraPermission === undefined) {
      getCameraPermission();
    }
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
      }
    };
  }, [open, useCamera, hasCameraPermission, getCameraPermission]);

  const resetState = () => {
    setPhotoDataUri(null);
    setSelectedFile(null);
    setAnalysisResult(null);
    setIsAnalyzing(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isAnalyzing) {
      setOpen(isOpen);
      if (!isOpen) {
        resetState();
      }
    }
  };

  const handleUseCameraClick = () => {
    setUseCamera(true);
    resetState();
    getCameraPermission();
  };

  const handleUseUploadClick = () => {
    setUseCamera(false);
    resetState();
  };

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

  const handleSubmit = async () => {
    if (!photoDataUri) {
      toast({ variant: 'destructive', title: 'No Photo', description: 'Please provide a photo for analysis.' });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const result = await estimateAcreage({ photoDataUri });
      setAnalysisResult(result);
    } catch (error) {
      console.error('AI analysis failed', error);
      toast({
        variant: 'destructive',
        title: 'AI Analysis Error',
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderInitialContent = () => (
    <>
      <DialogHeader>
        <DialogTitle>Acreage Estimation</DialogTitle>
        <DialogDescription>
          Provide a photo of your field. The AI will estimate its size in acres.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="flex justify-center space-x-4">
          <Button type="button" variant={!useCamera ? 'default' : 'outline'} onClick={handleUseUploadClick}>
            <Upload className="mr-2" /> Upload
          </Button>
          <Button type="button" variant={useCamera ? 'default' : 'outline'} onClick={handleUseCameraClick}>
            <Camera className="mr-2" /> Camera
          </Button>
        </div>

        {photoDataUri ? (
          <div className="relative">
            <img src={photoDataUri} alt="Field" className="w-full aspect-video rounded-md object-cover" />
            <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={resetState}>
              Clear
            </Button>
          </div>
        ) : useCamera ? (
          <div className="space-y-2">
            <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
            {hasCameraPermission === false && <Alert variant="destructive"><AlertTitle>Camera Access Required</AlertTitle><AlertDescription>Please allow camera access to use this feature.</AlertDescription></Alert>}
            {hasCameraPermission === true && <Button type="button" className="w-full" onClick={capturePhoto}><Camera className="mr-2" /> Capture Photo</Button>}
          </div>
        ) : (
          <div>
            <Label htmlFor="picture" className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/75 text-muted-foreground" onClick={() => fileInputRef.current?.click()}>
              <div className="flex flex-col items-center justify-center pt-5 pb-6"><Upload className="w-8 h-8 mb-4" /><p className="mb-2 text-sm"><span className="font-semibold">Click to upload</span></p><p className="text-xs">PNG, JPG, or WEBP</p></div>
              <Input id="picture" type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
            </Label>
            {selectedFile && <div className="mt-2 text-sm text-muted-foreground flex items-center gap-2"><FileIcon /><span>{selectedFile.name}</span></div>}
          </div>
        )}
      </div>
      <DialogFooter>
        <Button onClick={handleSubmit} disabled={!photoDataUri || isAnalyzing}>
          {isAnalyzing ? <><Loader2 className="mr-2 animate-spin" />Analyzing...</> : 'Estimate Acreage'}
        </Button>
      </DialogFooter>
    </>
  );

  const renderResultContent = () => (
    <>
      <DialogHeader>
        <DialogTitle>Estimation Result</DialogTitle>
      </DialogHeader>
      {analysisResult && (
        <div className="space-y-4">
          <div className="relative">
            <img src={photoDataUri!} alt="Analyzed field" className="w-full aspect-video rounded-md object-cover" />
          </div>

          <div className="text-center p-4 bg-muted/50 rounded-lg">
             <p className="text-sm text-muted-foreground">Estimated Area</p>
             <p className="text-4xl font-bold text-primary">{analysisResult.estimatedAcres.toFixed(2)}</p>
             <p className="text-sm">acres</p>
          </div>
          
          <Alert>
            <AlertCircle />
            <AlertTitle className='flex items-center gap-2'>
              AI Analysis
              <Badge variant={
                analysisResult.confidence === 'high' ? 'default' :
                analysisResult.confidence === 'medium' ? 'secondary' : 'destructive'
              }>
                {analysisResult.confidence} confidence
              </Badge>
            </AlertTitle>
            <AlertDescription>
                {analysisResult.analysis}
            </AlertDescription>
          </Alert>
        </div>
      )}
      <DialogFooter>
        <Button onClick={resetState}>Estimate Another</Button>
      </DialogFooter>
    </>
  );

  const renderAnalyzingContent = () => (
    <div className="flex flex-col items-center justify-center py-10 gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h2 className="text-xl font-semibold">AI is analyzing the image...</h2>
        <p className="text-muted-foreground text-center">This may take a moment. Please don't close this window.</p>
    </div>
  )


  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button><Scaling className="mr-2" />Run Estimation</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {isAnalyzing ? renderAnalyzingContent() : analysisResult ? renderResultContent() : renderInitialContent()}
      </DialogContent>
    </Dialog>
  );
}
