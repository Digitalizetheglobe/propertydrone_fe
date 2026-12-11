"use client";
import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import { useSearchParams, useRouter } from "next/navigation";

const inputCls = "border p-2 rounded w-full";

const emptyUnit = () => ({
    unitNumber: "",
    floor: "",
    builtUpArea: "",
    carpetArea: "",
    reservedCarParking: "",
    reserved2WheelerParking: "",
    pricePerSqFt: "",
    totalPrice: ""
});

const emptyContact = () => ({ name: "", mobile: "" });

const splitList = (value: any): string[] =>
    typeof value === 'string' ? value.split(',').map(s => s.trim()).filter(Boolean) : [];

const joinList = (items: string[]) => items.map(s => s.trim()).filter(Boolean).join(', ');

function StringListEditor({ items, onChange, placeholder, addLabel }: {
    items: string[];
    onChange: (items: string[]) => void;
    placeholder: string;
    addLabel: string;
}) {
    return (
        <div className="space-y-2">
            {items.map((item, index) => (
                <div key={index} className="flex gap-2">
                    <input
                        value={item}
                        onChange={(e) => onChange(items.map((v, i) => (i === index ? e.target.value : v)))}
                        placeholder={placeholder}
                        className={inputCls}
                    />
                    <button
                        type="button"
                        onClick={() => onChange(items.filter((_, i) => i !== index))}
                        className="px-3 bg-red-100 text-red-600 rounded hover:bg-red-200 font-bold"
                    >
                        ✕
                    </button>
                </div>
            ))}
            <button
                type="button"
                onClick={() => onChange([...items, ""])}
                className="text-blue-600 text-sm font-medium hover:underline"
            >
                + Add {addLabel}
            </button>
        </div>
    );
}

function UnitEditor({ unit, onChange, onRemove }: {
    unit: any;
    onChange: (field: string, value: string) => void;
    onRemove: () => void;
}) {
    return (
        <div className="border border-gray-200 rounded p-3 bg-white space-y-2">
            <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-gray-600">Unit {unit.unitNumber || ""}</span>
                <button type="button" onClick={onRemove} className="text-red-500 text-sm font-medium hover:underline">Remove</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <input placeholder="Unit Number" value={unit.unitNumber} onChange={(e) => onChange("unitNumber", e.target.value)} className={inputCls} />
                <input placeholder="Floor" value={unit.floor} onChange={(e) => onChange("floor", e.target.value)} className={inputCls} />
                <input placeholder="Built-up Area" value={unit.builtUpArea} onChange={(e) => onChange("builtUpArea", e.target.value)} className={inputCls} />
                <input placeholder="Carpet Area" value={unit.carpetArea} onChange={(e) => onChange("carpetArea", e.target.value)} className={inputCls} />
                <input placeholder="Car Parking" value={unit.reservedCarParking} onChange={(e) => onChange("reservedCarParking", e.target.value)} className={inputCls} />
                <input placeholder="2-Wheeler Parking" value={unit.reserved2WheelerParking} onChange={(e) => onChange("reserved2WheelerParking", e.target.value)} className={inputCls} />
                <input placeholder="Price Per Sq Ft" value={unit.pricePerSqFt} onChange={(e) => onChange("pricePerSqFt", e.target.value)} className={inputCls} />
                <input placeholder="Total Price" value={unit.totalPrice} onChange={(e) => onChange("totalPrice", e.target.value)} className={inputCls} />
            </div>
        </div>
    );
}

function AddCommercialPropertyContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const editId = searchParams.get("id");

    const [formData, setFormData] = useState({
        listingId: "",
        slug: "",
        title: "",
        buildingName: "",
        unitNumber: "",
        floor: "",
        location: "",
        city: "",
        builtUpArea: "",
        carpetArea: "",
        reservedCarParking: "",
        reserved2WheelerParking: "",
        amenities: "",
        furnishedDetails: {
            furnished: false,
            workstations: "",
            cabins: "",
            conferenceRoom: false,
            pantry: false,
            airConditioning: false
        },
        pricePerSqFt: "",
        totalPrice: "",
        propertyType: "Office",
        propertyStatus: "Available",
        possession: "",
        demo1: "",
        demo2: "",
        demo3: "",
        demo4: "",
        postedBy: "",
        images: "",
        videoUrl: "",
        googleMapUrl: "",
        description: "",
        reraNumber: "",
        contact: {
            name: "",
            mobile: ""
        }
    });

    // Multi-value states (stored inside existing JSON / comma-separated backend fields)
    const [units, setUnits] = useState<any[]>([]);
    const [highlights, setHighlights] = useState<string[]>([]);
    const [contacts, setContacts] = useState<any[]>([emptyContact()]);
    const [videoUrls, setVideoUrls] = useState<string[]>([]);
    const [mapUrls, setMapUrls] = useState<string[]>([]);
    const [reraNumbers, setReraNumbers] = useState<string[]>([]);
    const [amenityInput, setAmenityInput] = useState("");

    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // New states for file upload
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    // Fetch details if in edit mode
    useEffect(() => {
        if (editId) {
            const fetchDetails = async () => {
                try {
                    const response = await axios.get(`https://api.propertydronerealty.com/api/commercial-properties/${editId}`);
                    const data = response.data;

                    // Transform amenity array to string for form if needed
                    let amenitiesStr = data.amenities;
                    if (Array.isArray(data.amenities)) {
                        amenitiesStr = data.amenities.join(", ");
                    }

                    // Similarly for images representation in text field (for existing ones)
                    let imagesStr = data.images;
                    if (Array.isArray(data.images)) {
                        imagesStr = data.images.join(", ");
                    }

                    const { units: fdUnits, highlights: fdHighlights, ...fdRest } = data.furnishedDetails || {};
                    const contactData = data.contact || {};
                    const extraContacts = Array.isArray(contactData.contacts) ? contactData.contacts : [];

                    setFormData({
                        ...data,
                        amenities: amenitiesStr || "",
                        images: imagesStr || "",
                        furnishedDetails: {
                            furnished: false,
                            workstations: "",
                            cabins: "",
                            conferenceRoom: false,
                            pantry: false,
                            airConditioning: false,
                            ...fdRest
                        },
                        contact: {
                            name: contactData.name || "",
                            mobile: contactData.mobile || ""
                        }
                    });

                    setUnits(Array.isArray(fdUnits) ? fdUnits : []);
                    setHighlights(Array.isArray(fdHighlights) ? fdHighlights : [data.demo1, data.demo2, data.demo3, data.demo4].filter(Boolean));
                    setContacts([{ name: contactData.name || "", mobile: contactData.mobile || "" }, ...extraContacts]);
                    setVideoUrls(splitList(data.videoUrl));
                    setMapUrls(splitList(data.googleMapUrl));
                    setReraNumbers(splitList(data.reraNumber));
                } catch (error) {
                    console.error("Error fetching details:", error);
                    setMessage("Failed to load property details");
                }
            };
            fetchDetails();
        }
    }, [editId]);

    // Auto-generate slug (Only on create)
    useEffect(() => {
        if (!editId) {
            const base = formData.title || formData.buildingName;
            if (base) {
                const slug = base.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                setFormData(prev => ({ ...prev, slug }));
            }
        }
    }, [formData.title, formData.buildingName, editId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;

        if (name.includes(".")) {
            const [parent, child] = name.split(".");
            setFormData((prev: any) => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
                }
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        if (name.includes(".")) {
            const [parent, child] = name.split(".");
            setFormData((prev: any) => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: checked
                }
            }));
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files);
            const newPreviews = files.map(file => URL.createObjectURL(file));

            setImageFiles(prev => [...prev, ...files]);
            setImagePreviews(prev => [...prev, ...newPreviews]);
        }
    };

    const removeImage = (index: number, isExisting: boolean) => {
        if (isExisting) {
            if (typeof formData.images === 'string') {
                const currentImages = formData.images.split(",").map(s => s.trim()).filter(Boolean);
                const newImages = currentImages.filter((_, i) => i !== index);
                setFormData(prev => ({ ...prev, images: newImages.join(", ") }));
            }
        } else {
            setImageFiles(prev => prev.filter((_, i) => i !== index));
            setImagePreviews(prev => prev.filter((_, i) => i !== index));
        }
    };

    // Amenities chip helpers
    const amenityList = formData.amenities ? formData.amenities.split(',').map(s => s.trim()).filter(Boolean) : [];

    const addAmenity = () => {
        const value = amenityInput.trim();
        if (value && !amenityList.includes(value)) {
            setFormData(prev => ({ ...prev, amenities: prev.amenities ? `${prev.amenities}, ${value}` : value }));
        }
        setAmenityInput("");
    };

    const removeAmenity = (amenity: string) => {
        setFormData(prev => ({ ...prev, amenities: amenityList.filter(a => a !== amenity).join(', ') }));
    };

    // Units helpers
    const updateUnit = (index: number, field: string, value: string) => {
        setUnits(prev => prev.map((u, i) => (i === index ? { ...u, [field]: value } : u)));
    };

    // Contacts helpers
    const updateContact = (index: number, field: string, value: string) => {
        setContacts(prev => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
    };

    const resetForm = () => {
        setFormData({
            listingId: "",
            slug: "",
            title: "",
            buildingName: "",
            unitNumber: "",
            floor: "",
            location: "",
            city: "",
            builtUpArea: "",
            carpetArea: "",
            reservedCarParking: "",
            reserved2WheelerParking: "",
            amenities: "",
            furnishedDetails: {
                furnished: false,
                workstations: "",
                cabins: "",
                conferenceRoom: false,
                pantry: false,
                airConditioning: false
            },
            pricePerSqFt: "",
            totalPrice: "",
            propertyType: "Office",
            propertyStatus: "Available",
            possession: "",
            demo1: "",
            demo2: "",
            demo3: "",
            demo4: "",
            postedBy: "",
            images: "",
            videoUrl: "",
            googleMapUrl: "",
            description: "",
            reraNumber: "",
            contact: { name: "", mobile: "" }
        });
        setUnits([]);
        setHighlights([]);
        setContacts([emptyContact()]);
        setVideoUrls([]);
        setMapUrls([]);
        setReraNumbers([]);
        setAmenityInput("");
        setImageFiles([]);
        setImagePreviews([]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage("");

        try {
            const submitData = new FormData();

            // Append basic fields
            Object.entries(formData).forEach(([key, value]) => {
                if (key === 'furnishedDetails' || key === 'contact') {
                    submitData.append(key, JSON.stringify(value));
                } else if (key === 'images') {
                    // images is stored as comma-separated string in formData
                    submitData.append(key, String(value || ""));
                } else {
                    // Convert other values (boolean, number, string) to string
                    submitData.append(key, String(value || ''));
                }
            });

            // Override JSON/comma-separated fields with multi-value payloads
            const validUnits = units
                .filter(u => Object.values(u).some(v => v !== "" && v != null))
                .map(u => Object.fromEntries(Object.entries(u).map(([k, v]) => [k, v == null ? "" : String(v)])));
            const furnishedPayload = {
                ...formData.furnishedDetails,
                units: validUnits,
                highlights: highlights.map(h => h.trim()).filter(Boolean)
            };
            submitData.set('furnishedDetails', JSON.stringify(furnishedPayload));

            const validContacts = contacts.filter(c => c.name.trim() || c.mobile.trim());
            submitData.set('contact', JSON.stringify({
                name: validContacts[0]?.name || "",
                mobile: validContacts[0]?.mobile || "",
                contacts: validContacts.slice(1)
            }));

            submitData.set('videoUrl', joinList(videoUrls));
            submitData.set('googleMapUrl', joinList(mapUrls));
            submitData.set('reraNumber', joinList(reraNumbers));

            // Append new files
            imageFiles.forEach(file => {
                submitData.append("commercialPropertyImages", file);
            });

            // Ensure all fields are sent as strings
            submitData.set('reservedCarParking', String(formData.reservedCarParking || ''));
            submitData.set('reserved2WheelerParking', String(formData.reserved2WheelerParking || ''));
            submitData.set('builtUpArea', String(formData.builtUpArea || ''));
            submitData.set('carpetArea', String(formData.carpetArea || ''));
            submitData.set('pricePerSqFt', String(formData.pricePerSqFt || ''));
            submitData.set('totalPrice', String(formData.totalPrice || ''));
            if (formData.floor) submitData.set('floor', String(formData.floor));
            submitData.set('amenities', formData.amenities);

            if (editId) {
                await axios.put(`https://api.propertydronerealty.com/api/commercial-properties/${editId}`, submitData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setMessage("Commercial Property updated successfully!");
            } else {
                await axios.post("https://api.propertydronerealty.com/api/commercial-properties", submitData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setMessage("Commercial Property added successfully!");
                resetForm();
            }
            window.scrollTo(0, 0);

        } catch (error: any) {
            console.error(error);
            setMessage(error.response?.data?.message || "Error saving property");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="container mx-auto p-6 bg-white shadow-md rounded-lg">
            <h1 className="text-2xl font-bold mb-6">{editId ? "Edit Commercial Property" : "Add Commercial Property"}</h1>

            {message && (
                <div className={`p-4 mb-4 rounded ${message.includes("success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <input name="listingId" placeholder="Listing ID" value={formData.listingId} onChange={handleChange} className={inputCls} />
                    <input name="title" placeholder="Title (Optional)" value={formData.title} onChange={handleChange} className={inputCls} />
                    <input name="slug" placeholder="Slug (Auto)" value={formData.slug} readOnly className={`${inputCls} bg-gray-50`} />
                    <input name="buildingName" placeholder="Building Name" value={formData.buildingName} onChange={handleChange} className={inputCls} />
                    <input name="unitNumber" placeholder="Unit Number" value={formData.unitNumber} onChange={handleChange} className={inputCls} />
                    <input name="floor" placeholder="Floor" value={formData.floor} onChange={handleChange} className={inputCls} />
                </div>

                {/* Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input name="location" placeholder="Location Area (e.g. Andheri East)" value={formData.location} onChange={handleChange} className={inputCls} />
                    <input name="city" placeholder="City" value={formData.city} onChange={handleChange} className={inputCls} />
                </div>

                {/* Area & Parking */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input name="builtUpArea" placeholder="Built-up Area" value={formData.builtUpArea} onChange={handleChange} className={inputCls} />
                    <input name="carpetArea" placeholder="Carpet Area" value={formData.carpetArea} onChange={handleChange} className={inputCls} />
                    <input name="reservedCarParking" placeholder="Car Parking" value={formData.reservedCarParking} onChange={handleChange} className={inputCls} />
                    <input name="reserved2WheelerParking" placeholder="2-Wheeler Parking" value={formData.reserved2WheelerParking} onChange={handleChange} className={inputCls} />
                </div>

                {/* Price & Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input name="pricePerSqFt" placeholder="Price Per Sq Ft" value={formData.pricePerSqFt} onChange={handleChange} className={inputCls} />
                    <input name="totalPrice" placeholder="Total Price" value={formData.totalPrice} onChange={handleChange} className={inputCls} />
                    <select name="propertyType" value={formData.propertyType} onChange={handleChange} className={inputCls}>
                        <option value="Office">Office</option>
                        <option value="Shop">Shop</option>
                        <option value="Showroom">Showroom</option>
                        <option value="Warehouse">Warehouse</option>
                        <option value="Industrial">Industrial</option>
                        <option value="Commercial">Commercial</option>
                    </select>
                    <select name="propertyStatus" value={formData.propertyStatus} onChange={handleChange} className={inputCls}>
                        <option value="Available">Available</option>
                        <option value="Sold">Sold</option>
                        <option value="Leased">Leased</option>
                    </select>
                    <input name="possession" placeholder="Possession (e.g. Immediate)" value={formData.possession} onChange={handleChange} className={inputCls} />
                </div>

                {/* Additional Units (multiple units for same property) */}
                <div className="border p-4 rounded bg-gray-50 space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Additional Units</h3>
                        <button
                            type="button"
                            onClick={() => setUnits(prev => [...prev, emptyUnit()])}
                            className="text-blue-600 text-sm font-medium hover:underline"
                        >
                            + Add Unit
                        </button>
                    </div>
                    {units.length === 0 && <p className="text-sm text-gray-500">No additional units added. The fields above describe the primary unit.</p>}
                    {units.map((unit, index) => (
                        <UnitEditor
                            key={index}
                            unit={unit}
                            onChange={(field, value) => updateUnit(index, field, value)}
                            onRemove={() => setUnits(prev => prev.filter((_, i) => i !== index))}
                        />
                    ))}
                </div>

                {/* Furnished Details */}
                <div className="border p-4 rounded bg-gray-50">
                    <h3 className="font-semibold mb-3">Furnished Details</h3>
                    <div className="flex items-center gap-4 mb-4">
                        <label className="flex items-center gap-2">
                            <input type="checkbox" name="furnishedDetails.furnished" checked={formData.furnishedDetails.furnished} onChange={handleCheckboxChange} />
                            Is Furnished?
                        </label>
                    </div>
                    {formData.furnishedDetails.furnished && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <input name="furnishedDetails.workstations" placeholder="Workstations" value={formData.furnishedDetails.workstations} onChange={handleChange} className={inputCls} />
                            <input name="furnishedDetails.cabins" placeholder="Cabins" value={formData.furnishedDetails.cabins} onChange={handleChange} className={inputCls} />
                            <label className="flex items-center gap-2">
                                <input type="checkbox" name="furnishedDetails.conferenceRoom" checked={formData.furnishedDetails.conferenceRoom} onChange={handleCheckboxChange} />
                                Conference Room
                            </label>
                            <label className="flex items-center gap-2">
                                <input type="checkbox" name="furnishedDetails.pantry" checked={formData.furnishedDetails.pantry} onChange={handleCheckboxChange} />
                                Pantry
                            </label>
                            <label className="flex items-center gap-2">
                                <input type="checkbox" name="furnishedDetails.airConditioning" checked={formData.furnishedDetails.airConditioning} onChange={handleCheckboxChange} />
                                Air Conditioning
                            </label>
                        </div>
                    )}
                </div>

                {/* Media & Other */}
                <div className="space-y-4">
                    {/* Amenities (multiple) */}
                    <div className="border p-4 rounded bg-gray-50">
                        <label className="block font-medium mb-2">Amenities</label>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {amenityList.map((amenity, index) => (
                                <span key={index} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                                    {amenity}
                                    <button type="button" onClick={() => removeAmenity(amenity)} className="text-blue-400 hover:text-red-500 font-bold">✕</button>
                                </span>
                            ))}
                            {amenityList.length === 0 && <span className="text-sm text-gray-500">No amenities added yet.</span>}
                        </div>
                        <div className="flex gap-2">
                            <input
                                value={amenityInput}
                                onChange={(e) => setAmenityInput(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAmenity(); } }}
                                placeholder="Type an amenity and press Enter or Add"
                                className={inputCls}
                            />
                            <button type="button" onClick={addAmenity} className="px-4 bg-[#172747] text-white rounded hover:opacity-90 whitespace-nowrap">
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Image Upload Section */}
                    <div className="border p-4 rounded bg-gray-50">
                        <label className="block font-medium mb-2">Property Images</label>
                        <div className="flex flex-wrap gap-4 mb-4">
                            {/* Existing Images */}
                            {formData.images && typeof formData.images === 'string' && formData.images.split(',').filter(Boolean).map((img, index) => {
                                const trimmedImg = img.trim();
                                const displayUrl = trimmedImg.startsWith('http') ? trimmedImg : `https://api.propertydronerealty.com${trimmedImg.startsWith('/') ? '' : '/'}${trimmedImg}`;
                                return (
                                    <div key={`existing-${index}`} className="relative w-24 h-24">
                                        <img src={displayUrl} alt="Existing" className="w-full h-full object-cover rounded border" />
                                        <button type="button" onClick={() => removeImage(index, true)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">x</button>
                                    </div>
                                );
                            })}

                            {/* New Previews */}
                            {imagePreviews.map((preview, index) => (
                                <div key={`new-${index}`} className="relative w-24 h-24">
                                    <img src={preview} alt="New" className="w-full h-full object-cover rounded border" />
                                    <button type="button" onClick={() => removeImage(index, false)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">x</button>
                                </div>
                            ))}
                        </div>

                        <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleImageChange}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                    </div>

                    {/* Multiple Video URLs */}
                    <div className="border p-4 rounded bg-gray-50">
                        <label className="block font-medium mb-2">YouTube Video URLs</label>
                        <StringListEditor
                            items={videoUrls}
                            onChange={setVideoUrls}
                            placeholder="https://youtube.com/watch?v=..."
                            addLabel="video URL"
                        />
                    </div>

                    {/* Multiple Map URLs */}
                    <div className="border p-4 rounded bg-gray-50">
                        <label className="block font-medium mb-2">Google Map URLs</label>
                        <StringListEditor
                            items={mapUrls}
                            onChange={setMapUrls}
                            placeholder="https://maps.google.com/..."
                            addLabel="map URL"
                        />
                    </div>

                    {/* Multiple RERA Numbers */}
                    <div className="border p-4 rounded bg-gray-50">
                        <label className="block font-medium mb-2">RERA Numbers</label>
                        <StringListEditor
                            items={reraNumbers}
                            onChange={setReraNumbers}
                            placeholder="e.g. P51800012345"
                            addLabel="RERA number"
                        />
                    </div>

                    <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className={inputCls} rows={3} />
                </div>

                {/* Contacts (multiple) */}
                <div className="border-t pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Contact Persons</h3>
                        <button
                            type="button"
                            onClick={() => setContacts(prev => [...prev, emptyContact()])}
                            className="text-blue-600 text-sm font-medium hover:underline"
                        >
                            + Add Contact
                        </button>
                    </div>
                    {contacts.map((contact, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                            <input
                                placeholder="Contact Name"
                                value={contact.name}
                                onChange={(e) => updateContact(index, "name", e.target.value)}
                                className={inputCls}
                            />
                            <input
                                placeholder="Contact Mobile"
                                value={contact.mobile}
                                onChange={(e) => updateContact(index, "mobile", e.target.value)}
                                className={inputCls}
                            />
                            {contacts.length > 1 ? (
                                <button
                                    type="button"
                                    onClick={() => setContacts(prev => prev.filter((_, i) => i !== index))}
                                    className="text-red-500 text-sm font-medium hover:underline"
                                >
                                    Remove
                                </button>
                            ) : <span />}
                        </div>
                    ))}
                    <input name="postedBy" placeholder="Posted By" value={formData.postedBy} onChange={handleChange} className={inputCls} />
                </div>

                {/* Highlights (multiple) */}
                <div className="border-t pt-4">
                    <label className="block font-medium mb-2">Highlights</label>
                    <StringListEditor
                        items={highlights}
                        onChange={setHighlights}
                        placeholder="e.g. Sea-facing, Power backup, Vaastu compliant"
                        addLabel="highlight"
                    />
                </div>

                <button type="submit" disabled={isSubmitting} className="bg-[#172747] text-white px-6 py-3 rounded hover:bg-opacity-90 w-full font-semibold">
                    {isSubmitting ? "Submitting..." : (editId ? "Update Commercial Property" : "Add Commercial Property")}
                </button>
            </form>
        </div>
    );
}

export default function AddCommercialProperty() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AddCommercialPropertyContent />
        </Suspense>
    );
}
