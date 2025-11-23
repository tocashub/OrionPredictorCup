import { formatEther } from "viem";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MarketInfo } from "@/hooks/useMarkets";

interface MarketCardProps {
  market: MarketInfo;
  onTrade: (market: MarketInfo, voteYes: boolean) => void;
}

const MarketCard = ({ market, onTrade }: MarketCardProps) => {
  // Calculate probability based on revealed shares (if available) or show 50/50
  const yesShare =
    market.decryptable && (Number(market.revealedYesShares) + Number(market.revealedNoShares) > 0)
      ? Math.round(
          (Number(market.revealedYesShares) * 100) /
          (Number(market.revealedYesShares) + Number(market.revealedNoShares))
        )
      : 50;
  const noShare = 100 - yesShare;

  return (
    <Card className="group p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 bg-card">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-muted-foreground">#{market.marketId}</p>
            <h3 className="mt-1 text-lg font-semibold leading-tight group-hover:text-primary transition-colors">
              {market.question}
            </h3>
          </div>
          <Badge variant="secondary" className="shrink-0 text-xs">
            {market.category || "general"}
          </Badge>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Probability</span>
            <div className="flex items-center gap-4">
              <span className="text-yes font-semibold">{yesShare}% Yes</span>
              <span className="text-no font-semibold">{noShare}% No</span>
            </div>
          </div>

          <div className="relative h-3 bg-secondary rounded-full overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-yes to-yes/80 transition-all duration-500"
              style={{ width: `${yesShare}%` }}
            />
            <div
              className="absolute right-0 top-0 h-full bg-gradient-to-l from-no to-no/80 transition-all duration-500"
              style={{ width: `${noShare}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs text-muted-foreground">
            <div>
              Pool:{" "}
              <span className="text-foreground font-medium">
                {formatEther(market.totalStaked)} ETH
              </span>
            </div>
            <div>
              Shares:{" "}
              <span className="text-foreground font-medium">{market.totalShares.toString()}</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div>
              Price per share:{" "}
              <span className="text-foreground font-medium">
                {formatEther(market.sharePrice)} ETH
              </span>
            </div>
            <div>
              Status:{" "}
              <span className="text-foreground font-semibold">{market.status}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            disabled={market.status !== "OPEN"}
            onClick={() => onTrade(market, true)}
            variant="default"
          >
            Buy YES
          </Button>
          <Button
            disabled={market.status !== "OPEN"}
            onClick={() => onTrade(market, false)}
            variant="secondary"
          >
            Buy NO
          </Button>
          {market.myPosition?.exists && (
            <p className="text-xs text-muted-foreground text-right">
              Your position: {market.myPosition.shares.toString()} shares • Stake:{" "}
              {formatEther(market.myPosition.stake)} ETH
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default MarketCard;
