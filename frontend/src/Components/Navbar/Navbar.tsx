import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Moon, Sun, ChevronDown } from 'lucide-react'
import { useAuth } from '../../Context/useAuth'
import { useTheme } from '../../Context/useTheme'
import Logo from '../Logo/Logo'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import { Button } from '@/Components/ui/button'
import { Avatar, AvatarFallback } from '@/Components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu'

interface Props {}

// Bară de navigare „lipicioasă”, semi-transparentă (shadcn/ui: Button, Avatar, DropdownMenu)
const Navbar = (props: Props) => {
  const { isLoggedIn, user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const initial = user?.userName?.[0]?.toUpperCase() ?? "?"

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" aria-label="Acasă">
            <Logo />
          </Link>
          {isLoggedIn() && (
            <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex">
              <NavLink to="/search" className={({ isActive }) => (isActive ? 'bg-muted text-foreground' : '')}>
                <LayoutDashboard />
                Panou principal
              </NavLink>
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isLoggedIn() ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-10 gap-2 pl-1.5 pr-2.5">
                  <Avatar>
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold">{initial}</AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[10rem] truncate font-medium sm:inline">{user?.userName}</span>
                  <ChevronDown className="text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <div className="text-sm font-semibold">{user?.userName}</div>
                  <div className="truncate text-xs text-muted-foreground">{user?.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate('/search')}>
                  <LayoutDashboard /> Panou principal
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={toggleTheme}>
                  {theme === 'dark' ? <Sun /> : <Moon />}
                  {theme === 'dark' ? 'Temă luminoasă' : 'Temă întunecată'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={logout}>
                  <LogOut /> Deconectare
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/login">Autentificare</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Înregistrare</Link>
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
