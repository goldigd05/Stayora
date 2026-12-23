const crypto = require("crypto");

module.exports = async (file) => {
    const config = {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
    };
    const missingConfig = [
        !config.cloudName && "CLOUDINARY_CLOUD_NAME",
        !config.apiKey && "CLOUDINARY_API_KEY",
        !config.apiSecret && "CLOUDINARY_API_SECRET",
    ].filter(Boolean);

    if (missingConfig.length) {
        throw new Error(`Missing Cloudinary configuration: ${missingConfig.join(", ")}`);
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signaturePayload = `timestamp=${timestamp}${config.apiSecret}`;
    const signature = crypto.createHash("sha1").update(signaturePayload).digest("hex");
    const formData = new FormData();
    formData.set("file", new Blob([file.buffer], { type: file.mimetype }), "upload");
    formData.set("api_key", config.apiKey);
    formData.set("timestamp", String(timestamp));
    formData.set("signature", signature);

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
        { method: "POST", body: formData }
    );
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error?.message || "Cloudinary image upload failed");
    }
    if (!result.secure_url) {
        throw new Error("Cloudinary did not return a secure image URL");
    }

    return result.secure_url;
};
