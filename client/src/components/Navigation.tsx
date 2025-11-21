import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { EVENT_NAME, APP_LOGO } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { Menu, X, LogOut, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import GlobalSearch from "./GlobalSearch";

function LogoutButton() {
  const [, setLocation] = useLocation();
  const { logout: performLogout, loading } = useAuth();

  const handleLogout = async () => {
    try {
      await performLogout();
      toast.success("Logged out successfully");
      setLocation("/");
      // Small delay to ensure state is cleared before reload
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleLogout}
      disabled={loading}
    >
      <LogOut className="mr-2 h-4 w-4" />
      {loading ? "Logging out..." : "Logout"}
    </Button>
  );
}

export default function Navigation() {
  const [location] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/schedule", label: "Schedule" },
    { href: "/speakers", label: "Speakers" },
    { href: "/exhibitors", label: "Exhibitors" },
    { href: "/directory", label: "Network" },
    { href: "/resources", label: "Resources" },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-3 flex-shrink-0 cursor-pointer">
              <img src={APP_LOGO} alt="E-novate" className="h-8 w-auto" />
            </div>
          </Link>

          {/* Desktop Search */}
          <div className="hidden lg:flex flex-1 max-w-md">
            <GlobalSearch />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6 flex-shrink-0">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  Dashboard
                </Link>
                {user?.role === "admin" && (
                  <Link
                    href="/admin"
                    className="text-sm font-medium hover:text-primary transition-colors"
                  >
                    Admin
                  </Link>
                )}
                <LogoutButton />
              </>
            ) : (
              <>
                <Button variant="outline" asChild>
                  <Link href="/login">
                    <LogIn className="mr-2 h-4 w-4" />
                    Login
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Register Now</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Hamburger Menu */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col gap-6 mt-6">
                  {/* Mobile Logo */}
                  <div className="flex items-center gap-3">
                    <img src={APP_LOGO} alt="E-novate" className="h-8 w-auto" />
                  </div>

                  {/* Mobile Search */}
                  <GlobalSearch />

                  {/* Mobile Nav Links */}
                  <div className="flex flex-col gap-4">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeMobileMenu}
                        className="text-lg font-medium hover:text-primary transition-colors py-2"
                      >
                        {item.label}
                      </Link>
                    ))}
                    {isAuthenticated ? (
                      <>
                        <Link
                          href="/dashboard"
                          onClick={closeMobileMenu}
                          className="text-lg font-medium hover:text-primary transition-colors py-2"
                        >
                          Dashboard
                        </Link>
                        {user?.role === "admin" && (
                          <Link
                            href="/admin"
                            onClick={closeMobileMenu}
                            className="text-lg font-medium hover:text-primary transition-colors py-2"
                          >
                            Admin
                          </Link>
                        )}
                        <div className="mt-4">
                          <LogoutButton />
                        </div>
                      </>
                    ) : (
                      <>
                        <Button variant="outline" asChild className="mt-4 w-full">
                          <Link href="/login" onClick={closeMobileMenu}>
                            <LogIn className="mr-2 h-4 w-4" />
                            Login
                          </Link>
                        </Button>
                        <Button asChild className="w-full">
                          <Link href="/register" onClick={closeMobileMenu}>
                            Register Now
                          </Link>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Search (below nav on small screens) */}
        <div className="lg:hidden pb-3 md:hidden">
          <GlobalSearch />
        </div>
      </div>
    </nav>
  );
}
