'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import DiseaseDetectionModal from '@/components/dashboard/disease-detection-modal';
import { Stethoscope } from 'lucide-react';

export default function PlantDiseaseDetectionPage() {
  const feature = {
    icon: Stethoscope,
    title: 'AI Plant Disease Detection',
    longDescription:
      'Get an instant diagnosis for your plants. Upload a clear photo of a leaf, and our AI will analyze it for signs of common diseases, pest infestations, or nutrient deficiencies. You will receive a health score and actionable treatment suggestions to help you intervene early and protect your crops.',
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <feature.icon className="w-12 h-12 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl">{feature.title}</CardTitle>
          <CardDescription className="text-lg">
            {feature.longDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-muted-foreground">Try it now!</p>
          <DiseaseDetectionModal />
        </CardContent>
      </Card>
    </div>
  );
}
