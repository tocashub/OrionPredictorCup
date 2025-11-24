import { useMemo, useState } from "react";
import { formatEther } from "viem";
import Header from "@/components/Header";
import { useMarkets } from "@/hooks/useMarkets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface LeaderboardEntry {
  address: string;
  totalBets: number;
  totalStaked: bigint;
  wonBets: number;
  lostBets: number;
  winRate: number;
  estimatedProfit: bigint;
}

const Leaderboard = () => {
  const { markets, isLoading } = useMarkets();
  const [activeTab, setActiveTab] = useState("profit");

  const leaderboardData = useMemo(() => {
    const userMap = new Map<string, LeaderboardEntry>();

    markets.forEach(market => {
      if (!market.myPosition?.exists) return;

      // This is simplified - in production, you'd fetch all users' positions from events
      // For now, we'll just show the current user's data as an example
      const address = "Current User";

      if (!userMap.has(address)) {
        userMap.set(address, {
          address,
          totalBets: 0,
          totalStaked: BigInt(0),
          wonBets: 0,
          lostBets: 0,
          winRate: 0,
          estimatedProfit: BigInt(0)
        });
      }

      const entry = userMap.get(address)!;
      entry.totalBets++;
      entry.totalStaked += market.myPosition.stake;

      // Cannot determine win/loss without knowing encrypted vote direction
      // Profit calculation would require claim status check in V2
    });

    userMap.forEach((entry) => {
      if (entry.totalBets > 0) {
        entry.winRate = (entry.wonBets / entry.totalBets) * 100;
      }
    });

    return Array.from(userMap.values());
  }, [markets]);

  const sortedByProfit = useMemo(() => {
    return [...leaderboardData].sort((a, b) =>
      Number(b.estimatedProfit - a.estimatedProfit)
    );
  }, [leaderboardData]);

  const sortedByVolume = useMemo(() => {
    return [...leaderboardData].sort((a, b) =>
      Number(b.totalStaked - a.totalStaked)
    );
  }, [leaderboardData]);

  const sortedByWinRate = useMemo(() => {
    return [...leaderboardData].sort((a, b) => b.winRate - a.winRate);
  }, [leaderboardData]);

  const renderLeaderboardTable = (data: LeaderboardEntry[], sortBy: "profit" | "volume" | "winrate") => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Rank</TableHead>
          <TableHead>Address</TableHead>
          <TableHead className="text-right">Total Bets</TableHead>
          <TableHead className="text-right">Volume</TableHead>
          <TableHead className="text-right">Win Rate</TableHead>
          <TableHead className="text-right">
            {sortBy === "profit" ? "Profit/Loss" : "Total Staked"}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length === 0 ? (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
              No data available yet. Be the first to place a bet!
            </TableCell>
          </TableRow>
        ) : (
          data.map((entry, index) => (
            <TableRow key={entry.address}>
              <TableCell>
                <div className="font-semibold">
                  {index === 0 && "🥇"}
                  {index === 1 && "🥈"}
                  {index === 2 && "🥉"}
                  {index > 2 && `#${index + 1}`}
                </div>
              </TableCell>
              <TableCell>
                <div className="font-mono text-sm">
                  {entry.address.length > 42
                    ? `${entry.address.slice(0, 6)}...${entry.address.slice(-4)}`
                    : entry.address}
                </div>
              </TableCell>
              <TableCell className="text-right">{entry.totalBets}</TableCell>
              <TableCell className="text-right font-mono">
                {formatEther(entry.totalStaked)} ETH
              </TableCell>
              <TableCell className="text-right">
                <Badge variant={entry.winRate >= 50 ? "default" : "secondary"}>
                  {entry.winRate.toFixed(1)}%
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                {sortBy === "profit" ? (
                  <span
                    className={`font-semibold ${
                      entry.estimatedProfit >= BigInt(0)
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {entry.estimatedProfit >= BigInt(0) ? "+" : ""}
                    {formatEther(entry.estimatedProfit)} ETH
                  </span>
                ) : (
                  <span className="font-mono">{formatEther(entry.totalStaked)} ETH</span>
                )}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Leaderboard</h2>
          <p className="text-muted-foreground">
            Top performers in the Orion Predictor Cup
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full md:w-auto grid-cols-3 md:inline-grid">
            <TabsTrigger value="profit">By Profit</TabsTrigger>
            <TabsTrigger value="volume">By Volume</TabsTrigger>
            <TabsTrigger value="winrate">By Win Rate</TabsTrigger>
          </TabsList>

          <TabsContent value="profit">
            <Card>
              <CardHeader>
                <CardTitle>Top Traders by Profit</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : (
                  renderLeaderboardTable(sortedByProfit, "profit")
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="volume">
            <Card>
              <CardHeader>
                <CardTitle>Top Traders by Volume</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : (
                  renderLeaderboardTable(sortedByVolume, "volume")
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="winrate">
            <Card>
              <CardHeader>
                <CardTitle>Top Traders by Win Rate</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : (
                  renderLeaderboardTable(sortedByWinRate, "winrate")
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Leaderboard;
