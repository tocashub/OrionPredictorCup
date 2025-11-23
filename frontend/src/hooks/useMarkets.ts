import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { formatEther } from "viem";

import { ORION_PREDICTOR_CUP_V2_ADDRESS, ORION_PREDICTOR_CUP_V2_ABI } from "@/config/contractsV2";

export interface MarketInfo {
  marketId: string;
  question: string;
  category: string;
  oracleURI: string;
  creator: `0x${string}`;
  sharePrice: bigint;
  lockTime: bigint;
  totalShares: bigint;
  totalStaked: bigint;
  cancelled: boolean;
  resolved: boolean;
  decryptable: boolean;
  outcomeYes: boolean;
  pushAll: boolean;
  winnerShares: bigint;
  revealedYesShares: bigint;
  revealedNoShares: bigint;
  status: "OPEN" | "LOCKED" | "RESOLVED" | "CANCELLED";
  myPosition?: {
    exists: boolean;
    claimed: boolean;
    shares: bigint;
    stake: bigint;
  };
}

const deriveStatus = (market: {
  cancelled: boolean;
  resolved: boolean;
  lockTime: bigint;
}) => {
  if (market.cancelled) return "CANCELLED";
  if (market.resolved) return "RESOLVED";
  if (Number(market.lockTime) > Date.now() / 1000) return "OPEN";
  return "LOCKED";
};

export function useMarkets() {
  const publicClient = usePublicClient();
  const { address } = useAccount();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["orion", "markets", address],
    enabled: Boolean(publicClient),
    queryFn: async (): Promise<MarketInfo[]> => {
      if (!publicClient) return [];

      const ids = (await publicClient.readContract({
        address: ORION_PREDICTOR_CUP_V2_ADDRESS,
        abi: ORION_PREDICTOR_CUP_V2_ABI,
        functionName: "listMarkets"
      })) as string[];

      if (!ids || ids.length === 0) return [];

      const items = await Promise.all(
        ids.map(async (marketId) => {
          const marketData = (await publicClient.readContract({
            address: ORION_PREDICTOR_CUP_V2_ADDRESS,
            abi: ORION_PREDICTOR_CUP_V2_ABI,
            functionName: "getMarket",
            args: [marketId]
          })) as [
            string, // question
            string, // category
            string, // oracleURI
            `0x${string}`, // creator
            bigint, // sharePrice
            bigint, // lockTime
            bigint, // totalShares
            bigint, // totalStaked
            boolean, // cancelled
            boolean, // resolved
            boolean, // decryptable
            boolean, // outcomeYes
            boolean, // pushAll
            bigint, // winnerShares
            bigint, // revealedYesShares
            bigint  // revealedNoShares
          ];

          const position = address
            ? ((await publicClient.readContract({
                address: ORION_PREDICTOR_CUP_V2_ADDRESS,
                abi: ORION_PREDICTOR_CUP_V2_ABI,
                functionName: "getPosition",
                args: [marketId, address]
              })) as [boolean, boolean, bigint, bigint]) // exists, claimed, shares, stake
            : undefined;

          return {
            marketId,
            question: marketData[0],
            category: marketData[1],
            oracleURI: marketData[2],
            creator: marketData[3],
            sharePrice: marketData[4],
            lockTime: marketData[5],
            totalShares: marketData[6],
            totalStaked: marketData[7],
            cancelled: marketData[8],
            resolved: marketData[9],
            decryptable: marketData[10],
            outcomeYes: marketData[11],
            pushAll: marketData[12],
            winnerShares: marketData[13],
            revealedYesShares: marketData[14],
            revealedNoShares: marketData[15],
            status: deriveStatus({
              cancelled: marketData[8],
              resolved: marketData[9],
              lockTime: marketData[5]
            }),
            myPosition: position
              ? {
                  exists: position[0],
                  claimed: position[1],
                  shares: position[2],
                  stake: position[3]
                }
              : undefined
          } satisfies MarketInfo;
        })
      );

      return items;
    }
  });

  return { markets: data ?? [], isLoading: isLoading || isFetching, refetch };
}

export function usePlacePosition() {
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();

  const place = useMemo(
    () =>
      async ({
        marketId,
        shares,
        encryptedVoteYes,
        proof,
        payment
      }: {
        marketId: string;
        shares: bigint;
        encryptedVoteYes: `0x${string}`;
        proof: `0x${string}`;
        payment: bigint;
      }): Promise<`0x${string}`> => {
        const txHash = await writeContractAsync({
          address: ORION_PREDICTOR_CUP_V2_ADDRESS,
          abi: ORION_PREDICTOR_CUP_V2_ABI,
          functionName: "placePosition",
          args: [marketId, shares, encryptedVoteYes, proof],
          value: payment
        });

        // Wait for transaction confirmation
        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash: txHash });
        }

        await queryClient.invalidateQueries({ queryKey: ["orion", "markets"] });
        return txHash;
      },
    [queryClient, writeContractAsync, publicClient]
  );

  return place;
}

export function useClaimPayout() {
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();

  const claim = useMemo(
    () =>
      async ({ marketId }: { marketId: string }): Promise<`0x${string}`> => {
        const txHash = await writeContractAsync({
          address: ORION_PREDICTOR_CUP_V2_ADDRESS,
          abi: ORION_PREDICTOR_CUP_V2_ABI,
          functionName: "claimPayout",
          args: [marketId]
        });

        // Wait for transaction confirmation
        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash: txHash });
        }

        await queryClient.invalidateQueries({ queryKey: ["orion", "markets"] });
        return txHash;
      },
    [queryClient, writeContractAsync, publicClient]
  );

  return claim;
}

export function useClaimRefund() {
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();

  const claim = useMemo(
    () =>
      async ({ marketId }: { marketId: string }): Promise<`0x${string}`> => {
        const txHash = await writeContractAsync({
          address: ORION_PREDICTOR_CUP_V2_ADDRESS,
          abi: ORION_PREDICTOR_CUP_V2_ABI,
          functionName: "claimRefund",
          args: [marketId]
        });

        // Wait for transaction confirmation
        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash: txHash });
        }

        await queryClient.invalidateQueries({ queryKey: ["orion", "markets"] });
        return txHash;
      },
    [queryClient, writeContractAsync, publicClient]
  );

  return claim;
}
