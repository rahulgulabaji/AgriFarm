'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/automated-micro-gig-verification.ts';
import '@/ai/flows/proof-verification-engine.ts';
import '@/ai/flows/plant-disease-detection.ts';
import '@/ai/flows/acreage-estimation.ts';
