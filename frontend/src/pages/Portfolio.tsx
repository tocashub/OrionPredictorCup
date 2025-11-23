import { useMemo } from "react";
import { useAccount } from "wagmi";
import { formatEther } from "viem";
import Header from "@/components/Header";
import { useMarkets } from "@/hooks/useMarkets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const Portfolio = () => {
  const { address } = useAccount();
  const { markets, isLoading } = useMarkets();

  const userPositions = useMemo(() => {
    if (!address) return [];
    return markets.filter(market => market.myPosition?.exists);
  }, [markets, address]);

  const stats = useMemo(() => {
    if (!address) return { totalBets: 0, totalStaked: BigInt(0), activeBets: 0, wonBets: 0 };

    let totalBets = 0;
    let totalStaked = BigInt(0);
    let activeBets = 0;
    let wonBets = 0;

    userPositions.forEach(market => {
      if (market.myPosition?.exists) {
        totalBets++;
        totalStaked += market.myPosition.stake;

        if (!market.resolved && !market.cancelled) {
          activeBets++;
        }

        // Cannot determine win/loss without knowing encrypted vote direction
        // This will be handled by checking if user can claim payout
      }
    });

    return { totalBets, totalStaked, activeBets, wonBets };
  }, [userPositions, address]);

  const winRate = stats.totalBets > 0 ? ((stats.wonBets / stats.totalBets) * 100).toFixed(1) : "0.0";

  if (!address) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
            <p className="text-muted-foreground">
              Please connect your wallet to view your portfolio
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-8">My Portfolio</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Bets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBets}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Staked
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatEther(stats.totalStaked)} ETH</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Bets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeBets}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Win Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{winRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.wonBets} / {stats.totalBets} won
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Betting History</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : userPositions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No bets yet. Start by placing your first prediction!
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Market</TableHead>
                    <TableHead>Stake</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Result</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userPositions.map((market) => (
                    <TableRow key={market.marketId}>
                      <TableCell className="font-medium max-w-md">
                        <div className="truncate">{market.question}</div>
                        <div className="text-xs text-muted-foreground capitalize">
                          {market.category}
                        </div>
                      </TableCell>
                      <TableCell>{formatEther(market.myPosition?.stake || BigInt(0))} ETH</TableCell>
                      <TableCell>
                        {market.cancelled ? (
                          <Badge variant="outline">Cancelled</Badge>
                        ) : market.resolved ? (
                          <Badge variant="outline">Resolved</Badge>
                        ) : (
                          <Badge variant="default">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {market.resolved && !market.cancelled && !market.pushAll ? (
                          market.myPosition?.claimed ? (
                            <span className="text-green-600 font-semibold">Claimed</span>
                          ) : (
                            <span className="text-muted-foreground">Check claims</span>
                          )
                        ) : market.cancelled || market.pushAll ? (
                          market.myPosition?.claimed ? (
                            <span className="text-yellow-600 font-semibold">Refunded</span>
                          ) : (
                            <span className="text-yellow-600 font-semibold">Refund available</span>
                          )
                        ) : (
                          <span className="text-muted-foreground">Pending</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Portfolio;
