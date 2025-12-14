"use client";

/**
 * ============================================================================
 * IOTA CONTRACT INTEGRATION HOOK
 * ============================================================================
 *
 * This hook contains ALL the contract interaction logic.
 *
 * To customize your dApp, modify the configuration section below.
 *
 * ============================================================================
 */

import { useState } from "react";
import {
  useIotaClient,
  useSignAndExecuteTransaction,
  useIotaClientQuery,
} from "@iota/dapp-kit";
import { Transaction } from "@iota/iota-sdk/transactions";
import { useNetworkVariable } from "@/lib/config";
import type { IotaObjectData } from "@iota/iota-sdk/client";

// ============================================================================
// CONTRACT CONFIGURATION
// ============================================================================
export const CONTRACT_MODULE = "contract";
export const CONTRACT_METHODS = {
  CREATE_POOL: "create_pool",
  STAKE: "stake",
  UNSTAKE: "unstake",
} as const;

// ============================================================================
// DATA EXTRACTION
// ============================================================================
function getPoolFields(data: IotaObjectData): { totalStaked: number } | null {
  if (data.content?.dataType !== "moveObject") {
    return null;
  }

  const fields = data.content.fields as Record<string, unknown>;
  if (!fields) return null;

  console.log("Pool fields:", JSON.stringify(fields, null, 2));

  const totalStaked =
    typeof fields.total_staked === "string"
      ? parseInt(fields.total_staked, 10)
      : (fields.total_staked as number);

  return { totalStaked: totalStaked || 0 };
}

// ============================================================================
// MAIN HOOK
// ============================================================================
export interface ContractData {
  totalStaked: number;
}

export interface ContractState {
  isLoading: boolean;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  hash: string | undefined;
  error: Error | null;
}

export interface ContractActions {
  createPool: () => Promise<void>;
  stake: (amount: string) => Promise<void>;
  unstake: (amount: string) => Promise<void>;
  clearPool: () => void;
}

export const useContract = () => {
  const packageId = useNetworkVariable("packageId");
  const iotaClient = useIotaClient();
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction();
  const [poolId, setPoolId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("stakingPoolId");
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [hash, setHash] = useState<string | undefined>();
  const [transactionError, setTransactionError] = useState<Error | null>(null);

  // Fetch pool data
  const {
    data,
    isPending: isFetching,
    error: queryError,
    refetch,
  } = useIotaClientQuery(
    "getObject",
    {
      id: poolId!,
      options: { showContent: true },
    },
    {
      enabled: !!poolId,
    }
  );

  // Extract fields
  const fields = data?.data ? getPoolFields(data.data) : null;
  const poolExists = !!data?.data;
  const hasValidData = !!fields;

  // Create pool
  const createPool = async () => {
    if (!packageId) return;

    try {
      setIsLoading(true);
      setTransactionError(null);
      setHash(undefined);
      const tx = new Transaction();
      tx.moveCall({
        arguments: [],
        target: `${packageId}::${CONTRACT_MODULE}::${CONTRACT_METHODS.CREATE_POOL}`,
      });

      signAndExecute(
        {
          transaction: tx as never,
        },
        {
          onSuccess: async ({ digest }) => {
            setHash(digest);
            try {
              const { effects } = await iotaClient.waitForTransaction({
                digest,
                options: { showEffects: true },
              });
              const newPoolId = effects?.created?.[0]?.reference?.objectId;
              if (newPoolId) {
                setPoolId(newPoolId);
                if (typeof window !== "undefined") {
                  localStorage.setItem("stakingPoolId", newPoolId);
                }
                setIsLoading(false);
              } else {
                setIsLoading(false);
                console.warn("No pool ID found in transaction effects");
              }
            } catch (waitError) {
              console.error("Error waiting for transaction:", waitError);
              setIsLoading(false);
            }
          },
          onError: (err) => {
            const error = err instanceof Error ? err : new Error(String(err));
            setTransactionError(error);
            console.error("Error:", err);
            setIsLoading(false);
          },
        }
      );
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setTransactionError(error);
      console.error("Error creating pool:", err);
      setIsLoading(false);
    }
  };

  // Stake
  const stake = async (amount: string) => {
    if (!poolId || !packageId) return;

    try {
      setIsLoading(true);
      setTransactionError(null);
      const tx = new Transaction();
      const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(amount)]);
      tx.moveCall({
        arguments: [tx.object(poolId), coin],
        target: `${packageId}::${CONTRACT_MODULE}::${CONTRACT_METHODS.STAKE}`,
      });

      signAndExecute(
        {
          transaction: tx as never,
        },
        {
          onSuccess: async ({ digest }) => {
            setHash(digest);
            await iotaClient.waitForTransaction({ digest });
            await refetch();
            setIsLoading(false);
          },
          onError: (err) => {
            const error = err instanceof Error ? err : new Error(String(err));
            setTransactionError(error);
            console.error("Error:", err);
            setIsLoading(false);
          },
        }
      );
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setTransactionError(error);
      console.error("Error staking:", err);
      setIsLoading(false);
    }
  };

  // Unstake
  const unstake = async (amount: string) => {
    if (!poolId || !packageId) return;

    try {
      setIsLoading(true);
      setTransactionError(null);
      const tx = new Transaction();
      tx.moveCall({
        arguments: [tx.object(poolId), tx.pure.u64(amount)],
        target: `${packageId}::${CONTRACT_MODULE}::${CONTRACT_METHODS.UNSTAKE}`,
      });

      signAndExecute(
        {
          transaction: tx as never,
        },
        {
          onSuccess: async ({ digest }) => {
            setHash(digest);
            await iotaClient.waitForTransaction({ digest });
            await refetch();
            setIsLoading(false);
          },
          onError: (err) => {
            const error = err instanceof Error ? err : new Error(String(err));
            setTransactionError(error);
            console.error("Error:", err);
            setIsLoading(false);
          },
        }
      );
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setTransactionError(error);
      console.error("Error unstaking:", err);
      setIsLoading(false);
    }
  };

  const contractData: ContractData | null = fields
    ? { totalStaked: fields.totalStaked }
    : null;

  const clearPool = () => {
    setPoolId(null);
    setTransactionError(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("stakingPoolId");
    }
  };

  const actions: ContractActions = {
    createPool,
    stake,
    unstake,
    clearPool,
  };

  const contractState: ContractState = {
    isLoading: (isLoading && !poolId) || isPending || isFetching,
    isPending,
    isConfirming: false,
    isConfirmed: !!hash && !isLoading && !isPending,
    hash,
    error: queryError || transactionError,
  };

  return {
    data: contractData,
    actions,
    state: contractState,
    poolId,
    poolExists,
    hasValidData,
  };
};
