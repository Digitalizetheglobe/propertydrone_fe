"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Plus } from "lucide-react";

const API_BASE = "https://api.propertydronerealty.com";

export default function ShowAllCommercialProperties() {
    const [properties, setProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Normalize images (array of {path} objects, array of strings, or comma-separated string)
    const getPropertyImages = (prop: any): string[] => {
        const raw = prop?.images;
        let list: any[] = [];
        if (Array.isArray(raw)) list = raw;
        else if (typeof raw === 'string') list = raw.split(',');

        return list.map(item => {
            if (typeof item === 'string') return item.trim();
            if (item && typeof item === 'object') {
                return String(item.path || item.url || item.image || '').trim();
            }
            return '';
        }).filter(Boolean);
    };

    const getFullImageUrl = (image: string): string => {
        const clean = image.replace(/\\/g, '/');
        if (/^https?:\/\//i.test(clean)) return clean;
        return `${API_BASE}${clean.startsWith('/') ? '' : '/'}${clean}`;
    };

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const img = e.target as HTMLImageElement;
        if (img.src.includes('/uploads/commercial-properties/') && !img.dataset.fallback) {
            img.dataset.fallback = '1';
            img.src = img.src.replace('/uploads/commercial-properties/', '/uploads/others/');
        } else {
            img.style.display = 'none';
        }
    };

    // Fetch properties
    const fetchProperties = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE}/api/commercial-properties`);
            setProperties(response.data);
        } catch (err: any) {
            setError(err.message || "Failed to fetch properties");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProperties();
    }, []);

    // Delete property
    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this property?")) return;
        try {
            await axios.delete(`${API_BASE}/api/commercial-properties/${id}`);
            setProperties(properties.filter((prop) => prop.id !== id));
        } catch (err: any) {
            alert("Failed to delete property: " + err.message);
        }
    };

    if (loading) return <div className="p-6">Loading...</div>;
    if (error) return <div className="p-6 text-red-500">Error: {error}</div>;

    return (
        <div className="container mx-auto p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">All Commercial Properties</h1>
                <Link href="/dashboard/add-commercial-properties" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
                    <Plus size={18} className="inline mr-1" /> Add Property
                </Link>
            </div>

            {/* Cards Layout */}
            {properties.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-4">
                    No commercial properties found.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {properties.map((prop) => (
                        <div key={prop.id} className="bg-white shadow-lg rounded-lg p-6 transition-all hover:shadow-xl">
                            <h3 className="text-2xl font-bold">{prop.title || prop.buildingName || 'N/A'}</h3>
                            <p className="text-gray-600">
                                {prop.location || 'N/A'}{prop.city ? `, ${prop.city}` : ''}
                            </p>

                            {/* Images */}
                            {getPropertyImages(prop).length > 0 && (
                                <div className="mt-4">
                                    <h4 className="text-lg font-semibold mb-2">Property Images</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                        {getPropertyImages(prop).map((image, imgIndex) => {
                                            const fullUrl = getFullImageUrl(image);

                                            return (
                                                <div key={imgIndex} className="relative h-32 border rounded overflow-hidden bg-gray-100">
                                                    <img
                                                        src={fullUrl}
                                                        alt={`${prop.title || prop.buildingName} - Image ${imgIndex + 1}`}
                                                        className="w-full h-full object-cover"
                                                        onError={handleImageError}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                                <p><strong>Listing ID:</strong> {prop.listingId || 'N/A'}</p>
                                <p><strong>Building:</strong> {prop.buildingName || 'N/A'}</p>
                                <p><strong>Unit:</strong> {prop.unitNumber || 'N/A'}</p>
                                <p><strong>Floor:</strong> {prop.floor || 'N/A'}</p>
                                <p><strong>Type:</strong> {prop.propertyType || 'N/A'}</p>
                                <p><strong>Status:</strong> {prop.propertyStatus || 'N/A'}</p>
                                <p><strong>Built-up Area:</strong> {prop.builtUpArea ? `${prop.builtUpArea} sq.ft` : 'N/A'}</p>
                                <p><strong>Carpet Area:</strong> {prop.carpetArea ? `${prop.carpetArea} sq.ft` : 'N/A'}</p>
                                <p><strong>Car Parking:</strong> {prop.reservedCarParking ?? 'N/A'}</p>
                                <p><strong>2-Wheeler Parking:</strong> {prop.reserved2WheelerParking ?? 'N/A'}</p>
                                <p><strong>Price/SqFt:</strong> {prop.pricePerSqFt ? `₹${prop.pricePerSqFt}` : 'N/A'}</p>
                                <p><strong>Total Price:</strong> {prop.totalPrice ? `₹${prop.totalPrice}` : 'N/A'}</p>
                                <p><strong>Possession:</strong> {prop.possession || 'N/A'}</p>
                                <p><strong>Posted By:</strong> {prop.postedBy || 'N/A'}</p>
                            </div>

                            {prop.slug && <p className="mt-4 text-sm text-gray-500"><strong>Slug:</strong> {prop.slug}</p>}

                            <div className="flex justify-end gap-4 mt-6">
                                <button
                                    onClick={() => handleDelete(prop.id)}
                                    className="text-red-600 hover:text-red-800"
                                >
                                    Delete
                                </button>
                                <Link
                                    href={`/dashboard/add-commercial-properties?id=${prop.id}`}
                                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                                >
                                    Edit
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
