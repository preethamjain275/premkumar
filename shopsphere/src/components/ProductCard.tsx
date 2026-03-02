import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Heart, Star, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  images?: string[];
  category?: string;
  stock?: number;
  description?: string;
  featured?: boolean;
  discount?: number;
  rating?: number;
  ratingCount?: number;
}

interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact" | "featured";
  index?: number;
}

const PLACEHOLDER = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400";

export function ProductCard({ product, variant = "default", index = 0 }: ProductCardProps) {
  const { addToCart } = useCart();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlist, setWishlist] = useState(false);
  const [wishlistAnimate, setWishlistAnimate] = useState(false);

  const imageSrc = imageError
    ? PLACEHOLDER
    : product.image_url || product.images?.[0] || PLACEHOLDER;

  const rating = product.rating ?? (3.5 + Math.random() * 1.5);
  const ratingCount = product.ratingCount ?? Math.floor(Math.random() * 2000) + 100;
  const discount = product.discount ?? (Math.random() > 0.5 ? Math.floor(Math.random() * 30) + 5 : 0);
  const isElite = product.featured || (product.rating ?? 0) >= 4.5;
  const isInStock = (product.stock ?? 10) > 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (addingToCart || !isInStock) return;

    setAddingToCart(true);
    try {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        images: product.images || (imageSrc ? [imageSrc] : []),
        image_url: imageSrc,
        description: product.description || '',
        category: product.category || '',
        stock: product.stock ?? 10,
        rating: rating,
        reviewCount: product.ratingCount ?? 0,
        tags: [],
        createdAt: new Date().toISOString(),
        featured: product.featured,
      });
      toast.success(`"${product.name}" added to cart!`, {
        style: {
          background: 'rgba(13, 18, 36, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(79,142,247,0.3)',
          color: '#f0f4ff',
        }
      });
    } catch {
      toast.error("Could not add to cart");
    } finally {
      setTimeout(() => setAddingToCart(false), 800);
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist(!wishlist);
    setWishlistAnimate(true);
    setTimeout(() => setWishlistAnimate(false), 400);
    toast.success(wishlist ? "Removed from wishlist" : "Added to wishlist ♥");
  };

  if (variant === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        whileHover={{ y: -4 }}
        className="group"
      >
        <Link to={`/products/${product.id}`}>
          <div className="premium-card p-3 flex gap-3 items-center">
            <div className="relative h-14 w-14 rounded-xl overflow-hidden flex-shrink-0 bg-slate-200 dark:bg-slate-800">
              {!imageLoaded && <div className="skeleton absolute inset-0 rounded-xl" />}
              <img
                src={imageSrc}
                alt={product.name}
                className={cn("w-full h-full object-cover transition-all duration-500 group-hover:scale-110", !imageLoaded && "opacity-0")}
                onLoad={() => setImageLoaded(true)}
                onError={() => { setImageError(true); setImageLoaded(true); }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[var(--text-primary)] truncate">{product.name}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{product.category}</p>
            </div>
            <p className="text-sm font-black text-[var(--accent-blue)] shrink-0">₹{product.price.toLocaleString('en-IN')}</p>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.06,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      className="group relative"
    >
      <Link to={`/products/${product.id}`} className="block">
        <div
          className="premium-card overflow-hidden h-full flex flex-col"
          style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
          }}
        >
          {/* Image Container */}
          <div className="relative h-52 overflow-hidden flex-shrink-0 bg-slate-200 dark:bg-slate-800">
            {/* Skeleton Loader */}
            {!imageLoaded && <div className="skeleton absolute inset-0" />}

            {/* Product Image */}
            <img
              src={imageSrc}
              alt={product.name}
              className={cn(
                "w-full h-full object-cover transition-transform duration-700 group-hover:scale-110",
                !imageLoaded ? "opacity-0" : "opacity-100"
              )}
              onLoad={() => setImageLoaded(true)}
              onError={() => { setImageError(true); setImageLoaded(true); }}
            />

            {/* Gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {discount > 0 && (
                <span className="px-2.5 py-1 text-[10px] font-black rounded-full text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)' }}>
                  -{discount}% OFF
                </span>
              )}
              {isElite && (
                <motion.span
                  animate={{ boxShadow: ['0 0 8px rgba(79,142,247,0.6)', '0 0 16px rgba(79,142,247,0.9)', '0 0 8px rgba(79,142,247,0.6)'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="px-2.5 py-1 text-[10px] font-black rounded-full text-white"
                  style={{ background: 'linear-gradient(135deg, #4f8ef7, #a78bfa)' }}>
                  ⚡ ELITE
                </motion.span>
              )}
            </div>

            {/* Quick view button — appears on hover */}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                className="p-2 bg-white/20 backdrop-blur-md rounded-xl border border-white/20 text-white hover:bg-white/30 transition-all"
                aria-label="Quick view"
              >
                <Eye className="h-4 w-4" />
              </button>
            </div>

            {/* Wishlist Button */}
            <button
              onClick={handleWishlist}
              className="absolute bottom-3 right-3 p-2 bg-white/20 backdrop-blur-md rounded-xl border border-white/20 text-white hover:bg-white/30 transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300"
              aria-label="Add to wishlist"
            >
              <motion.div
                animate={wishlistAnimate ? { scale: [1, 1.5, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <Heart className={cn("h-4 w-4 transition-all", wishlist ? "fill-red-500 text-red-500" : "text-white")} />
              </motion.div>
            </button>

            {/* Out of stock overlay */}
            {!isInStock && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                <span className="text-white font-black text-sm uppercase tracking-widest">Out of Stock</span>
              </div>
            )}
          </div>

          {/* Card Content */}
          <div className="p-5 flex flex-col flex-1 space-y-3">
            {/* Category */}
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[var(--accent-blue)]">
              {product.category || "Product"}
            </span>

            {/* Name */}
            <h3 className="font-bold text-sm text-[var(--text-primary)] line-clamp-2 leading-snug group-hover:text-[var(--accent-blue)] transition-colors duration-300">
              {product.name}
            </h3>

            {/* Rating Stars */}
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn("h-3.5 w-3.5 transition-colors", i < Math.floor(rating) ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-700")}
                  />
                ))}
              </div>
              <span className="text-[11px] text-[var(--text-secondary)] font-semibold">
                {rating.toFixed(1)} ({ratingCount.toLocaleString()})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black text-[var(--text-primary)]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {discount > 0 && (
                <span className="text-sm text-[var(--text-secondary)] line-through">
                  ₹{Math.round(product.price / (1 - discount / 100)).toLocaleString('en-IN')}
                </span>
              )}
            </div>

            {/* Add to Cart */}
            <motion.button
              onClick={handleAddToCart}
              whileTap={{ scale: 0.97 }}
              disabled={!isInStock || addingToCart}
              className={cn(
                "relative mt-auto w-full py-3 font-black text-xs uppercase tracking-widest rounded-xl overflow-hidden transition-all duration-300 text-white",
                isInStock
                  ? "bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] hover:shadow-[var(--glow-blue)] hover:opacity-90"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed"
              )}
            >
              {/* Shimmer sweep */}
              {isInStock && (
                <span className="absolute top-0 left-[-100%] h-full w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-[-20deg] group-hover:animate-[shimmer-sweep_0.8s_ease-in-out]" />
              )}
              <span className="relative flex items-center justify-center gap-2">
                {addingToCart ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.6 }}>
                    <ShoppingCart className="h-4 w-4" />
                  </motion.div>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    {isInStock ? "Add to Cart" : "Out of Stock"}
                  </>
                )}
              </span>
            </motion.button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
