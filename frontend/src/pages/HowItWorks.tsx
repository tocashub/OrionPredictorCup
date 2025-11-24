import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const HowItWorks = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">How It Works</h2>
          <p className="text-muted-foreground">
            Learn about Orion Predictor Cup and how to participate
          </p>
        </div>

        {/* Demo Video Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Demo Video</CardTitle>
          </CardHeader>
          <CardContent>
            <AspectRatio ratio={16 / 9}>
              <video
                className="w-full h-full rounded-lg"
                controls
                preload="metadata"
              >
                <source src="/bid.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </AspectRatio>
          </CardContent>
        </Card>

        {/* How Prediction Markets Work */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>What are Prediction Markets?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              Prediction markets allow users to bet on the outcome of future events.
              In Orion Predictor Cup, you can buy shares in your prediction (YES or NO)
              on various markets about crypto, stocks, sports, and more.
            </p>
            <p>
              Each market has a <strong>share price</strong> and a resolution deadline.
              You buy multiple shares at the fixed price, and your voting direction (YES/NO)
              is encrypted for privacy. When the market resolves, winners share the total
              pool proportionally based on how many shares they own.
            </p>
          </CardContent>
        </Card>

        {/* How to Place Encrypted Bets */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>How to Buy Shares with Private Voting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              Orion Predictor Cup uses <strong>Fully Homomorphic Encryption (FHE)</strong>
              powered by Zama fhEVM to keep your voting direction (YES/NO) completely private
              while your share purchases are public.
            </p>
            <div className="space-y-2">
              <h4 className="font-semibold">Steps to buy shares:</h4>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>Connect your wallet (MetaMask or other Web3 wallet)</li>
                <li>Browse available markets on the Markets page</li>
                <li>Click "Buy YES" or "Buy NO" on a market you're interested in</li>
                <li>Choose how many shares to purchase (e.g., 10 shares)</li>
                <li>See the total cost: <code>shares × share price</code></li>
                <li>Click "Submit Position" - your voting direction is encrypted with FHE</li>
                <li>Confirm the transaction in your wallet</li>
                <li>Wait for on-chain confirmation</li>
              </ol>
            </div>
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <h4 className="font-semibold">Example:</h4>
              <p className="text-sm">
                Market: "Will Bitcoin reach $150,000 in 30 days?"<br/>
                Share price: 0.001 ETH<br/>
                You buy: 20 shares voting YES<br/>
                Total payment: 20 × 0.001 = <strong>0.02 ETH</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                ✓ Public: You bought 20 shares (0.02 ETH)<br/>
                ✗ Private: Whether you voted YES or NO (encrypted!)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Market Resolution */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>How Markets are Resolved</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              Markets automatically resolve after their deadline passes. The market
              creator or authorized resolver determines the outcome (YES or NO).
            </p>
            <div className="space-y-2">
              <h4 className="font-semibold">Possible outcomes:</h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Normal Resolution:</strong> Market resolves to YES or NO, winners share the pool</li>
                <li><strong>Push All:</strong> Market is declared invalid, all participants get refunds</li>
                <li><strong>Cancelled:</strong> Market is cancelled before resolution, all participants get refunds</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Payouts */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>How Payouts Work - Proportional Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              When a market resolves, the total pool is distributed among winners
              <strong> proportionally to their share ownership</strong>. The more shares
              you own, the bigger your payout!
            </p>
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <h4 className="font-semibold">Payout Formula:</h4>
              <code className="block text-sm mb-2">
                Your Payout = (Total Pool × Your Shares) / Total Winning Shares
              </code>
              <p className="text-sm text-muted-foreground">
                Winners with more shares receive proportionally larger payouts.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Example:</h4>
              <div className="text-sm space-y-1">
                <p className="font-semibold">Scenario:</p>
                <ul className="list-disc list-inside ml-4">
                  <li>Alice buys 50 shares voting YES (pays 0.05 ETH)</li>
                  <li>Bob buys 30 shares voting YES (pays 0.03 ETH)</li>
                  <li>Carol buys 20 shares voting NO (pays 0.02 ETH)</li>
                  <li>Total pool: 0.10 ETH</li>
                  <li>Market resolves to: <strong>YES wins!</strong></li>
                </ul>
                <p className="font-semibold mt-2">Payouts:</p>
                <ul className="list-disc list-inside ml-4">
                  <li>Total YES shares: 80 (Alice 50 + Bob 30)</li>
                  <li>Alice's payout: 0.10 ETH × 50/80 = <strong>0.0625 ETH</strong> (25% profit!)</li>
                  <li>Bob's payout: 0.10 ETH × 30/80 = <strong>0.0375 ETH</strong> (25% profit!)</li>
                  <li>Carol gets: <strong>0 ETH</strong> (voted NO, lost)</li>
                </ul>
              </div>
            </div>
            <p className="text-sm text-yellow-600 dark:text-yellow-500">
              Note: You must manually claim your payout after the market resolves!
            </p>
          </CardContent>
        </Card>

        {/* Privacy Features */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Privacy Features with Zama fhEVM</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              Orion Predictor Cup leverages <strong>Zama's fhEVM</strong> (Fully
              Homomorphic Encryption for Ethereum Virtual Machine) to provide
              unprecedented privacy for prediction markets.
            </p>
            <div className="space-y-2">
              <h4 className="font-semibold">What stays private:</h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Your voting direction:</strong> Whether you voted YES or NO remains encrypted</li>
                <li><strong>Other users' votes:</strong> You can't see which side others chose</li>
                <li><strong>Vote distributions:</strong> YES/NO vote tallies remain hidden until resolution</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">What's public:</h4>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Your share amount:</strong> How many shares you purchased</li>
                <li><strong>Other users' shares:</strong> Total shares bought by all participants</li>
                <li><strong>Market parameters:</strong> Share price, deadline, question, total pool</li>
                <li><strong>Final results:</strong> Outcome and your payout after resolution</li>
              </ul>
            </div>
            <p className="text-sm text-muted-foreground">
              This privacy ensures fair markets where participants can't game the
              system by seeing the current distribution of votes. Even though share
              amounts are public, your actual betting direction remains completely private!
            </p>
          </CardContent>
        </Card>

        {/* Getting Started */}
        <Card>
          <CardHeader>
            <CardTitle>Ready to Get Started?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              Connect your wallet and start exploring prediction markets. Remember:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>This is deployed on Sepolia testnet - use test ETH only</li>
              <li>Always review market details before placing bets</li>
              <li>Your encrypted shares provide privacy protection</li>
              <li>Check the Portfolio page to track your performance</li>
              <li>View the Leaderboard to see top performers</li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default HowItWorks;
