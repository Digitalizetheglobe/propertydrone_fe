"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "https://api.propertydronerealty.com";

const SECTIONS = ["About Us", "Homepage", "Projects", "Commercial", "Other"];

export default function GalleryManager() {
    const [galleries, setGalleries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state
    const [editingId, setEditingId] = useState<number | null>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [section, setSection] = useState("About Us");
    const [existingImages, setExistingImages] = useState<any[]>([]);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    const normalizeRawImages = (raw: any): any[] => {
        if (Array.isArray(raw)) return raw.filter(Boolean);
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed.filter(Boolean);
            } catch {
                // fallback to comma-separated string
            }
            return raw.split(',').map(s => s.trim()).filter(Boolean);
        }
        return [];
    };

    const getImagePath = (img: any): string => {
        if (typeof img === 'string') return img.trim();
        if (img && typeof img === 'object') return String(img.path || img.url || img.image || '').trim();
        return '';
    };

    const getGalleryImages = (item: any): string[] => {
        return normalizeRawImages(item?.images).map(getImagePath).filter(Boolean);
    };

    const getFullImageUrl = (image: string): string => {
        const clean = image.replace(/\\/g, '/');
        if (/^https?:\/\//i.test(clean)) return clean;
        return `${API_BASE}${clean.startsWith('/') ? '' : '/'}${clean}`;
    };

    const fetchGalleries = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE}/api/gallery`);
            setGalleries(response.data);
        } catch (err: any) {
            setMessage(err.message || "Failed to fetch gallery");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGalleries();
    }, []);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files);
            const previews = files.map(file => URL.createObjectURL(file));
            setImageFiles(prev => [...prev, ...files]);
            setImagePreviews(prev => [...prev, ...previews]);
        }
        e.target.value = '';
    };

    const removeNewImage = (index: number) => {
        setImageFiles(prev => prev.filter((_, i) => i !== index));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = (index: number) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index));
    };

    const resetForm = () => {
        setEditingId(null);
        setTitle("");
        setDescription("");
        setSection("About Us");
        setExistingImages([]);
        setImageFiles([]);
        setImagePreviews([]);
    };

    const handleEdit = (item: any) => {
        setEditingId(item.id);
        setTitle(item.title || "");
        setDescription(item.description || "");
        setSection(item.section || "About Us");
        setExistingImages(normalizeRawImages(item.images));
        setImageFiles([]);
        setImagePreviews([]);
        setMessage("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId === null && imageFiles.length === 0) {
            setMessage("Please select at least one image");
            return;
        }
        if (editingId !== null && existingImages.length === 0 && imageFiles.length === 0) {
            setMessage("Please keep or select at least one image");
            return;
        }

        setIsSubmitting(true);
        setMessage("");

        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("description", description);
            formData.append("section", section);
            if (editingId !== null) {
                formData.append("images", JSON.stringify(existingImages));
            }
            imageFiles.forEach(file => formData.append("galleryImages", file));

            if (editingId !== null) {
                await axios.put(`${API_BASE}/api/gallery/${editingId}`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setMessage("Gallery updated successfully!");
            } else {
                await axios.post(`${API_BASE}/api/gallery`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setMessage("Gallery images added successfully!");
            }

            resetForm();
            fetchGalleries();
        } catch (err: any) {
            setMessage(err.response?.data?.message || (editingId !== null ? "Error updating gallery" : "Error adding gallery images"));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this gallery?")) return;
        try {
            await axios.delete(`${API_BASE}/api/gallery/${id}`);
            setGalleries(prev => prev.filter(g => g.id !== id));
            if (editingId === id) {
                resetForm();
            }
        } catch (err: any) {
            alert("Failed to delete gallery: " + err.message);
        }
    };

    if (loading) return <div className="p-6">Loading...</div>;

    return (
        <div className="container mx-auto p-6 space-y-8">
            <h1 className="text-2xl font-bold">Gallery Manager</h1>

            {message && (
                <div className={`p-4 rounded ${message.includes("success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {message}
                </div>
            )}

            {/* Add / Edit Gallery Form */}
            <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">
                        {editingId !== null ? "Edit Gallery" : "Add Gallery Images"}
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        placeholder="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="border p-2 rounded w-full"
                    />
                    <select
                        value={section}
                        onChange={(e) => setSection(e.target.value)}
                        className="border p-2 rounded w-full"
                    >
                        {SECTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>

                <textarea
                    placeholder="Description (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="border p-2 rounded w-full"
                    rows={2}
                />

                {/* Existing image previews when editing */}
                {editingId !== null && existingImages.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700">Existing Images:</p>
                        <div className="flex flex-wrap gap-4">
                            {existingImages.map((img, index) => {
                                const imgPath = getImagePath(img);
                                if (!imgPath) return null;
                                return (
                                    <div key={index} className="relative w-24 h-24">
                                        <img src={getFullImageUrl(imgPath)} alt={`Existing ${index + 1}`} className="w-full h-full object-cover rounded border" />
                                        <button
                                            type="button"
                                            onClick={() => removeExistingImage(index)}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                        >
                                            x
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Image previews */}
                {imagePreviews.length > 0 && (
                    <div className="flex flex-wrap gap-4">
                        {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative w-24 h-24">
                                <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover rounded border" />
                                <button
                                    type="button"
                                    onClick={() => removeNewImage(index)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                >
                                    x
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />

                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-[#172747] text-white px-6 py-3 rounded hover:bg-opacity-90 w-full font-semibold"
                    >
                        {isSubmitting
                            ? (editingId !== null ? "Updating..." : "Uploading...")
                            : (editingId !== null ? "Update Gallery" : "Add Images to Gallery")}
                    </button>
                    {editingId !== null && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="bg-gray-200 text-gray-800 px-6 py-3 rounded hover:bg-gray-300 font-semibold whitespace-nowrap"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* Existing Galleries */}
            <div className="space-y-6">
                <h2 className="text-xl font-semibold">Uploaded Galleries</h2>

                {galleries.length === 0 ? (
                    <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-4">
                        No gallery images uploaded yet.
                    </div>
                ) : (
                    galleries.map((item) => (
                        <div key={item.id} className="bg-white shadow-lg rounded-lg p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-bold">{item.title || 'Untitled'}</h3>
                                    <p className="text-sm text-gray-500">
                                        {item.section || 'General'} • {getGalleryImages(item).length} image(s)
                                    </p>
                                    {item.description && <p className="text-sm text-gray-600 mt-1">{item.description}</p>}
                                </div>
                                <div className="flex items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(item)}
                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(item.id)}
                                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                {getGalleryImages(item).map((image, idx) => (
                                    <div key={idx} className="relative h-32 border rounded overflow-hidden bg-gray-100">
                                        <img
                                            src={getFullImageUrl(image)}
                                            alt={`${item.title} - ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
