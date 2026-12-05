"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Filter, X, ArrowUpDown, Sparkles } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  _count: { courses: number };
}

interface CourseCatalogFiltersProps {
  categories: CategoryItem[];
  activeCategory?: string;
  activeLevel?: string;
  activeQuery?: string;
  activeSort?: string;
  activePricing?: string;
}

export function CourseCatalogFilters({
  categories,
  activeCategory,
  activeLevel,
  activeQuery = "",
  activeSort = "newest",
  activePricing,
}: CourseCatalogFiltersProps) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(activeQuery);

  useEffect(() => {
    setSearchValue(activeQuery);
  }, [activeQuery]);

  const buildUrl = (overrides: {
    category?: string | null;
    level?: string | null;
    q?: string | null;
    sort?: string | null;
    pricing?: string | null;
  }) => {
    const params = new URLSearchParams();
    const cat = overrides.category === undefined ? activeCategory : overrides.category;
    const lvl = overrides.level === undefined ? activeLevel : overrides.level;
    const q = overrides.q === undefined ? searchValue.trim() : overrides.q;
    const sort = overrides.sort === undefined ? activeSort : overrides.sort;
    const pricing = overrides.pricing === undefined ? activePricing : overrides.pricing;

    if (cat) params.set("category", cat);
    if (lvl) params.set("level", lvl);
    if (q) params.set("q", q);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (pricing) params.set("pricing", pricing);

    const qs = params.toString();
    return qs ? `/courses?${qs}` : "/courses";
  };

  // Debounced live search
  useEffect(() => {
    if (searchValue.trim() === (activeQuery || "").trim()) return;
    const timer = setTimeout(() => {
      router.replace(buildUrl({ q: searchValue.trim() || null }), { scroll: false });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue]);

  const hasActiveFilters = Boolean(
    activeCategory || activeLevel || activeQuery || activePricing || (activeSort && activeSort !== "newest")
  );

  const activeCategoryName = categories.find((c) => c.slug === activeCategory)?.name;

  return (
    <div className="space-y-4 mb-8">
      {/* Category Pills + Live Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
          <Link
            href={buildUrl({ category: null })}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              !activeCategory
                ? "bg-[#0B1B3D] text-white shadow-xs"
                : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            All Topics
          </Link>

          {categories.map((cat) => {
            const isActive = activeCategory === cat.slug;
            return (
              <Link
                key={cat.id}
                href={buildUrl({ category: cat.slug })}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-[#FF6B00] text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {cat.name} ({cat._count.courses})
              </Link>
            );
          })}
        </div>

        {/* Live Debounced Search Input */}
        <div className="relative min-w-[280px] sm:min-w-[320px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search courses, instructors, or skills..."
            aria-label="Search courses"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] focus:border-transparent shadow-2xs"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                router.replace(buildUrl({ q: null }), { scroll: false });
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Level Filter + Free Toggle + Sort Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-bold flex items-center gap-1 text-[#0B1B3D] mr-1">
            <Filter className="w-3.5 h-3.5 text-[#FF6B00]" />
            Level:
          </span>
          {["All", "Beginner", "Intermediate", "Advanced"].map((lvl) => {
            const isAll = lvl === "All";
            const isMatch = isAll ? !activeLevel : activeLevel === lvl.toUpperCase();
            return (
              <Link
                key={lvl}
                href={buildUrl({ level: isAll ? null : lvl.toUpperCase() })}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  isMatch
                    ? "bg-[#0B1B3D] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {lvl}
              </Link>
            );
          })}

          <span className="h-4 w-[1px] bg-slate-200 mx-1 hidden sm:inline-block" />

          <Link
            href={buildUrl({ pricing: activePricing === "free" ? null : "free" })}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-colors border ${
              activePricing === "free"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                : "bg-emerald-50/70 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Free Courses Only</span>
          </Link>
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="course-sort" className="text-xs font-bold text-slate-500 flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span>Sort:</span>
          </label>
          <select
            id="course-sort"
            value={activeSort}
            onChange={(e) => router.push(buildUrl({ sort: e.target.value }))}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-[#0B1B3D] focus:outline-none focus:ring-2 focus:ring-[#FF6B00] cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="top_rated">Top Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Removable Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Active Filters:
          </span>

          {activeCategoryName && (
            <Link
              href={buildUrl({ category: null })}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#FF6B00] border border-orange-200 font-bold hover:bg-orange-100 transition-colors"
            >
              <span>Topic: {activeCategoryName}</span>
              <X className="w-3 h-3" />
            </Link>
          )}

          {activeLevel && (
            <Link
              href={buildUrl({ level: null })}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold hover:bg-blue-100 transition-colors"
            >
              <span>Level: {activeLevel}</span>
              <X className="w-3 h-3" />
            </Link>
          )}

          {activePricing === "free" && (
            <Link
              href={buildUrl({ pricing: null })}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold hover:bg-emerald-100 transition-colors"
            >
              <span>Free Only</span>
              <X className="w-3 h-3" />
            </Link>
          )}

          {activeQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                router.replace(buildUrl({ q: null }), { scroll: false });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <span>Search: &quot;{activeQuery}&quot;</span>
              <X className="w-3 h-3" />
            </button>
          )}

          <Link
            href="/courses"
            className="text-xs font-bold text-slate-500 hover:text-[#FF6B00] underline ml-1"
          >
            Clear all
          </Link>
        </div>
      )}
    </div>
  );
}
