import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { useAuth } from "@/contexts/AuthContext";
import { Home, ShoppingBag, ShoppingCart, User, Sun, Moon, Search, Menu, X, Gift, Shield, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [prevCartCount, setPrevCartCount] = useState(cartCount);
  const [cartShake, setCartShake] = useState(false);

  // Cart shake animation on new item
  useEffect(() => {
    if (cartCount > prevCartCount) {
      setCartShake(true);
      setTimeout(() => setCartShake(false), 500);
    }
    setPrevCartCount(cartCount);
  }, [cartCount]);

  useEffect(() => {
    const checkAdmin = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

          if (!error && data) {
            const role = (data as any).role?.toUpperCase();
            setIsAdmin(role === 'ADMIN');
          } else {
            setIsAdmin(false);
          }
        } catch (err) {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchFocused(false);
    }
  };

  const navLinks = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/products", icon: ShoppingBag, label: "Explore" },
    { path: "/gift-finder", icon: Gift, label: "Gifts", highlight: true },
    { path: "/profile", icon: User, label: "Account" },
  ];

  const isDark = resolvedTheme === "dark";

  return (
    <>
      {/* Desktop Nav */}
      <header className="fixed left-0 right-0 top-4 z-50 container px-4 hidden md:block">
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-[72px] items-center justify-between px-8 rounded-3xl glass border border-[var(--border-color)] shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
          style={{ background: "var(--nav-bg)" }}
        >
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-3 shrink-0">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-blue)] to-[var(--accent-purple)] shadow-[var(--glow-blue)] transition-all duration-500 group-hover:rotate-[360deg] group-hover:scale-110">
              <Sparkles className="h-5 w-5 text-white" />
              <div className="absolute inset-0 rounded-2xl bg-[var(--accent-purple)]/30 blur-lg animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl font-black tracking-tighter leading-none gradient-text">SHOP</span>
              <span className="text-[9px] font-black tracking-[0.4em] text-[var(--accent-blue)]">SPHERE</span>
            </div>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8">
            <motion.div
              animate={{ width: isSearchFocused ? "100%" : "80%" }}
              transition={{ duration: 0.3 }}
              className="relative group ml-auto"
            >
              <input
                type="text"
                placeholder="Search premium products..."
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-12 pr-4 rounded-2xl border border-[var(--border-color)] bg-[var(--surface)] focus:bg-[var(--surface-hover)] focus:border-[var(--accent-blue)]/60 outline-none transition-all duration-300 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:shadow-[var(--glow-blue)]"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)] group-focus-within:text-[var(--accent-blue)] transition-colors" />
            </motion.div>
          </form>

          {/* Links & Actions */}
          <div className="flex items-center gap-6 shrink-0">
            <nav className="flex items-center gap-5">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    "relative text-[11px] font-black uppercase tracking-widest transition-all group flex flex-col items-center gap-1",
                    location.pathname === link.path
                      ? "text-[var(--accent-blue)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--accent-blue)]",
                    (link as any).highlight && "text-amber-400 hover:text-amber-300"
                  )}
                >
                  <link.icon className={cn("h-4 w-4 transition-transform group-hover:-translate-y-0.5", (link as any).highlight && "animate-pulse")} />
                  {link.label}
                  {location.pathname === link.path && (
                    <motion.div layoutId="nav-pill" className="absolute -bottom-1 h-0.5 w-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] rounded-full" />
                  )}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <motion.button
                onClick={toggleTheme}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.92 }}
                className="p-2.5 glass rounded-2xl border border-[var(--border-color)] hover:border-[var(--accent-blue)]/50 transition-all relative overflow-hidden"
                aria-label="Toggle theme"
              >
                <motion.div
                  initial={false}
                  animate={{ rotate: isDark ? 0 : 180, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-[var(--accent-purple)]" />
                  )}
                </motion.div>
              </motion.button>

              {/* Cart */}
              <Link
                to="/cart"
                className={cn(
                  "relative group p-2.5 glass rounded-2xl border border-[var(--border-color)] hover:border-[var(--accent-blue)]/50 transition-all",
                  cartShake && "animate-cart-shake"
                )}
              >
                <ShoppingCart className="h-4 w-4 text-[var(--text-primary)] group-hover:text-[var(--accent-blue)] transition-colors" />
                <AnimatePresence>
                  {cartCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] px-1 text-[10px] font-black text-white shadow-[var(--glow-blue)]"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>

              {/* Admin */}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="p-2.5 glass rounded-2xl border border-[var(--border-color)] hover:border-amber-400/50 transition-all group"
                  title="Admin Dashboard"
                >
                  <Shield className="h-4 w-4 text-amber-500 group-hover:animate-pulse" />
                </Link>
              )}

              {/* Sign In / Profile */}
              {!user ? (
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/auth"
                    className="btn-primary py-2.5 px-5 text-[11px] rounded-xl"
                    style={{ minWidth: "80px" }}
                  >
                    Sign In
                  </Link>
                </motion.div>
              ) : (
                <Link to="/profile" className="h-10 w-10 rounded-2xl border-2 border-[var(--accent-blue)]/20 overflow-hidden hover:border-[var(--accent-blue)] transition-all hover:shadow-[var(--glow-blue)]">
                  <img
                    src={user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`}
                    className="w-full h-full object-cover"
                    alt="profile"
                  />
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </header>

      {/* Mobile Header */}
      <header className="fixed left-0 right-0 top-0 z-50 h-16 glass border-b border-[var(--border-color)] md:hidden px-5 flex items-center justify-between" style={{ background: "var(--nav-bg)" }}>
        <Link to="/" className="flex items-center gap-2">
          <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-blue)] to-[var(--accent-purple)] shadow-[var(--glow-blue)]">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-lg font-black gradient-text">SPHERE</span>
        </Link>

        <div className="flex items-center gap-3">
          <motion.button onClick={toggleTheme} whileTap={{ scale: 0.9 }} className="p-2 glass rounded-xl">
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-[var(--accent-purple)]" />}
          </motion.button>
          <Link to="/cart" className="relative p-2">
            <ShoppingCart className="h-5 w-5 text-[var(--text-primary)]" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-blue)] text-[8px] font-black text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2">
            {mobileMenuOpen ? <X className="h-5 w-5 text-[var(--text-primary)]" /> : <Menu className="h-5 w-5 text-[var(--text-primary)]" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-16 left-0 right-0 glass border-t border-[var(--border-color)] p-6 space-y-3"
              style={{ background: "var(--nav-bg)" }}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-4 text-base font-black uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--accent-blue)] transition-colors"
                >
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </Link>
              ))}
              {!user && (
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)} className="btn-primary block text-center mt-4">
                  Sign In
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-5 left-5 right-5 z-50 h-16 glass rounded-2xl border border-[var(--border-color)] md:hidden px-6 flex items-center justify-around" style={{ background: "var(--nav-bg)" }}>
        {navLinks.slice(0, 4).map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={cn("flex flex-col items-center gap-1 transition-all", location.pathname === link.path ? "text-[var(--accent-blue)] scale-110" : "text-[var(--text-secondary)]")}
          >
            <link.icon className="h-5 w-5" />
            <span className="text-[8px] font-black uppercase tracking-wider">{link.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
