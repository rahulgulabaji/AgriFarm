export type GigTemplate = {
  id: string;
  name: string;
  description: string;
  rewardAmount: number;
  instructions: string;
  requiredProofTypes: string[];
  verificationRules?: string;
};

export type Gig = {
    id: string;
    title: string;
    reward: number;
    status: 'open' | 'in-progress' | 'submitted' | 'verified';
    farmerId: string;
    instructions?: string;
    fromTemplate?: boolean;
}

export type Farmer = {
    id: string;
    name: string;
    phoneNumber?: string;
    avatarUrl?: string;
    location?: string;
    kycStatus?: 'verified' | 'pending' | 'rejected';
    walletBalance?: number;
}

export type Farm = {
    id: string;
    name: string;
    area: number;
    crop: string;
    stage: string;
    irrigation: string;
    soil: string;
}
