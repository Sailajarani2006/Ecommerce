const { cloudinary } = require("../config/cloudinary");
const streamifier = require("streamifier");

/**
 * Upload a file buffer to Cloudinary
 * Returns { fileUrl, publicId, resourceType }
 */
const uploadToCloudinary = (file, userId) => {
  return new Promise((resolve, reject) => {
    // Determine resource type
    let resourceType = "raw"; // default for docs, zips, etc.
    if (file.mimetype.startsWith("image/")) resourceType = "image";
    else if (file.mimetype.startsWith("video/") || file.mimetype.startsWith("audio/")) resourceType = "video";

    const folder = `cloudshare/${userId}`;
    const originalName = file.originalname.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "_");

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        public_id: `${originalName}_${Date.now()}`,
        // Allow delivery of any file type as attachment
        type: "upload",
        // Don't transform — store as-is
        overwrite: false,
        // For raw files, set flags to allow download
        ...(resourceType === "raw" && { flags: "attachment" }),
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          fileUrl: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
        });
      }
    );

    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });
};

/**
 * Delete a file from Cloudinary by public_id
 */
const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

/**
 * Generate a signed download URL (valid for 1 hour)
 */
const getSignedUrl = (publicId, resourceType = "image") => {
  return cloudinary.utils.private_download_url(publicId, "", {
    resource_type: resourceType,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    attachment: true,
  });
};

module.exports = { uploadToCloudinary, deleteFromCloudinary, getSignedUrl };