"use client";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    MapPin,
    ChevronLeft,
    ChevronRight,
    Share2,
    Check,
    Phone,
    ArrowLeft,
    Building2,
    Maximize2,
    Layers,
    Home,
    Compass,
    Car,
    ShieldCheck,
    Calendar,
    CheckCircle2,
    X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import fallbackImg from "@/public/images/7578550-uhd_3840_2160_30fps 1.png";

const API_BASE = "https://api.propertydronerealty.com";

export interface ReadyToMovePropertyData {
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
    possession?: string;
    facing?: string;
    parking?: string;
    reraNumber?: string;
    description?: string;
    amenities?: string[] | string;
    nearbyFacilities?: string[] | string;
    images?: any;
    googleMapUrl?: string;
    videoUrl?: string;
    contactName?: string;
    contactMobile?: string;
}

export default function ReadyToMoveDetail({ property }: { property: ReadyToMovePropertyData }) {
    const [activeImgIndex, setActiveImgIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    // Enquiry Form State
    const [name, setName] = useState("");
    const [mobile, setMobile] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState(
        `I am interested in "${property.title}" (Listing ID: ${property.listingId || property.id}). Please share more details.`
    );
    const [submitting, setSubmitting] = useState(false);
    const [submitFeedback, setSubmitFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const parseList = (val: any): string[] => {
        if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
        if (typeof val === "string") {
            try {
                const parsed = JSON.parse(val);
                if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
            } catch {
                // csv
            }
            return val.split(",").map((s) => s.trim()).filter(Boolean);
        }
        return [];
    };

    const rawImages = (() => {
        const raw = property.images;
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
    })();

    const getFullImageUrl = (path: string) => {
        if (!path) return fallbackImg.src;
        const clean = path.replace(/\\/g, "/");
        if (/^https?:\/\//i.test(clean)) return clean;
        return `${API_BASE}${clean.startsWith("/") ? "" : "/"}${clean}`;
    };

    const imageUrls = rawImages.length > 0 ? rawImages.map(getFullImageUrl) : [fallbackImg.src];
    const amenities = parseList(property.amenities);
    const nearbyFacilities = parseList(property.nearbyFacilities);

    const formatPrice = () => {
        if (property.priceOnRequest) return "Price on Request";
        if (property.priceDisplay && property.priceDisplay.trim()) return property.priceDisplay;
        if (!property.price) return "Price on Request";
        const num = Number(property.price);
        if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
        if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
        return `₹${num.toLocaleString("en-IN")}`;
    };

    const contactPhone = (property.contactMobile || "919561477575").replace(/\D/g, "");
    const whatsappHref = `https://wa.me/${contactPhone}?text=${encodeURIComponent(
        `Hello, I am enquiring about Ready to Move In property: ${property.title} (ID: ${property.listingId || property.id})`
    )}`;

    const handleShare = () => {
        const url = window.location.href;
        if (navigator.share) {
            navigator.share({ title: property.title, url }).catch(() => {});
        } else {
            navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const scrollToEnquiry = () => {
        document.getElementById("enquiry-form-section")?.scrollIntoView({ behavior: "smooth" });
    };

    const handleEnquirySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !mobile.trim()) {
            setSubmitFeedback({ type: "error", text: "Please enter your Name and Mobile Number." });
            return;
        }
        setSubmitting(true);
        setSubmitFeedback(null);

        try {
            const fullMessage = [
                `[Ready to Move In Property Enquiry]`,
                `Property: ${property.title}`,
                `Listing ID: ${property.listingId || property.id}`,
                `Location: ${property.location || "Pune"}`,
                `URL: ${typeof window !== "undefined" ? window.location.href : ""}`,
                `Message: ${message}`,
            ].join("\n");

            const res = await fetch(`${API_BASE}/contacts`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name.trim(),
                    mobile: mobile.trim(),
                    email: email.trim() || "not-provided@propertydronerealty.com",
                    message: fullMessage,
                }),
            });

            if (!res.ok) throw new Error("Failed to submit enquiry");
            setSubmitFeedback({
                type: "success",
                text: "Thank you! Your enquiry has been received. Our property advisor will contact you shortly.",
            });
            setName("");
            setMobile("");
            setEmail("");
        } catch (err: any) {
            setSubmitFeedback({
                type: "error",
                text: err.message || "Could not submit enquiry. Please call or WhatsApp us directly.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const isMapEmbed = property.googleMapUrl && property.googleMapUrl.includes("google.com/maps/embed");

    return (
        <div className="min-h-screen bg-[#F5F7FA] pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                {/* Breadcrumb & Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/ready-to-move-in-properties"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#172747] hover:underline"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Ready to Move In Properties
                    </Link>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleShare}
                            className="inline-flex items-center gap-1.5 bg-white border border-gray-200 px-3.5 py-2 rounded-xl text-sm font-medium text-[#172747] hover:bg-gray-50"
                        >
                            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
                            {copied ? "Link Copied" : "Share"}
                        </button>
                        <button
                            type="button"
                            onClick={scrollToEnquiry}
                            className="bg-[#172747] text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-opacity-90 transition"
                        >
                            Enquire Now
                        </button>
                    </div>
                </div>

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left 2 Columns: Gallery + Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Image Slider */}
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
                            <div
                                className="relative h-72 sm:h-[420px] w-full rounded-xl overflow-hidden bg-gray-100 cursor-pointer"
                                onClick={() => setLightboxOpen(true)}
                            >
                                <Image
                                    src={imageUrls[activeImgIndex]}
                                    alt={`${property.title} - Image ${activeImgIndex + 1}`}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 66vw"
                                    className="object-cover"
                                    priority
                                />
                                <span className="absolute top-4 left-4 bg-[#172747] text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                                    {property.propertyStatus || "Ready to Move"}
                                </span>

                                {imageUrls.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveImgIndex((prev) => (prev - 1 + imageUrls.length) % imageUrls.length);
                                            }}
                                            aria-label="Previous photo"
                                            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/55 hover:bg-black/80 text-white p-2 rounded-full"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveImgIndex((prev) => (prev + 1) % imageUrls.length);
                                            }}
                                            aria-label="Next photo"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/55 hover:bg-black/80 text-white p-2 rounded-full"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                        <span className="absolute bottom-3 right-3 bg-black/65 text-white text-xs px-3 py-1 rounded-full">
                                            {activeImgIndex + 1} / {imageUrls.length}
                                        </span>
                                    </>
                                )}
                            </div>

                            {imageUrls.length > 1 && (
                                <div className="flex gap-2.5 overflow-x-auto pb-1">
                                    {imageUrls.map((url, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setActiveImgIndex(idx)}
                                            className={`relative w-20 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition ${
                                                idx === activeImgIndex ? "border-[#172747]" : "border-transparent opacity-70 hover:opacity-100"
                                            }`}
                                        >
                                            <Image src={url} alt={`Thumb ${idx + 1}`} fill sizes="80px" className="object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Title & Key Specs */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5">
                            <div className="flex flex-wrap justify-between items-start gap-4 border-b border-gray-100 pb-4">
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-semibold bg-blue-50 text-[#172747] px-2.5 py-1 rounded">
                                            {property.propertyCategory} • {property.propertyType}
                                        </span>
                                        {property.listingId && (
                                            <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2.5 py-1 rounded">
                                                ID: {property.listingId}
                                            </span>
                                        )}
                                    </div>
                                    <h1 className="text-2xl sm:text-3xl font-bold text-[#172747]">{property.title}</h1>
                                    <p className="flex items-center gap-1.5 text-gray-600 text-sm">
                                        <MapPin className="w-4 h-4 text-[#172747]" />
                                        {property.projectName ? `${property.projectName} • ` : ""}
                                        {property.location || "Pune"}
                                        {property.city ? `, ${property.city}` : ""}
                                    </p>
                                </div>
                                <div className="text-left sm:text-right">
                                    <p className="text-xs text-gray-500 uppercase font-semibold">Price</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-[#172747]">{formatPrice()}</p>
                                </div>
                            </div>

                            {/* Key Specifications Grid */}
                            <div>
                                <h2 className="text-lg font-bold text-[#172747] mb-3">Key Specifications</h2>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {property.carpetArea && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><Maximize2 className="w-3.5 h-3.5" /> Carpet Area</p>
                                            <p className="font-semibold text-[#172747] mt-0.5">{property.carpetArea} sq. ft.</p>
                                        </div>
                                    )}
                                    {property.builtUpArea && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> Built-up Area</p>
                                            <p className="font-semibold text-[#172747] mt-0.5">{property.builtUpArea} sq. ft.</p>
                                        </div>
                                    )}
                                    {property.configuration && property.configuration !== "N/A" && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Configuration</p>
                                            <p className="font-semibold text-[#172747] mt-0.5">{property.configuration}</p>
                                        </div>
                                    )}
                                    {property.floor && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Floor</p>
                                            <p className="font-semibold text-[#172747] mt-0.5">
                                                {property.floor}{property.totalFloors ? ` of ${property.totalFloors} Floors` : ""}
                                            </p>
                                        </div>
                                    )}
                                    {property.possession && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Possession</p>
                                            <p className="font-semibold text-[#172747] mt-0.5">{property.possession}</p>
                                        </div>
                                    )}
                                    {property.facing && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><Compass className="w-3.5 h-3.5" /> Facing</p>
                                            <p className="font-semibold text-[#172747] mt-0.5">{property.facing}</p>
                                        </div>
                                    )}
                                    {property.parking && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><Car className="w-3.5 h-3.5" /> Parking</p>
                                            <p className="font-semibold text-[#172747] mt-0.5">{property.parking}</p>
                                        </div>
                                    )}
                                    {property.reraNumber && (
                                        <div className="bg-gray-50 p-3.5 rounded-xl">
                                            <p className="text-xs text-gray-500 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> RERA ID</p>
                                            <p className="font-semibold text-[#172747] mt-0.5 break-all">{property.reraNumber}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            {property.description && (
                                <div className="pt-2">
                                    <h2 className="text-lg font-bold text-[#172747] mb-2">Property Description</h2>
                                    <p className="text-gray-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                                        {property.description}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Amenities & Nearby */}
                        {(amenities.length > 0 || nearbyFacilities.length > 0) && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
                                {amenities.length > 0 && (
                                    <div>
                                        <h2 className="text-lg font-bold text-[#172747] mb-3">Amenities</h2>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            {amenities.map((item, idx) => (
                                                <div key={idx} className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded-lg">
                                                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                                                    <span>{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {nearbyFacilities.length > 0 && (
                                    <div>
                                        <h2 className="text-lg font-bold text-[#172747] mb-3">Nearby Facilities</h2>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {nearbyFacilities.map((item, idx) => (
                                                <div key={idx} className="flex items-center gap-2 text-sm text-gray-700 bg-blue-50/50 px-3 py-2 rounded-lg">
                                                    <MapPin className="w-4 h-4 text-[#172747] flex-shrink-0" />
                                                    <span>{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Map / Location */}
                        {property.googleMapUrl && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-3">
                                <h2 className="text-lg font-bold text-[#172747]">Location &amp; Map</h2>
                                {isMapEmbed ? (
                                    <iframe
                                        src={property.googleMapUrl}
                                        className="w-full h-72 rounded-xl border"
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                    />
                                ) : (
                                    <a
                                        href={property.googleMapUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 bg-blue-50 text-[#172747] px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-100 transition"
                                    >
                                        <MapPin className="w-4 h-4" /> Open Location in Google Maps
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Sticky Enquiry Form + Call / WhatsApp */}
                    <div className="lg:col-span-1">
                        <div
                            id="enquiry-form-section"
                            className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 sticky top-28 space-y-5"
                        >
                            <div>
                                <h2 className="text-xl font-bold text-[#172747]">Enquire Now</h2>
                                <p className="text-xs text-gray-500 mt-1">
                                    Get floor plans, price breakup &amp; schedule a site visit for{" "}
                                    <span className="font-semibold text-gray-700">{property.title}</span>.
                                </p>
                            </div>

                            {/* Quick Call & WhatsApp */}
                            <div className="grid grid-cols-2 gap-3">
                                <a
                                    href={`tel:+${contactPhone}`}
                                    className="flex items-center justify-center gap-2 bg-[#172747] text-white py-2.5 px-3 rounded-xl text-sm font-semibold hover:bg-opacity-90 transition"
                                >
                                    <Phone className="w-4 h-4" /> Call Now
                                </a>
                                <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 px-3 rounded-xl text-sm font-semibold hover:bg-green-700 transition"
                                >
                                    <FaWhatsapp className="w-4 h-4" /> WhatsApp
                                </a>
                            </div>

                            <form onSubmit={handleEnquirySubmit} className="space-y-3.5 pt-2 border-t border-gray-100">
                                {submitFeedback && (
                                    <div
                                        className={`p-3 rounded-xl text-xs font-medium ${
                                            submitFeedback.type === "success"
                                                ? "bg-green-50 text-green-800 border border-green-200"
                                                : "bg-red-50 text-red-800 border border-red-200"
                                        }`}
                                    >
                                        {submitFeedback.text}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Your Name *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Enter full name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#172747]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Mobile Number *</label>
                                    <input
                                        type="tel"
                                        required
                                        placeholder="Enter 10-digit mobile number"
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#172747]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Email (Optional)</label>
                                    <input
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#172747]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Message</label>
                                    <textarea
                                        rows={3}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#172747]"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full bg-[#172747] text-white py-3 rounded-xl font-semibold text-sm hover:bg-opacity-90 transition disabled:opacity-60"
                                >
                                    {submitting ? "Submitting..." : "Send Enquiry"}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Lightbox Modal */}
            {lightboxOpen && (
                <div
                    className="fixed inset-0 bg-black/90 z-[2000] flex items-center justify-center p-4"
                    onClick={() => setLightboxOpen(false)}
                >
                    <button
                        type="button"
                        onClick={() => setLightboxOpen(false)}
                        className="absolute top-6 right-6 text-white bg-white/15 p-2 rounded-full hover:bg-white/25"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    <div className="relative w-full max-w-4xl h-[75vh]" onClick={(e) => e.stopPropagation()}>
                        <Image
                            src={imageUrls[activeImgIndex]}
                            alt={property.title}
                            fill
                            className="object-contain"
                        />
                        {imageUrls.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setActiveImgIndex((prev) => (prev - 1 + imageUrls.length) % imageUrls.length)}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/35 text-white p-2.5 rounded-full"
                                >
                                    <ChevronLeft className="w-6 h-6" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveImgIndex((prev) => (prev + 1) % imageUrls.length)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/35 text-white p-2.5 rounded-full"
                                >
                                    <ChevronRight className="w-6 h-6" />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
