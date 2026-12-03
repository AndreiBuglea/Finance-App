import { Outlet } from 'react-router-dom';
import Navbar from './Components/Navbar/Navbar';
import { UserProvider } from './Context/useAuth';
import { ThemeProvider } from './Context/useTheme';
import { Toaster } from '@/Components/ui/sonner';
import { TooltipProvider } from '@/Components/ui/tooltip';

function App() {
  return (
    <ThemeProvider>
      <TooltipProvider delayDuration={200}>
        <UserProvider>
          <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main>
              <Outlet />
            </main>
            {/* notificările (shadcn/ui Sonner), urmează tema */}
            <Toaster position="bottom-right" richColors closeButton />
          </div>
        </UserProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;
