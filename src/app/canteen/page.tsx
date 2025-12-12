"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Search, Star, Flame, Clock, BookOpen, User as UserIcon, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Mock Data
const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "snacks", label: "Snacks" },
  { id: "beverages", label: "Drinks" },
];

const MENU_ITEMS = [
  {
    id: 1,
    name: "Masala Dosa",
    price: 45,
    category: "breakfast",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1668236543090-d2f896953678?w=800&auto=format&fit=crop&q=60",
    isPopular: true,
    prepTime: "10 min",
    description: "Crispy rice crepe filled with spiced potato masala."
  },
  {
    id: 2,
    name: "Veg Thali",
    price: 80,
    category: "lunch",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=60",
    isPopular: true,
    prepTime: "15 min",
    description: "Complete meal with roti, rice, dal, sabzi, and curd."
  },
  {
    id: 3,
    name: "Cold Coffee",
    price: 35,
    category: "beverages",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=800&auto=format&fit=crop&q=60",
    isPopular: true,
    prepTime: "5 min",
    description: "Chilled creamy coffee with chocolate syrup."
  },
  {
    id: 4,
    name: "Samosa (2pcs)",
    price: 20,
    category: "snacks",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=60",
    isPopular: false,
    prepTime: "2 min",
    description: "Crispy pastry filled with spiced potatoes and peas."
  },
  {
    id: 5,
    name: "Chicken Biryani",
    price: 120,
    category: "lunch",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=60",
    isPopular: true,
    prepTime: "20 min",
    description: "Aromatic basmati rice cooked with tender chicken and spices."
  },
  {
    id: 6,
    name: "Idli Sambar",
    price: 35,
    category: "breakfast",
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=60",
    isPopular: false,
    prepTime: "5 min",
    description: "Steamed rice cakes served with lentil soup and chutney."
  },
  {
    id: 7,
    name: "Grilled Sandwich",
    price: 50,
    category: "snacks",
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&auto=format&fit=crop&q=60",
    isPopular: false,
    prepTime: "10 min",
    description: "Toasted bread with vegetable filling and cheese."
  },
  {
    id: 8,
    name: "Mango Lassi",
    price: 40,
    category: "beverages",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=800&auto=format&fit=crop&q=60",
    isPopular: true,
    prepTime: "5 min",
    description: "Sweet yogurt drink blended with mango pulp."
  }
];

export default function CanteenMenuPage() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = MENU_ITEMS.filter(item => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 md:pl-64">
      {/* Sidebar (Consistent with other pages) */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r hidden md:flex flex-col z-20">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            CampusFlow
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
            <BookOpen size={20} /> Dashboard
          </Link>
          <Link href="/resources" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
            <Search size={20} /> Resources
          </Link>
          <Link href="/utilities" className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary font-medium">
            <Utensils size={20} /> Utilities
          </Link>
          <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
            <UserIcon size={20} /> Profile
          </Link>
        </nav>
      </aside>

      <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Button variant="ghost" size="icon" onClick={() => router.back()} className="md:hidden -ml-2">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-2xl font-bold tracking-tight">Canteen Menu</h1>
            </div>
            <p className="text-muted-foreground">Check out what's cooking today!</p>
          </div>
          
          {/* Search */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search menu..." 
              className="pl-9 bg-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`
                whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all border
                ${activeCategory === cat.id 
                  ? "bg-primary text-primary-foreground border-primary" 
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}
              `}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <p>No items found matching your search.</p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow group">
                {/* Image Area */}
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
                  
                  {item.isPopular && (
                    <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <Flame size={12} fill="currentColor" /> POPULAR
                    </div>
                  )}
                  
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end text-white">
                    <div>
                        <h3 className="font-bold text-lg leading-tight">{item.name}</h3>
                        <div className="flex items-center gap-2 text-xs text-white/90 mt-1">
                            <span className="flex items-center gap-1"><Clock size={12} /> {item.prepTime}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><Star size={12} fill="currentColor" className="text-yellow-400" /> {item.rating}</span>
                        </div>
                    </div>
                  </div>
                </div>

                {/* Content Area */}
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">
                    {item.description}
                  </p>
                  
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-xl font-bold text-slate-900">₹{item.price}</span>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200">
                        {item.category}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
