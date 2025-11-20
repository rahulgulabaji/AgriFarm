'use client';

import { useMemo } from 'react';
import { notFound, useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import SubmitEvidenceModal from '@/components/dashboard/submit-evidence-modal';
import {
  BrainCircuit,
  Leaf,
  Bot,
  Droplets,
  Languages,
  Sparkles,
  Syringe,
  TestTube2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const featuresMap: Record<
  string,
  {
    icon: LucideIcon;
    title: string;
    description: string;
    longDescription: string;
    action: 'submit' | 'chat' | 'view';
  }
> = {
  'ai-crop-stage-recognition': {
    icon: TestTube2,
    title: 'AI Crop Stage Recognition',
    description:
      'Automatically identify the growth stage of your crops from photos to time your actions perfectly.',
    longDescription:
      'Upload a photo of your crop, and our AI will analyze it to determine the current growth stage (e.g., vegetative, flowering, fruiting). This information is crucial for applying the right treatments and interventions at the right time, maximizing your yield potential.',
    action: 'submit',
  },
  'ai-irrigation-recommendation': {
    icon: Droplets,
    title: 'AI Irrigation Recommendation',
    description:
      'Get smart recommendations on when and how much to water your crops, saving water and improving yield.',
    longDescription:
      'Our AI analyzes weather data, soil moisture readings, and crop type to provide precise irrigation schedules. Prevent over-watering or under-watering, conserve a vital resource, and ensure your plants get the hydration they need to thrive.',
    action: 'view',
  },
  'ai-disease-pest-early-detection': {
    icon: Syringe,
    title: 'AI Disease/Pest Early Detection',
    description:
      'Upload photos of your plants to detect diseases and pests early, with recommendations for treatment.',
    longDescription:
      'Caught a potential issue? Just take a photo. Our AI vision model, trained on thousands of plant images, can identify common diseases and pests. You’ll get an early warning and actionable advice on how to treat the problem before it spreads.',
    action: 'submit',
  },
  'ai-yield-prediction': {
    icon: Sparkles,
    title: 'AI Yield Prediction',
    description:
      'Forecast your crop yield based on historical data, weather patterns, and current crop health.',
    longDescription:
      'Plan for the future with confidence. By analyzing your farm\'s historical data, local weather forecasts, and the current health of your crops, our AI provides a data-driven prediction of your future yield. This helps with financial planning and securing buyers.',
    action: 'view',
  },
  'ai-fertilizer-schedule': {
    icon: Leaf,
    title: 'AI Fertilizer Schedule',
    description:
      'Receive a customized fertilizer schedule for your specific crops and soil conditions.',
    longDescription:
      'Nutrient management is key. Based on your crop type, soil test results, and growth stage, our AI generates an optimal fertilizer application schedule. This ensures your crops get the nutrients they need without wasteful overuse.',
    action: 'view',
  },
  'voice-based-assistant': {
    icon: Languages,
    title: 'Voice-based Assistant',
    description:
      'Interact with the AgriGigs platform using your local language through our voice assistant.',
    longDescription:
      "Accessibility is important. Use your voice to get information, report progress on gigs, and ask questions in your preferred local language. Our assistant is designed to be a helpful partner in your daily farming activities.",
    action: 'chat',
  },
  'ai-agent-for-gig-suggestions': {
    icon: Bot,
    title: 'AI Agent for Gig Suggestions',
    description:
      'An AI agent that suggests tomorrow’s most important micro-gigs based on weather forecasts and crop data.',
    longDescription:
      "Your personal farming assistant. Every day, our AI agent analyzes incoming weather data, your crops' current stage, and other factors to suggest the most critical and impactful micro-gigs for you to tackle tomorrow. Stay one step ahead.",
    action: 'view',
  },
  'crop-health-scoring': {
    icon: BrainCircuit,
    title: 'Crop Health Scoring',
    description:
      'Get a comprehensive health score for your crops based on analysis of images and sensor data.',
    longDescription:
      'Understand your crop health at a glance. By combining visual data from photos with IoT sensor readings (like soil moisture and temperature), our AI calculates a holistic health score for your crops, helping you identify which areas need the most attention.',
    action: 'submit',
  },
};

export default function SmartFarmingFeaturePage() {
  const params = useParams();
  const featureSlug = params.feature as string;

  const feature = useMemo(() => {
    return featuresMap[featureSlug];
  }, [featureSlug]);

  if (!feature) {
    notFound();
  }

  const { icon: Icon, title, longDescription } = feature;

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <Icon className="w-12 h-12 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl">{title}</CardTitle>
          <CardDescription className="text-lg">{longDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-muted-foreground">Try it now!</p>
          {feature.action === 'submit' && <SubmitEvidenceModal task={featureSlug} />}
          {feature.action === 'chat' && (
            <p className="text-center text-sm text-muted-foreground">
              Voice Assistant coming soon!
            </p>
          )}
           {feature.action === 'view' && (
            <p className="text-center text-sm text-muted-foreground">
              This feature is not yet interactive.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}