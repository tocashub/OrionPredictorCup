import { useState, useMemo } from "react";
import { formatEther } from "viem";
import { useAccount } from "wagmi";

import Header from "@/components/Header";
import CategoryTabs from "@/components/CategoryTabs";
import MarketCard from "@/components/MarketCard";
import {
  useMarkets,
  type MarketInfo,
  usePlacePosition
} from "@/hooks/useMarkets";
import { encryptVote, initializeFHE } from "@/lib/fhe";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [tradeMarket, setTradeMarket] = useState<MarketInfo | null>(null);
  const [tradeDirection, setTradeDirection] = useState<"yes" | "no">("yes");
  const [shares, setShares] = useState(10); // Number of shares to buy
  const [isEncrypting, setIsEncrypting] = useState(false);
  const { markets, isLoading } = useMarkets();
  const placePosition = usePlacePosition();
  const { toast } = useToast();
  const { address } = useAccount();

  const filteredMarkets = useMemo(() => {
    if (selectedCategory === "all") return markets;
    return markets.filter((market) => market.category === selectedCategory);
  }, [markets, selectedCategory]);

  const handleTrade = (market: MarketInfo, voteYes: boolean) => {
    setTradeMarket(market);
    setTradeDirection(voteYes ? "yes" : "no");
  };

  const handleSubmitTrade = async () => {
    if (!tradeMarket) return;
    if (!address) {
      toast({ title: "Connect wallet", description: "Please connect your wallet first", variant: "destructive" });
      return;
    }

    let txHash: `0x${string}` | null = null;

    try {
      setIsEncrypting(true);

      // Calculate payment amount
      const payment = tradeMarket.sharePrice * BigInt(shares);

      // Step 1: Encrypt the vote direction (YES/NO)
      toast({
        title: "Encrypting...",
        description: "Encrypting your vote with FHE..."
      });
      await initializeFHE();
      const { handle, proof } = await encryptVote(tradeDirection === "yes", address);

      // Step 2: Submit transaction
      toast({
        title: "Transaction submitted",
        description: "Waiting for confirmation..."
      });

      txHash = await placePosition({
        marketId: tradeMarket.marketId,
        shares: BigInt(shares),
        encryptedVoteYes: handle,
        proof,
        payment
      });

      // Step 3: Success notification with transaction link
      const explorerUrl = `https://sepolia.etherscan.io/tx/${txHash}`;
      toast({
        title: "Position confirmed!",
        description: (
          <div className="flex flex-col gap-1">
            <span>You bought {shares} shares for {formatEther(payment)} ETH</span>
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 underline text-sm"
            >
              View on Etherscan →
            </a>
          </div>
        )
      });
      setTradeMarket(null);
    } catch (error) {
      const explorerUrl = txHash ? `https://sepolia.etherscan.io/tx/${txHash}` : null;
      toast({
        title: "Transaction failed",
        description: (
          <div className="flex flex-col gap-1">
            <span>{error instanceof Error ? error.message : "Unknown error"}</span>
            {explorerUrl && (
              <a
                href={explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-600 underline text-sm"
              >
                View on Etherscan →
              </a>
            )}
          </div>
        ),
        variant: "destructive"
      });
    } finally {
      setIsEncrypting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <CategoryTabs
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">
              {selectedCategory === "all"
                ? "All Markets"
                : `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Markets`}
            </h2>
            <p className="text-muted-foreground">
              {isLoading
                ? "Fetching markets..."
                : `${filteredMarkets.length} prediction markets available`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="text-muted-foreground">Loading markets from chain...</div>
        ) : filteredMarkets.length === 0 ? (
          <div className="text-muted-foreground">
            No markets found for the selected category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMarkets.map((market) => (
              <MarketCard key={market.marketId} market={market} onTrade={handleTrade} />
            ))}
          </div>
        )}
      </main>

      <Dialog open={Boolean(tradeMarket)} onOpenChange={(open) => !open && setTradeMarket(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Place {tradeDirection.toUpperCase()} position
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              {tradeMarket?.question}
            </p>
          </DialogHeader>

          {tradeMarket && (
            <div className="space-y-6">
              <div className="rounded-lg border border-border/60 p-4 text-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span>Price per share</span>
                  <span className="font-semibold">{formatEther(tradeMarket.sharePrice)} ETH</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total pool</span>
                  <span className="font-semibold">{formatEther(tradeMarket.totalStaked)} ETH</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total shares sold</span>
                  <span className="font-semibold">{tradeMarket.totalShares.toString()}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="font-semibold">You will pay</span>
                  <span className="font-bold text-primary">
                    {formatEther(tradeMarket.sharePrice * BigInt(shares))} ETH
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  variant={tradeDirection === "yes" ? "default" : "outline"}
                  onClick={() => setTradeDirection("yes")}
                >
                  Vote YES
                </Button>
                <Button
                  className="flex-1"
                  variant={tradeDirection === "no" ? "default" : "outline"}
                  onClick={() => setTradeDirection("no")}
                >
                  Vote NO
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Number of shares: {shares}</Label>
                <Slider
                  value={[shares]}
                  min={1}
                  max={100}
                  step={1}
                  onValueChange={([val]) => setShares(val)}
                />
                <p className="text-xs text-muted-foreground">
                  Your voting direction (YES/NO) will be encrypted with FHE
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              disabled={isEncrypting || !tradeMarket}
              onClick={handleSubmitTrade}
              className="w-full"
            >
              {isEncrypting ? "Submitting..." : "Submit Position"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
