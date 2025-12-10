import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { cloudinary };

// Upload image from base64 or URL
export async function uploadImage(
    imageData: string,
    options?: {
        folder?: string;
        publicId?: string;
    }
): Promise<{ url: string; publicId: string }> {
    const result = await cloudinary.uploader.upload(imageData, {
        folder: options?.folder || "ecom1/products",
        public_id: options?.publicId,
        transformation: [
            { width: 1200, height: 1600, crop: "limit" },
            { quality: "auto:good" },
            { fetch_format: "auto" },
        ],
    });

    return {
        url: result.secure_url,
        publicId: result.public_id,
    };
}

// Delete image by public ID
export async function deleteImage(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
}

// Generate upload signature for client-side uploads
export function generateUploadSignature(): {
    timestamp: number;
    signature: string;
    apiKey: string;
    cloudName: string;
} {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const signature = cloudinary.utils.api_sign_request(
        {
            timestamp,
            folder: "ecom1/products",
        },
        process.env.CLOUDINARY_API_SECRET!
    );

    return {
        timestamp,
        signature,
        apiKey: process.env.CLOUDINARY_API_KEY!,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    };
}
