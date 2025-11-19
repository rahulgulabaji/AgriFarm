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
    status: 'open' | 'submitted' | 'verified' | 'rejected';
    farmerId: string;
    instructions?: string;
    fromTemplate?: boolean;
    createdAt?: any;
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

export type Submission = {
    id: string;
    gigId: string;
    submissionDate: any;
    proofIds: string[];
    verificationId?: string;
}

export type Device = {
    id: string;
    farmerId: string;
    type: 'Soil Moisture Sensor' | 'Water Flow Meter' | 'Weather Station' | 'Drone';
    location: string;
    status: 'online' | 'offline';
    lastSeen: any;
    pairedAt: any;
    battery?: number;
};

export type Transaction = {
    id: string;
    farmerId: string;
    type: 'award' | 'redemption';
    amount: number;
    description: string;
    createdAt: any;
}

    