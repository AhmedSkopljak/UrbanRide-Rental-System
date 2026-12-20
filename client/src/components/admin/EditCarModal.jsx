import React, { useState, useEffect } from 'react';
import TabbedCarForm from "../TabbedCarForm.jsx";
import { toast } from "react-hot-toast";

const MAX_GALLERY_IMAGES = 4;

function EditCarModal({ car, currency, axios, onClose, onUpdated }) {
    const [formDataState, setFormDataState] = useState({
        ...car,
        fuelType: car.fuelType || car.fuel_type || 'Petrol',
        seatingCapacity: Number(car.seatingCapacity ?? car.seating_capacity ?? 5),
        discountPercentage: Number(car.discountPercentage ?? car.DiscountPercentage ?? 0),
        features: Array.isArray(car.features) ? car.features : [],
    });
    const [activeTab, setActiveTab] = useState('general');
    const [newImageFile, setNewImageFile] = useState(null);
    const [newImagePreview, setNewImagePreview] = useState(null);

    // Existing gallery images from DB + newly selected files
    const [existingGallery, setExistingGallery] = useState(
        Array.isArray(car.galleryImages) ? car.galleryImages : []
    );
    const [newGalleryFiles, setNewGalleryFiles] = useState([]);
    const [newGalleryPreviews, setNewGalleryPreviews] = useState([]);

    const [isUpdating, setIsUpdating] = useState(false);

    const totalGalleryCount = existingGallery.length + newGalleryFiles.length;

    // Safe preview URL lifecycle for main image
    useEffect(() => {
        if (!newImageFile) {
            setNewImagePreview(null);
            return;
        }
        const url = URL.createObjectURL(newImageFile);
        setNewImagePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [newImageFile]);

    // Safe preview URL lifecycle for newly added gallery images
    useEffect(() => {
        if (!newGalleryFiles.length) {
            setNewGalleryPreviews([]);
            return;
        }
        const urls = newGalleryFiles.map((file) => URL.createObjectURL(file));
        setNewGalleryPreviews(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [newGalleryFiles]);

    // Close on Escape
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleChange = (field, value) => {
        setFormDataState(prev => ({ ...prev, [field]: value }));
    };

    const handleImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setNewImageFile(file);
    };

    const handleGallerySelect = (fileList) => {
        const files = Array.from(fileList || []);
        if (!files.length) return;

        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        const maxFileSize = 5 * 1024 * 1024;
        const remaining = MAX_GALLERY_IMAGES - totalGalleryCount;

        if (remaining <= 0) {
            toast.error(`You can have at most ${MAX_GALLERY_IMAGES} additional gallery images.`);
            return;
        }

        const validFiles = [];
        for (const file of files) {
            if (!allowedTypes.includes(file.type.toLowerCase())) {
                toast.error(`"${file.name}" must be JPG, PNG, or WEBP.`);
                continue;
            }
            if (file.size > maxFileSize) {
                toast.error(`"${file.name}" exceeds the 5MB limit.`);
                continue;
            }
            validFiles.push(file);
        }

        if (validFiles.length > remaining) {
            toast(`Only the first ${remaining} image(s) were added (max ${MAX_GALLERY_IMAGES}).`, { icon: "ℹ️" });
        }

        if (validFiles.length > 0) {
            setNewGalleryFiles(prev => [...prev, ...validFiles.slice(0, remaining)]);
        }
    };

    const removeExistingGalleryImage = (indexToRemove) => {
        setExistingGallery(prev => prev.filter((_, idx) => idx !== indexToRemove));
    };

    const removeNewGalleryImage = (indexToRemove) => {
        setNewGalleryFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isUpdating) return;

        const discountNum = Number(formDataState.discountPercentage || 0);
        if (discountNum < 0 || discountNum > 90) {
            toast.error("Discount percentage must be between 0 and 90.");
            return;
        }

        if (totalGalleryCount > MAX_GALLERY_IMAGES) {
            toast.error(`You can have at most ${MAX_GALLERY_IMAGES} additional gallery images.`);
            return;
        }

        setIsUpdating(true);
        try {
            const payload = new FormData();
            payload.append('brand', formDataState.brand.trim());
            payload.append('model', formDataState.model.trim());
            payload.append('year', String(Number(formDataState.year)));
            payload.append('pricePerDay', String(Number(formDataState.pricePerDay)));
            payload.append('discountPercentage', String(discountNum));
            payload.append('category', formDataState.category);
            payload.append('transmission', formDataState.transmission);
            payload.append('fuelType', formDataState.fuelType);
            payload.append('seatingCapacity', String(Number(formDataState.seatingCapacity)));
            payload.append('location', formDataState.location);
            payload.append('description', formDataState.description.trim());

            (formDataState.features || []).forEach((feature) => {
                payload.append('features', feature);
            });

            if (newImageFile) {
                payload.append('image', newImageFile);
            }

            existingGallery.forEach((url) => {
                payload.append('existingGalleryImages', url);
            });

            newGalleryFiles.forEach((file) => {
                payload.append('galleryImages', file);
            });

            const { data } = await axios.put(`/api/Admin/update-car/${car.id}`, payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success || data.Message || data.message) {
                toast.success(data.message || data.Message || "Car updated successfully");
                await onUpdated();
                onClose();
            } else {
                toast.error(data.message || "Failed to update car");
            }
        } catch (error) {
            console.error(error);
            const validationErrors = error.response?.data?.errors;
            if (validationErrors) {
                const firstError = Object.values(validationErrors).flat()[0];
                toast.error(firstError || "Validation error");
            } else {
                toast.error(error.response?.data?.message || error.response?.data?.Message || "Error updating car");
            }
        } finally {
            setIsUpdating(false);
        }
    };

    const imageSlot = (
        <div className="space-y-4">
            {/* Main Cover Photo */}
            <div className="flex items-center gap-4 p-4 bg-slate-50/70 border border-slate-200/70 rounded-xl">
                <div className="w-28 h-18 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0">
                    <img
                        src={newImagePreview || car.image || car.imageUrl}
                        alt={`${formDataState.brand} ${formDataState.model}`}
                        className="w-full h-full object-cover"
                    />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800">
                        {newImageFile ? 'New cover image selected' : 'Main Cover Photo'}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                        {newImageFile ? newImageFile.name : 'Keep current photo or upload a new one'}
                    </p>
                    <div className="flex items-center gap-2 mt-2.5">
                        <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-primary/50 hover:text-primary text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                            Change Photo
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageSelect}
                                className="hidden"
                            />
                        </label>
                        {newImageFile && (
                            <button
                                type="button"
                                onClick={() => setNewImageFile(null)}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                                Undo
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Additional Gallery Photos */}
            <div className="p-4 bg-slate-50/40 border border-dashed border-slate-200 rounded-xl">
                <div className="mb-3">
                    <p className="text-xs font-semibold text-slate-800">
                        Additional gallery photos <span className="text-slate-400 font-normal">(optional)</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        Keep, remove, or add angles and interior shots ({totalGalleryCount}/{MAX_GALLERY_IMAGES}).
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Existing images from DB */}
                    {existingGallery.map((url, idx) => (
                        <div
                            key={`existing-${url}-${idx}`}
                            className="relative size-16 sm:size-20 rounded-xl overflow-hidden border border-slate-200 bg-white"
                        >
                            <img
                                src={url}
                                alt={`Gallery ${idx + 1}`}
                                className="w-full h-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => removeExistingGalleryImage(idx)}
                                aria-label="Remove existing image"
                                className="absolute top-1 right-1 size-5 rounded-full bg-slate-900/75 hover:bg-rose-600 text-white text-[11px] flex items-center justify-center cursor-pointer transition-colors"
                            >
                                ×
                            </button>
                        </div>
                    ))}

                    {/* Newly selected images */}
                    {newGalleryPreviews.map((url, idx) => (
                        <div
                            key={`new-${url}-${idx}`}
                            className="relative size-16 sm:size-20 rounded-xl overflow-hidden border border-primary/50 bg-white"
                        >
                            <img
                                src={url}
                                alt={`New gallery ${idx + 1}`}
                                className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-1 left-1 px-1 py-0.5 rounded bg-primary text-white text-[8px] font-bold uppercase leading-none">
                                New
                            </span>
                            <button
                                type="button"
                                onClick={() => removeNewGalleryImage(idx)}
                                aria-label="Remove new image"
                                className="absolute top-1 right-1 size-5 rounded-full bg-slate-900/75 hover:bg-rose-600 text-white text-[11px] flex items-center justify-center cursor-pointer transition-colors"
                            >
                                ×
                            </button>
                        </div>
                    ))}

                    {/* Add button */}
                    {totalGalleryCount < MAX_GALLERY_IMAGES && (
                        <label
                            htmlFor="edit-car-gallery-images"
                            className="size-16 sm:size-20 rounded-xl border border-dashed border-slate-300 hover:border-primary bg-white hover:bg-primary/5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors text-slate-500 hover:text-primary"
                        >
                            <span className="text-lg leading-none">+</span>
                            <span className="text-[10px] font-medium">Add</span>
                            <input
                                type="file"
                                id="edit-car-gallery-images"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                hidden
                                onChange={(e) => {
                                    handleGallerySelect(e.target.files);
                                    e.target.value = '';
                                }}
                            />
                        </label>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 sm:p-6"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden"
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Edit {car.brand} {car.model}
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                            Update basic info, specifications, or equipment
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>

                {/* Body reusing TabbedCarForm */}
                <form id="edit-car-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
                    <TabbedCarForm
                        car={formDataState}
                        onChange={handleChange}
                        errors={{}}
                        currency={currency}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        imageSlot={imageSlot}
                    />
                </form>

                {/* Footer */}
                <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="edit-car-form"
                        disabled={isUpdating}
                        className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-dull text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                        {isUpdating ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default EditCarModal;