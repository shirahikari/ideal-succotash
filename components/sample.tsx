"use client";

import { useCurrentAccount } from "@iota/dapp-kit";
import { useContract } from "@/hooks/useContract";
import { Button, Container, Flex, Heading, Text } from "@radix-ui/themes";
import ClipLoader from "react-spinners/ClipLoader";
import { useState } from "react";

const SampleIntegration = () => {
  const currentAccount = useCurrentAccount();
  const { data, actions, state, poolId, poolExists, hasValidData } =
    useContract();
  const [stakeAmount, setStakeAmount] = useState("");
  const [unstakeAmount, setUnstakeAmount] = useState("");

  const isConnected = !!currentAccount;

  if (!isConnected) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}
      >
        <div style={{ maxWidth: "500px", width: "100%" }}>
          <Heading size="6" style={{ marginBottom: "1rem" }}>
            IOTA Staking dApp
          </Heading>
          <Text>
            Please connect your wallet to interact with the staking pool.
          </Text>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "1rem",
        background: "var(--gray-a2)",
      }}
    >
      <Container style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Heading size="6" style={{ marginBottom: "2rem" }}>
          IOTA Staking Pool
        </Heading>

        {!poolId ? (
          <div>
            <Button
              size="3"
              onClick={actions.createPool}
              disabled={state.isPending}
            >
              {state.isPending ? (
                <>
                  <ClipLoader size={16} style={{ marginRight: "8px" }} />
                  Creating Pool...
                </>
              ) : (
                "Create Staking Pool"
              )}
            </Button>
            {state.error && (
              <div
                style={{
                  marginTop: "1rem",
                  padding: "1rem",
                  background: "var(--red-a3)",
                  borderRadius: "8px",
                }}
              >
                <Text style={{ color: "var(--red-11)" }}>
                  Error:{" "}
                  {(state.error as Error)?.message || String(state.error)}
                </Text>
              </div>
            )}
          </div>
        ) : (
          <div>
            {state.isLoading && !data ? (
              <Text>Loading pool...</Text>
            ) : state.error ? (
              <div
                style={{
                  padding: "1rem",
                  background: "var(--red-a3)",
                  borderRadius: "8px",
                }}
              >
                <Text
                  style={{
                    color: "var(--red-11)",
                    display: "block",
                    marginBottom: "0.5rem",
                  }}
                >
                  Error loading pool
                </Text>
                <Text size="2" style={{ color: "var(--red-11)" }}>
                  {state.error.message || "Pool not found or invalid"}
                </Text>
                <Button
                  size="2"
                  variant="soft"
                  onClick={actions.clearPool}
                  style={{ marginTop: "1rem" }}
                >
                  Clear & Create New
                </Button>
              </div>
            ) : poolExists && !hasValidData ? (
              <div
                style={{
                  padding: "1rem",
                  background: "var(--yellow-a3)",
                  borderRadius: "8px",
                }}
              >
                <Text style={{ color: "var(--yellow-11)" }}>
                  Pool found but data structure is invalid.
                </Text>
              </div>
            ) : data ? (
              <div>
                <div
                  style={{
                    marginBottom: "2rem",
                    padding: "1.5rem",
                    background: "var(--gray-a3)",
                    borderRadius: "8px",
                  }}
                >
                  <Text
                    size="2"
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      color: "var(--gray-a11)",
                    }}
                  >
                    Total Staked in Pool
                  </Text>
                  <Heading size="8">
                    {(data.totalStaked / 1_000_000_000).toFixed(4)} IOTA
                  </Heading>
                  <Text
                    size="1"
                    style={{
                      color: "var(--gray-a11)",
                      marginTop: "1rem",
                      display: "block",
                    }}
                  >
                    Pool ID: {poolId}
                  </Text>
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                  <Heading size="4" style={{ marginBottom: "1rem" }}>
                    Stake Tokens
                  </Heading>
                  <Flex gap="2">
                    <input
                      type="text"
                      placeholder="Amount in nanos (e.g., 1000000000)"
                      value={stakeAmount}
                      onChange={(e) => setStakeAmount(e.target.value)}
                      style={{
                        flex: 1,
                        padding: "0.5rem",
                        borderRadius: "8px",
                        border: "1px solid var(--gray-a6)",
                        background: "var(--gray-a2)",
                      }}
                    />
                    <Button
                      onClick={() => actions.stake(stakeAmount)}
                      disabled={
                        state.isLoading || state.isPending || !stakeAmount
                      }
                    >
                      {state.isLoading || state.isPending ? (
                        <ClipLoader size={16} />
                      ) : (
                        "Stake"
                      )}
                    </Button>
                  </Flex>
                  <Text
                    size="1"
                    style={{
                      marginTop: "0.5rem",
                      display: "block",
                      color: "var(--gray-a11)",
                    }}
                  >
                    1 IOTA = 1,000,000,000 nanos
                  </Text>
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                  <Heading size="4" style={{ marginBottom: "1rem" }}>
                    Unstake Tokens
                  </Heading>
                  <Flex gap="2">
                    <input
                      type="text"
                      placeholder="Amount in nanos (e.g., 1000000000)"
                      value={unstakeAmount}
                      onChange={(e) => setUnstakeAmount(e.target.value)}
                      style={{
                        flex: 1,
                        padding: "0.5rem",
                        borderRadius: "8px",
                        border: "1px solid var(--gray-a6)",
                        background: "var(--gray-a2)",
                      }}
                    />
                    <Button
                      onClick={() => actions.unstake(unstakeAmount)}
                      disabled={
                        state.isLoading || state.isPending || !unstakeAmount
                      }
                    >
                      {state.isLoading || state.isPending ? (
                        <ClipLoader size={16} />
                      ) : (
                        "Unstake"
                      )}
                    </Button>
                  </Flex>
                </div>

                {state.hash && (
                  <div
                    style={{
                      marginTop: "1rem",
                      padding: "1rem",
                      background: "var(--gray-a3)",
                      borderRadius: "8px",
                    }}
                  >
                    <Text
                      size="1"
                      style={{ display: "block", marginBottom: "0.5rem" }}
                    >
                      Transaction Hash
                    </Text>
                    <Text
                      size="2"
                      style={{
                        fontFamily: "monospace",
                        wordBreak: "break-all",
                      }}
                    >
                      {state.hash}
                    </Text>
                    {state.isConfirmed && (
                      <Text
                        size="2"
                        style={{
                          color: "green",
                          marginTop: "0.5rem",
                          display: "block",
                        }}
                      >
                        Transaction confirmed!
                      </Text>
                    )}
                  </div>
                )}

                {state.error && (
                  <div
                    style={{
                      marginTop: "1rem",
                      padding: "1rem",
                      background: "var(--red-a3)",
                      borderRadius: "8px",
                    }}
                  >
                    <Text style={{ color: "var(--red-11)" }}>
                      Error:{" "}
                      {(state.error as Error)?.message || String(state.error)}
                    </Text>
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  padding: "1rem",
                  background: "var(--yellow-a3)",
                  borderRadius: "8px",
                }}
              >
                <Text style={{ color: "var(--yellow-11)" }}>
                  Pool not found
                </Text>
                <Button
                  size="2"
                  variant="soft"
                  onClick={actions.clearPool}
                  style={{ marginTop: "1rem" }}
                >
                  Clear & Create New
                </Button>
              </div>
            )}
          </div>
        )}
      </Container>
    </div>
  );
};

export default SampleIntegration;
