"use client";
import React, { useEffect, useMemo, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    MapPin,
    ChevronLeft,
    ChevronRight,
    Search,
    RotateCcw,
    Share2,
    Building2,
    Maximize2,
    Layers,
    Home,
    ArrowRight,
    Check,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import EnquireSideButton from "@/app/components/EnquireSideButton";
import fallbackImg from "@/public/images/7578550-uhd_3840_2160_30fps 1.png";

const API_BASE = "https://api.propertydronerealty.com";

interface ReadyToMoveProperty {
    id: number;
    listingId?: string;
    title: string;
    slug?: string;
    projectName?: string;
    propertyCategory: string;
    propertyType: string;
    configuration?: string;
    location?: string;
    city?: string;
    price?: number | null;
    priceDisplay?: string;
    priceOnRequest?: boolean;
    carpetArea?: number | null;
    builtUpArea?: number | null;
    floor?: string;
    totalFloors?: string;
    propertyStatus?: string;
    isPublished?: boolean;
    images?: any;
    contactMobile?: string;
    createdAt?: string;
}

export default function ReadyToMoveInPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center pt-24">Loading...</div>}>
            <ReadyToMoveInContent />
        </Suspense>
    );
}

function ReadyToMoveInContent() {
    const searchParams = useSearchParams();
    const [properties, setProperties] = useState<ReadyToMoveProperty[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter states
    const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
    const [locationFilter, setLocationFilter] = useState(searchParams.get("location") || "all");
    const [categoryFilter, setCategoryFilter] = useState(searchParams.get("category") || "all");
    const [typeFilter, setTypeFilter] = useState(searchParams.get("type") || "all");
    const [budgetFilter, setBudgetFilter] = useState(searchParams.get("budget") || "all");
    const [bhkFilter, setBhkFilter] = useState(searchParams.get("bhk") || "all");
    const [areaFilter, setAreaFilter] = useState(searchParams.get("area") || "all");

    // Per-card image slider index & copied link state
    const [cardSlideIndex, setCardSlideIndex] = useState<Record<number, number>>({});
    const [copiedId, setCopiedId] = useState<number | null>(null);

    useEffect(() => {
        const fetchProperties = async () => {
            try {
                setLoading(true);
                const res = await fetch(`${API_BASE}/api/ready-to-move-in?published=true`);
                if (!res.ok) throw new Error("Failed to load Ready to Move In properties");
                const data = await res.json();
                setProperties(Array.isArray(data) ? data : []);
            } catch (err: any) {
                setError(err.message || "Something went wrong");
            } finally {
                setLoading(false);
            }
        };
        fetchProperties();
    }, []);

    const getImages = (prop: ReadyToMoveProperty): string[] => {
        const raw = prop.images;
        let list: any[] = [];
        if (Array.isArray(raw)) list = raw;
        else if (typeof raw === "string") {
            try {
                const parsed = JSON.parse(raw);
                list = Array.isArray(parsed) ? parsed : raw.split(",");
            } catch {
                list = raw.split(",");
            }
        }
        return list
            .map((item) => {
                if (typeof item === "string") return item.trim();
                if (item && typeof item === "object") return String(item.path || item.url || item.image || "").trim();
                return "";
            })
            .filter(Boolean);
    };

    const getFullImageUrl = (path: string): string => {
        if (!path) return fallbackImg.src;
        const clean = path.replace(/\\/g, "/");
        if (/^https?:\/\//i.test(clean)) return clean;
        return `${API_BASE}${clean.startsWith("/") ? "" : "/"}${clean}`;
    };

    const formatPrice = (prop: ReadyToMoveProperty): string => {
        if (prop.priceOnRequest) return "Price on Request";
        if (prop.priceDisplay && prop.priceDisplay.trim()) return prop.priceDisplay;
        if (!prop.price) return "Price on Request";
        const num = Number(prop.price);
        if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
        if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
        return `₹${num.toLocaleString("en-IN")}`;
    };

    const availableLocations = useMemo(() => {
        const locs = properties.map((p) => p.location?.trim()).filter(Boolean) as string[];
        return Array.from(new Set(locs)).sort();
    }, [properties]);

    const availableTypes = useMemo(() => {
        const types = properties.map((p) => p.propertyType?.trim()).filter(Boolean) as string[];
        return Array.from(new Set(types)).sort();
    }, [properties]);

    const availableBhk = useMemo(() => {
        const bhks = properties
            .map((p) => p.configuration?.trim())
            .filter((c) => c && c !== "N/A") as string[];
        return Array.from(new Set(bhks));
    }, [properties]);

    const filteredProperties = useMemo(() => {
        return properties.filter((p) => {
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const matchesSearch =
                    String(p.title || "").toLowerCase().includes(q) ||
                    String(p.location || "").toLowerCase().includes(q) ||
                    String(p.projectName || "").toLowerCase().includes(q) ||
                    String(p.propertyType || "").toLowerCase().includes(q) ||
                    String(p.listingId || "").toLowerCase().includes(q);
                if (!matchesSearch) return false;
            }

            if (locationFilter !== "all" && (p.location || "").toLowerCase() !== locationFilter.toLowerCase()) {
                return false;
            }

            if (categoryFilter !== "all" && (p.propertyCategory || "").toLowerCase() !== categoryFilter.toLowerCase()) {
                return false;
            }

            if (typeFilter !== "all" && (p.propertyType || "").toLowerCase() !== typeFilter.toLowerCase()) {
                return false;
            }

            if (bhkFilter !== "all" && (p.configuration || "").toLowerCase() !== bhkFilter.toLowerCase()) {
                return false;
            }

            if (budgetFilter !== "all") {
                if (budgetFilter === "por") {
                    if (!p.priceOnRequest && p.price) return false;
                } else {
                    if (p.priceOnRequest || !p.price) return false;
                    const price = Number(p.price);
                    if (budgetFilter === "under-50l" && price >= 5000000) return false;
                    if (budgetFilter === "50l-1cr" && (price < 5000000 || price > 10000000)) return false;
                    if (budgetFilter === "1cr-2cr" && (price <= 10000000 || price > 20000000)) return false;
                    if (budgetFilter === "above-2cr" && price <= 20000000) return false;
                }
            }

            if (areaFilter !== "all") {
                const area = Number(p.carpetArea || 0);
                if (!area) return false;
                if (areaFilter === "under-500" && area >= 500) return false;
                if (areaFilter === "500-1000" && (area < 500 || area > 1000)) return false;
                if (areaFilter === "1000-1500" && (area <= 1000 || area > 1500)) return false;
                if (areaFilter === "above-1500" && area <= 1500) return false;
            }

            return true;
        });
    }, [properties, searchQuery, locationFilter, categoryFilter, typeFilter, budgetFilter, bhkFilter, areaFilter]);

    const resetFilters = () => {
        setSearchQuery("");
        setLocationFilter("all");
        setCategoryFilter("all");
        setTypeFilter("all");
        setBudgetFilter("all");
        setBhkFilter("all");
        setAreaFilter("all");
    };

    const handleSlide = (e: React.MouseEvent, id: number, total: number, dir: 1 | -1) => {
        e.preventDefault();
        e.stopPropagation();
        setCardSlideIndex((prev) => {
            const current = prev[id] || 0;
            return { ...prev, [id]: (current + dir + total) % total };
        });
    };

    const handleShare = (e: React.MouseEvent, prop: ReadyToMoveProperty) => {
        e.preventDefault();
        e.stopPropagation();
        const url = `${window.location.origin}/ready-to-move-in-properties/${prop.slug || prop.id}`;
        if (navigator.share) {
            navigator.share({ title: prop.title, url }).catch(() => {});
        } else {
            navigator.clipboard.writeText(url);
            setCopiedId(prop.id);
            setTimeout(() => setCopiedId(null), 2000);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F7FA]">
            <EnquireSideButton />

            {/* Hero Header */}
            <section className="relative bg-[#172747] text-white pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                    <Image
                        src={fallbackImg}
                        alt="Ready to Move In Properties in Pune"
                        fill
                        className="object-cover"
                        priority
                    />
                </div>
                <div className="relative max-w-7xl mx-auto text-center space-y-4">
                    <span className="inline-block bg-white/15 backdrop-blur-sm text-white text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full uppercase tracking-wider">
                        Immediate Possession • Verified Listings
                    </span>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                        Ready to Move In Properties in Pune
                    </h1>
                    <p className="max-w-2xl mx-auto text-blue-100 text-sm sm:text-base">
                        Discover verified residential flats, villas, row houses, and commercial offices &amp; shops ready for immediate possession across Pune.
                    </p>
                </div>
            </section>

            {/* Search & Filters */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
                <div className="bg-white rounded-2xl shadow-lg p-5 sm:p-6 border border-gray-100 space-y-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search by property title, project name, or location..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#172747]"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#172747] rounded-xl text-sm font-semibold transition"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Reset Filters
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                        {/* Location / Area */}
                        <select
                            aria-label="Filter by Location"
                            value={locationFilter}
                            onChange={(e) => setLocationFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#172747]"
                        >
                            <option value="all">All Locations</option>
                            {availableLocations.map((loc) => (
                                <option key={loc} value={loc}>{loc}</option>
                            ))}
                        </select>

                        {/* Residential or Commercial */}
                        <select
                            aria-label="Filter by Category"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#172747]"
                        >
                            <option value="all">Residential &amp; Commercial</option>
                            <option value="Residential">Residential</option>
                            <option value="Commercial">Commercial</option>
                        </select>

                        {/* Property Type */}
                        <select
                            aria-label="Filter by Property Type"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#172747]"
                        >
                            <option value="all">All Property Types</option>
                            {availableTypes.map((type) => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>

                        {/* Budget / Price Range */}
                        <select
                            aria-label="Filter by Budget"
                            value={budgetFilter}
                            onChange={(e) => setBudgetFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#172747]"
                        >
                            <option value="all">All Budgets</option>
                            <option value="under-50l">Under ₹50 Lakhs</option>
                            <option value="50l-1cr">₹50 Lakhs - ₹1 Cr</option>
                            <option value="1cr-2cr">₹1 Cr - ₹2 Cr</option>
                            <option value="above-2cr">Above ₹2 Cr</option>
                            <option value="por">Price on Request</option>
                        </select>

                        {/* BHK Configuration */}
                        <select
                            aria-label="Filter by BHK"
                            value={bhkFilter}
                            onChange={(e) => setBhkFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#172747]"
                        >
                            <option value="all">All BHK / Config</option>
                            {availableBhk.map((bhk) => (
                                <option key={bhk} value={bhk}>{bhk}</option>
                            ))}
                        </select>

                        {/* Carpet Area Range */}
                        <select
                            aria-label="Filter by Carpet Area"
                            value={areaFilter}
                            onChange={(e) => setAreaFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#172747]"
                        >
                            <option value="all">All Carpet Areas</option>
                            <option value="under-500">Under 500 sq.ft.</option>
                            <option value="500-1000">500 - 1000 sq.ft.</option>
                            <option value="1000-1500">1000 - 1500 sq.ft.</option>
                            <option value="above-1500">Above 1500 sq.ft.</option>
                        </select>
                    </div>
                </div>
            </section>

            {/* Results */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex justify-between items-center mb-6">
                    <p className="text-sm text-gray-600 font-medium">
                        Showing <span className="font-bold text-[#172747]">{filteredProperties.length}</span> Ready to Move In{" "}
                        {filteredProperties.length === 1 ? "property" : "properties"}
                    </p>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="bg-white rounded-2xl h-96 animate-pulse border border-gray-100" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-center">
                        {error}
                    </div>
                ) : filteredProperties.length === 0 ? (
                    <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center space-y-4">
                        <Building2 className="w-12 h-12 text-gray-300 mx-auto" />
                        <h3 className="text-xl font-bold text-[#172747]">No Matching Properties Found</h3>
                        <p className="text-gray-600 max-w-md mx-auto text-sm">
                            We could not find any Ready to Move In properties matching your selected filters. Try adjusting your budget, location, or configuration.
                        </p>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-2 bg-[#172747] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-opacity-90 transition"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Clear All Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProperties.map((prop) => {
                            const imgs = getImages(prop);
                            const currentIdx = cardSlideIndex[prop.id] || 0;
                            const activeImgUrl = imgs.length > 0 ? getFullImageUrl(imgs[currentIdx]) : fallbackImg.src;
                            const detailHref = `/ready-to-move-in-properties/${prop.slug || prop.id}`;
                            const whatsappNumber = (prop.contactMobile || "919561477575").replace(/\D/g, "");
                            const whatsappMsg = encodeURIComponent(
                                `Hi, I am interested in Ready to Move In property: ${prop.title} (ID: ${prop.listingId || prop.id})`
                            );

                            return (
                                <Link
                                    key={prop.id}
                                    href={detailHref}
                                    className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col"
                                >
                                    {/* Image Gallery Slider */}
                                    <div className="relative h-56 w-full bg-gray-100 overflow-hidden">
                                        <Image
                                            src={activeImgUrl}
                                            alt={prop.title}
                                            fill
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        />

                                        {/* Badges */}
                                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                                            <span className="bg-[#172747] text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                                                {prop.propertyStatus || "Ready to Move"}
                                            </span>
                                            <span className="bg-white/95 text-[#172747] text-xs font-semibold px-2.5 py-1 rounded-full">
                                                {prop.propertyType}
                                            </span>
                                        </div>

                                        {/* Share button */}
                                        <button
                                            type="button"
                                            onClick={(e) => handleShare(e, prop)}
                                            aria-label="Share property"
                                            className="absolute top-3 right-3 bg-white/90 hover:bg-white text-[#172747] p-2 rounded-full shadow z-10"
                                        >
                                            {copiedId === prop.id ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
                                        </button>

                                        {/* Prev/Next slider buttons */}
                                        {imgs.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleSlide(e, prop.id, imgs.length, -1)}
                                                    aria-label="Previous image"
                                                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-1.5 rounded-full z-10"
                                                >
                                                    <ChevronLeft className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleSlide(e, prop.id, imgs.length, 1)}
                                                    aria-label="Next image"
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-1.5 rounded-full z-10"
                                                >
                                                    <ChevronRight className="w-4 h-4" />
                                                </button>
                                                <span className="absolute bottom-2.5 right-3 bg-black/65 text-white text-[11px] px-2 py-0.5 rounded-full z-10">
                                                    {currentIdx + 1} / {imgs.length}
                                                </span>
                                            </>
                                        )}
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded">
                                                    {prop.propertyCategory}
                                                </span>
                                                <span className="text-lg font-bold text-[#172747]">
                                                    {formatPrice(prop)}
                                                </span>
                                            </div>

                                            <h2 className="text-lg font-bold text-[#172747] line-clamp-2 group-hover:text-blue-700 transition">
                                                {prop.title}
                                            </h2>

                                            <p className="flex items-center gap-1.5 text-sm text-gray-600">
                                                <MapPin className="w-4 h-4 text-[#172747] flex-shrink-0" />
                                                <span className="truncate">
                                                    {prop.projectName ? `${prop.projectName}, ` : ""}
                                                    {prop.location || "Pune"}
                                                    {prop.city ? `, ${prop.city}` : ""}
                                                </span>
                                            </p>
                                        </div>

                                        {/* Specs Grid */}
                                        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-100 text-xs text-gray-700">
                                            {prop.carpetArea && (
                                                <div className="flex items-center gap-1.5">
                                                    <Maximize2 className="w-3.5 h-3.5 text-[#172747]" />
                                                    <span>{prop.carpetArea} sq.ft. Carpet</span>
                                                </div>
                                            )}
                                            {prop.propertyCategory === "Residential" && prop.configuration && prop.configuration !== "N/A" && (
                                                <div className="flex items-center gap-1.5">
                                                    <Home className="w-3.5 h-3.5 text-[#172747]" />
                                                    <span>{prop.configuration}</span>
                                                </div>
                                            )}
                                            {prop.floor && (
                                                <div className="flex items-center gap-1.5">
                                                    <Layers className="w-3.5 h-3.5 text-[#172747]" />
                                                    <span>
                                                        Floor {prop.floor}
                                                        {prop.totalFloors ? ` of ${prop.totalFloors}` : ""}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer Actions */}
                                        <div className="pt-2 flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#172747] group-hover:underline">
                                                View Details <ArrowRight className="w-4 h-4" />
                                            </span>
                                            <a
                                                href={`https://wa.me/${whatsappNumber}?text=${whatsappMsg}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                                            >
                                                <FaWhatsapp className="w-3.5 h-3.5" /> WhatsApp
                                            </a>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
