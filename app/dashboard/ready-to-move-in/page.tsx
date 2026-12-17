"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Edit, Trash2, Eye, EyeOff, ExternalLink, Plus, X } from "lucide-react";

const API_BASE = "https://api.propertydronerealty.com";

const PROPERTY_TYPES = [
    "Flat",
    "Apartment",
    "Row House",
    "Villa",
    "Penthouse",
    "Office",
    "Shop",
    "Showroom",
    "Plot",
    "Commercial Space",
];

const CONFIGURATIONS = ["1 RK", "1 BHK", "2 BHK", "3 BHK", "4 BHK", "4+ BHK", "N/A"];

const STATUS_OPTIONS = [
    "Ready to Move",
    "Immediate Possession",
    "Available",
    "Few Units Left",
    "Sold Out",
];

interface FormState {
    listingId: string;
    title: string;
    slug: string;
    projectName: string;
    propertyCategory: string;
    propertyType: string;
    configuration: string;
    location: string;
    city: string;
    price: string;
    priceDisplay: string;
    priceOnRequest: boolean;
    carpetArea: string;
    builtUpArea: string;
    floor: string;
    totalFloors: string;
    propertyStatus: string;
    isPublished: boolean;
    possession: string;
    facing: string;
    parking: string;
    reraNumber: string;
    description: string;
    amenities: string;
    nearbyFacilities: string;
    googleMapUrl: string;
    videoUrl: string;
    contactName: string;
    contactMobile: string;
}

const initialFormState: FormState = {
    listingId: "",
    title: "",
    slug: "",
    projectName: "",
    propertyCategory: "Residential",
    propertyType: "Flat",
    configuration: "2 BHK",
    location: "",
    city: "Pune",
    price: "",
    priceDisplay: "",
    priceOnRequest: false,
    carpetArea: "",
    builtUpArea: "",
    floor: "",
    totalFloors: "",
    propertyStatus: "Ready to Move",
    isPublished: true,
    possession: "Ready to Move In",
    facing: "",
    parking: "",
    reraNumber: "",
    description: "",
    amenities: "",
    nearbyFacilities: "",
    googleMapUrl: "",
    videoUrl: "",
    contactName: "",
    contactMobile: "",
};

