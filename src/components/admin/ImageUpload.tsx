"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X, Loader2, ImagePlus, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ImageUploadProps {
    images: string[];
    onImagesChange: (images: string[]) => void;
    maxImages?: number;
    disabled?: boolean;
}

export function ImageUpload({
    images,
    onImagesChange,
    maxImages = 6,
    disabled = false,
}: ImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUpload = useCallback(
        async (files: FileList | File[]) => {
            const fileArray = Array.from(files);

            // Validate file count
            if (images.length + fileArray.length > maxImages) {
                setError(`Maximum ${maxImages} images allowed`);
                return;
            }

            // Validate file types and sizes
            for (const file of fileArray) {
                if (!file.type.startsWith("image/")) {
                    setError("Only image files are allowed");
                    return;
                }
                if (file.size > 10 * 1024 * 1024) {
                    setError("Each image must be less than 10MB");
                    return;
                }
            }

            setError(null);
            setIsUploading(true);
            setUploadProgress(0);

            const uploadedUrls: string[] = [];
            const progressStep = 100 / fileArray.length;

            for (let i = 0; i < fileArray.length; i++) {
                const file = fileArray[i];

                try {
                    const formData = new FormData();
                    formData.append("file", file);

                    const response = await fetch("/api/upload", {
                        method: "POST",
                        body: formData,
                    });

                    if (!response.ok) {
                        const data = await response.json();
                        throw new Error(data.error || "Upload failed");
                    }

                    const data = await response.json();
                    uploadedUrls.push(data.url);
                    setUploadProgress((prev) => prev + progressStep);
                } catch (err) {
                    console.error("Upload error:", err);
                    setError(err instanceof Error ? err.message : "Upload failed");
                    break;
                }
            }

            if (uploadedUrls.length > 0) {
                onImagesChange([...images, ...uploadedUrls]);
            }

            setIsUploading(false);
            setUploadProgress(0);
        },
        [images, maxImages, onImagesChange]
    );

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleUpload(files);
        }
        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleUpload(e.dataTransfer.files);
        }
    };

    const handleRemoveImage = (index: number) => {
        const newImages = images.filter((_, i) => i !== index);
        onImagesChange(newImages);
    };

    const handleReorderImage = (fromIndex: number, toIndex: number) => {
        const newImages = [...images];
        const [removed] = newImages.splice(fromIndex, 1);
        newImages.splice(toIndex, 0, removed);
        onImagesChange(newImages);
    };

    return (
        <div className="space-y-4">
            {/* Error Message */}
            {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                    <button
                        onClick={() => setError(null)}
                        className="ml-auto text-red-400 hover:text-red-600"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Upload Area */}
            {images.length < maxImages && (
                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={cn(
                        "relative border-2 border-dashed rounded-xl p-8 text-center transition-all",
                        dragActive
                            ? "border-black bg-gray-50"
                            : "border-gray-300 hover:border-gray-400",
                        disabled && "opacity-50 cursor-not-allowed"
                    )}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileSelect}
                        disabled={disabled || isUploading}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />

                    {isUploading ? (
                        <div className="space-y-3">
                            <Loader2 className="w-10 h-10 mx-auto text-gray-400 animate-spin" />
                            <p className="text-sm text-gray-500">Uploading...</p>
                            <div className="w-48 h-2 mx-auto bg-gray-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-black transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                                <ImagePlus className="w-8 h-8 text-gray-400" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-700">
                                    Drop images here or click to upload
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                    PNG, JPG, WEBP up to 10MB each
                                </p>
                            </div>
                            <Button type="button" variant="outline" size="sm">
                                <Upload className="w-4 h-4 mr-2" />
                                Select Files
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* Image Limit */}
            <p className="text-xs text-gray-500 text-center">
                {images.length} of {maxImages} images uploaded
            </p>

            {/* Image Preview Grid */}
            {images.length > 0 && (
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {images.map((url, index) => (
                        <div
                            key={`${url}-${index}`}
                            className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden group"
                        >
                            <img
                                src={url}
                                alt={`Product image ${index + 1}`}
                                className="w-full h-full object-cover"
                            />

                            {/* Overlay */}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                {/* Move buttons */}
                                {index > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => handleReorderImage(index, index - 1)}
                                        className="p-1 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                                        title="Move left"
                                    >
                                        ←
                                    </button>
                                )}
                                {index < images.length - 1 && (
                                    <button
                                        type="button"
                                        onClick={() => handleReorderImage(index, index + 1)}
                                        className="p-1 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                                        title="Move right"
                                    >
                                        →
                                    </button>
                                )}
                                {/* Delete button */}
                                <button
                                    type="button"
                                    onClick={() => handleRemoveImage(index)}
                                    className="p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                                    title="Remove image"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Main badge */}
                            {index === 0 && (
                                <Badge className="absolute top-2 left-2 bg-black text-xs">
                                    Main
                                </Badge>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
