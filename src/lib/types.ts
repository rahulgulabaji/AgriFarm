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
}