export default function ReadyToMoveInAdmin() {
    const [properties, setProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<FormState>(initialFormState);
    const [existingImages, setExistingImages] = useState<any[]>([]);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [adminSearch, setAdminSearch] = useState("");

    const normalizeRawImages = (raw: any): any[] => {
        if (Array.isArray(raw)) return raw.filter(Boolean);
        if (typeof raw === "string") {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed.filter(Boolean);
            } catch {
                // fallback
            }
            return raw.split(",").map((s) => s.trim()).filter(Boolean);
        }
        return [];
    };

    const getImagePath = (img: any): string => {
        if (typeof img === "string") return img.trim();
        if (img && typeof img === "object") return String(img.path || img.url || img.image || "").trim();
        return "";
    };

    const getFullImageUrl = (image: string): string => {
        const clean = image.replace(/\\/g, "/");
        if (/^https?:\/\//i.test(clean)) return clean;
        return `${API_BASE}${clean.startsWith("/") ? "" : "/"}${clean}`;
    };

    const toCsv = (val: any): string => {
        if (Array.isArray(val)) return val.join(", ");
        if (typeof val === "string") {
            try {
                const parsed = JSON.parse(val);
                if (Array.isArray(parsed)) return parsed.join(", ");
            } catch {
                // already csv
            }
            return val;
        }
        return "";
    };

    const fetchProperties = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_BASE}/api/ready-to-move-in`);
            setProperties(Array.isArray(res.data) ? res.data : []);
        } catch (err: any) {
            setMessage({ type: "error", text: err.message || "Failed to fetch properties" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProperties();
    }, []);

    // Auto-generate slug when creating new property
    useEffect(() => {
        if (editingId !== null) return;
        const base = `${formData.title} ${formData.location}`.trim();
        const slug = base
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "");
        setFormData((prev) => ({ ...prev, slug }));
    }, [formData.title, formData.location, editingId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === "checkbox") {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData((prev) => ({ ...prev, [name]: checked }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files);
            const previews = files.map((file) => URL.createObjectURL(file));
            setImageFiles((prev) => [...prev, ...files]);
            setImagePreviews((prev) => [...prev, ...previews]);
        }
        e.target.value = "";
    };

    const removeNewImage = (index: number) => {
        setImageFiles((prev) => prev.filter((_, i) => i !== index));
        setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = (index: number) => {
        setExistingImages((prev) => prev.filter((_, i) => i !== index));
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData(initialFormState);
        setExistingImages([]);
        setImageFiles([]);
        setImagePreviews([]);
    };

    const handleEdit = (prop: any) => {
        setEditingId(prop.id);
        setFormData({
            listingId: prop.listingId || "",
            title: prop.title || "",
            slug: prop.slug || "",
            projectName: prop.projectName || "",
            propertyCategory: prop.propertyCategory || "Residential",
            propertyType: prop.propertyType || "Flat",
            configuration: prop.configuration || "2 BHK",
            location: prop.location || "",
            city: prop.city || "Pune",
            price: prop.price !== null && prop.price !== undefined ? String(prop.price) : "",
            priceDisplay: prop.priceDisplay || "",
            priceOnRequest: Boolean(prop.priceOnRequest),
            carpetArea: prop.carpetArea !== null && prop.carpetArea !== undefined ? String(prop.carpetArea) : "",
            builtUpArea: prop.builtUpArea !== null && prop.builtUpArea !== undefined ? String(prop.builtUpArea) : "",
            floor: prop.floor || "",
            totalFloors: prop.totalFloors || "",
            propertyStatus: prop.propertyStatus || "Ready to Move",
            isPublished: prop.isPublished !== undefined ? Boolean(prop.isPublished) : true,
            possession: prop.possession || "Ready to Move In",
            facing: prop.facing || "",
            parking: prop.parking || "",
            reraNumber: prop.reraNumber || "",
            description: prop.description || "",
            amenities: toCsv(prop.amenities),
            nearbyFacilities: toCsv(prop.nearbyFacilities),
            googleMapUrl: prop.googleMapUrl || "",
            videoUrl: prop.videoUrl || "",
            contactName: prop.contactName || "",
            contactMobile: prop.contactMobile || "",
        });
        setExistingImages(normalizeRawImages(prop.images));
        setImageFiles([]);
        setImagePreviews([]);
        setMessage(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            setMessage({ type: "error", text: "Property Title is required." });
            return;
        }
        setIsSubmitting(true);
        setMessage(null);

        try {
            const payload = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                payload.append(key, String(value));
            });

            if (editingId !== null) {
                payload.append("images", JSON.stringify(existingImages));
            }

            imageFiles.forEach((file) => {
                payload.append("readyToMoveImages", file);
            });

            if (editingId !== null) {
                await axios.put(`${API_BASE}/api/ready-to-move-in/${editingId}`, payload, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                setMessage({ type: "success", text: "Ready to Move In property updated successfully!" });
            } else {
                await axios.post(`${API_BASE}/api/ready-to-move-in`, payload, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                setMessage({ type: "success", text: "Ready to Move In property added successfully!" });
            }

            resetForm();
            fetchProperties();
        } catch (err: any) {
            setMessage({
                type: "error",
                text: err.response?.data?.message || "Failed to save property",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleTogglePublish = async (prop: any) => {
        try {
            const res = await axios.patch(`${API_BASE}/api/ready-to-move-in/${prop.id}/toggle-publish`);
            setProperties((prev) =>
                prev.map((item) => (item.id === prop.id ? res.data : item))
            );
        } catch (err: any) {
            alert("Failed to update publish status: " + err.message);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this Ready to Move In property?")) return;
        try {
            await axios.delete(`${API_BASE}/api/ready-to-move-in/${id}`);
            setProperties((prev) => prev.filter((p) => p.id !== id));
            if (editingId === id) resetForm();
        } catch (err: any) {
            alert("Failed to delete property: " + err.message);
        }
    };

    const formatPrice = (prop: any) => {
        if (prop.priceOnRequest) return "Price on Request";
        if (prop.priceDisplay) return prop.priceDisplay;
        if (!prop.price) return "Price on Request";
        const num = Number(prop.price);
        if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
        if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
        return `₹${num.toLocaleString("en-IN")}`;
    };

    const filteredProperties = properties.filter((p) => {
        if (!adminSearch.trim()) return true;
        const q = adminSearch.toLowerCase();
        return (
            String(p.title || "").toLowerCase().includes(q) ||
            String(p.location || "").toLowerCase().includes(q) ||
            String(p.projectName || "").toLowerCase().includes(q) ||
            String(p.listingId || "").toLowerCase().includes(q)
        );
    });

    return (
        <div className="container mx-auto p-6 space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#172747]">Ready to Move In Properties</h1>
                    <p className="text-sm text-gray-500">Add, edit, publish, unpublish, and manage Ready to Move In listings.</p>
                </div>
                <Link
                    href="/ready-to-move-in-properties"
                    target="_blank"
                    className="inline-flex items-center gap-2 bg-blue-50 text-[#172747] px-4 py-2 rounded-lg font-medium hover:bg-blue-100 transition text-sm"
                >
                    View Live Page <ExternalLink size={16} />
                </Link>
            </div>

            {message && (
                <div
                    className={`p-4 rounded-lg ${
                        message.type === "success"
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : "bg-red-100 text-red-800 border border-red-200"
                    }`}
                >
                    {message.text}
                </div>
            )}

            {/* Add / Edit Form */}
            <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-xl p-6 space-y-6 border border-gray-100">
                <div className="flex items-center justify-between border-b pb-3">
                    <h2 className="text-xl font-semibold text-[#172747] flex items-center gap-2">
                        {editingId !== null ? <Edit size={20} /> : <Plus size={20} />}
                        {editingId !== null ? "Edit Ready to Move In Property" : "Add New Ready to Move In Property"}
                    </h2>
                    {editingId !== null && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="text-sm text-gray-600 hover:text-gray-900 underline"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Property Title *</label>
                        <input
                            name="title"
                            required
                            placeholder="e.g., Spacious 3 BHK Ready Flat in Baner"
                            value={formData.title}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Slug (URL-friendly)</label>
                        <input
                            name="slug"
                            placeholder="auto-generated-from-title"
                            value={formData.slug}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full bg-gray-50"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Listing ID (optional)</label>
                        <input
                            name="listingId"
                            placeholder="Auto-generated if blank"
                            value={formData.listingId}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Project / Building Name</label>
                        <input
                            name="projectName"
                            placeholder="e.g., Kasturi Epitome"
                            value={formData.projectName}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Category *</label>
                        <select
                            name="propertyCategory"
                            value={formData.propertyCategory}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        >
                            <option value="Residential">Residential</option>
                            <option value="Commercial">Commercial</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Property Type *</label>
                        <select
                            name="propertyType"
                            value={formData.propertyType}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        >
                            {PROPERTY_TYPES.map((t) => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Configuration (BHK)</label>
                        <select
                            name="configuration"
                            value={formData.configuration}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        >
                            {CONFIGURATIONS.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Location & Pricing */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Location / Area *</label>
                        <input
                            name="location"
                            placeholder="e.g., Baner, Wakad, Hinjewadi"
                            value={formData.location}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">City</label>
                        <input
                            name="city"
                            placeholder="Pune"
                            value={formData.city}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Price (Numeric in ₹ for filter)</label>
                        <input
                            name="price"
                            type="number"
                            disabled={formData.priceOnRequest}
                            placeholder="e.g., 8500000"
                            value={formData.price}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full disabled:bg-gray-100"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Price Display Label (optional)</label>
                        <input
                            name="priceDisplay"
                            disabled={formData.priceOnRequest}
                            placeholder="e.g., ₹85 Lakhs"
                            value={formData.priceDisplay}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full disabled:bg-gray-100"
                        />
                    </div>
                </div>

                {/* Area & Floors */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Carpet Area (sq. ft.)</label>
                        <input
                            name="carpetArea"
                            type="number"
                            placeholder="e.g., 1050"
                            value={formData.carpetArea}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Built-up Area (sq. ft.)</label>
                        <input
                            name="builtUpArea"
                            type="number"
                            placeholder="e.g., 1350"
                            value={formData.builtUpArea}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Floor</label>
                        <input
                            name="floor"
                            placeholder="e.g., 5"
                            value={formData.floor}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Total Floors</label>
                        <input
                            name="totalFloors"
                            placeholder="e.g., 14"
                            value={formData.totalFloors}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Availability / Status</label>
                        <select
                            name="propertyStatus"
                            value={formData.propertyStatus}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        >
                            {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Extra Specs */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Facing</label>
                        <input
                            name="facing"
                            placeholder="e.g., East"
                            value={formData.facing}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Parking</label>
                        <input
                            name="parking"
                            placeholder="e.g., 1 Covered Car Parking"
                            value={formData.parking}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">RERA Number</label>
                        <input
                            name="reraNumber"
                            placeholder="e.g., P52100000000"
                            value={formData.reraNumber}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Possession</label>
                        <input
                            name="possession"
                            placeholder="Ready to Move In"
                            value={formData.possession}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                </div>

                {/* Amenities, Nearby & Description */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Amenities (comma separated)</label>
                        <input
                            name="amenities"
                            placeholder="Swimming Pool, Gym, Clubhouse, 24x7 Security, Lift"
                            value={formData.amenities}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Nearby Facilities (comma separated)</label>
                        <input
                            name="nearbyFacilities"
                            placeholder="Metro Station (500m), Jupiter Hospital, Balewadi High Street"
                            value={formData.nearbyFacilities}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                    <textarea
                        name="description"
                        rows={3}
                        placeholder="Complete property description..."
                        value={formData.description}
                        onChange={handleChange}
                        className="border p-2.5 rounded-lg w-full"
                    />
                </div>

                {/* Media & Contact */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Google Map Embed / Link</label>
                        <input
                            name="googleMapUrl"
                            placeholder="Google Maps URL"
                            value={formData.googleMapUrl}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">YouTube Video URL</label>
                        <input
                            name="videoUrl"
                            placeholder="https://youtube.com/..."
                            value={formData.videoUrl}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Person Name</label>
                        <input
                            name="contactName"
                            placeholder="Sales Advisor Name"
                            value={formData.contactName}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Mobile</label>
                        <input
                            name="contactMobile"
                            placeholder="e.g., 919561477575"
                            value={formData.contactMobile}
                            onChange={handleChange}
                            className="border p-2.5 rounded-lg w-full"
                        />
                    </div>
                </div>

                {/* Checkboxes */}
                <div className="flex flex-wrap gap-6 pt-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            name="priceOnRequest"
                            checked={formData.priceOnRequest}
                            onChange={handleChange}
                            className="w-4 h-4 accent-[#172747]"
                        />
                        <span className="text-sm font-medium text-gray-700">Show “Price on Request”</span>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            name="isPublished"
                            checked={formData.isPublished}
                            onChange={handleChange}
                            className="w-4 h-4 accent-[#172747]"
                        />
                        <span className="text-sm font-medium text-gray-700">Publish Immediately on Website</span>
                    </label>
                </div>

                {/* Photos */}
                <div className="space-y-3">
                    <label className="block text-xs font-semibold text-gray-600">Property Photos (Multiple)</label>

                    {editingId !== null && existingImages.length > 0 && (
                        <div>
                            <p className="text-xs text-gray-500 mb-2">Existing Photos:</p>
                            <div className="flex flex-wrap gap-3">
                                {existingImages.map((img, idx) => {
                                    const imgPath = getImagePath(img);
                                    if (!imgPath) return null;
                                    return (
                                        <div key={idx} className="relative w-24 h-24">
                                            <img
                                                src={getFullImageUrl(imgPath)}
                                                alt={`Existing ${idx + 1}`}
                                                className="w-full h-full object-cover rounded-lg border"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeExistingImage(idx)}
                                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {imagePreviews.length > 0 && (
                        <div>
                            <p className="text-xs text-gray-500 mb-2">New Photos to Upload:</p>
                            <div className="flex flex-wrap gap-3">
                                {imagePreviews.map((preview, idx) => (
                                    <div key={idx} className="relative w-24 h-24">
                                        <img
                                            src={preview}
                                            alt={`Preview ${idx + 1}`}
                                            className="w-full h-full object-cover rounded-lg border"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeNewImage(idx)}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-[#172747] text-white px-6 py-3 rounded-lg hover:bg-opacity-90 w-full font-semibold transition"
                    >
                        {isSubmitting
                            ? "Saving..."
                            : editingId !== null
                                ? "Update Ready to Move In Property"
                                : "Add Ready to Move In Property"}
                    </button>
                    {editingId !== null && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold whitespace-nowrap"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* Listings Table / Cards */}
            <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <h2 className="text-xl font-semibold text-[#172747]">
                        All Ready to Move In Listings ({filteredProperties.length})
                    </h2>
                    <input
                        type="text"
                        placeholder="Search by title, project, location, or ID..."
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        className="border p-2 rounded-lg w-full sm:w-80 text-sm"
                    />
                </div>

                {loading ? (
                    <div className="p-6 text-gray-500">Loading properties...</div>
                ) : filteredProperties.length === 0 ? (
                    <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-4">
                        No Ready to Move In properties found.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredProperties.map((prop) => {
                            const imgs = normalizeRawImages(prop.images).map(getImagePath).filter(Boolean);
                            return (
                                <div
                                    key={prop.id}
                                    className="bg-white shadow rounded-xl p-5 border border-gray-100 flex flex-col md:flex-row gap-5 justify-between items-start md:items-center"
                                >
                                    <div className="flex gap-4 items-start flex-1">
                                        <div className="w-28 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 border">
                                            {imgs[0] ? (
                                                <img
                                                    src={getFullImageUrl(imgs[0])}
                                                    alt={prop.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                                                    No Image
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                                                    {prop.listingId || `#${prop.id}`}
                                                </span>
                                                <span
                                                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                                        prop.isPublished
                                                            ? "bg-green-100 text-green-800"
                                                            : "bg-gray-200 text-gray-700"
                                                    }`}
                                                >
                                                    {prop.isPublished ? "Published" : "Unpublished"}
                                                </span>
                                                <span className="text-xs bg-blue-50 text-[#172747] px-2.5 py-0.5 rounded-full font-medium">
                                                    {prop.propertyCategory} • {prop.propertyType}
                                                </span>
                                                {prop.configuration && prop.configuration !== "N/A" && (
                                                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                                                        {prop.configuration}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-lg font-bold text-[#172747]">{prop.title}</h3>
                                            <p className="text-sm text-gray-600">
                                                {prop.projectName ? `${prop.projectName} • ` : ""}
                                                {prop.location || "Pune"}
                                                {prop.city ? `, ${prop.city}` : ""}
                                            </p>
                                            <p className="text-sm font-semibold text-[#172747]">
                                                {formatPrice(prop)}
                                                {prop.carpetArea ? ` • ${prop.carpetArea} sq.ft. Carpet` : ""}
                                                {prop.floor ? ` • Floor ${prop.floor}${prop.totalFloors ? `/${prop.totalFloors}` : ""}` : ""}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                                        <button
                                            type="button"
                                            onClick={() => handleTogglePublish(prop)}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition ${
                                                prop.isPublished
                                                    ? "border-amber-300 text-amber-700 hover:bg-amber-50"
                                                    : "border-green-300 text-green-700 hover:bg-green-50"
                                            }`}
                                        >
                                            {prop.isPublished ? <EyeOff size={15} /> : <Eye size={15} />}
                                            {prop.isPublished ? "Unpublish" : "Publish"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(prop)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                                        >
                                            <Edit size={15} /> Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(prop.id)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-50 text-red-700 hover:bg-red-100 transition"
                                        >
                                            <Trash2 size={15} /> Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
