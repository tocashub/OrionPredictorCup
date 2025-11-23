import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Link, useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent cursor-pointer">
                PredictMarket
              </h1>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link
                to="/"
                className={`text-sm transition-colors ${
                  isActive('/') ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Markets
              </Link>
              <Link
                to="/portfolio"
                className={`text-sm transition-colors ${
                  isActive('/portfolio') ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Portfolio
              </Link>
              <Link
                to="/leaderboard"
                className={`text-sm transition-colors ${
                  isActive('/leaderboard') ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Leaderboard
              </Link>
              <Link
                to="/how-it-works"
                className={`text-sm transition-colors ${
                  isActive('/how-it-works') ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                How It Works
              </Link>
            </nav>
          </div>
          <ConnectButton />
        </div>
      </div>
    </header>
  );
};

export default Header;
