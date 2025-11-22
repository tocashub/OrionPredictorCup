import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Orion Predictor Cup - FHE Prediction Market',
  projectId: 'c6c9746e38da6ca59d875f5e5cfb1a25',
  chains: [sepolia],
  ssr: false,
});
