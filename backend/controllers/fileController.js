const File = require("../models/File");
const User = require("../models/User");
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinaryStorage");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

// @desc    Upload file
// @route   POST /api/files/upload
// @access  Private
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file provided" });
    }

    const user = await User.findById(req.user._id);
    const newUsage = user.storageUsed + req.file.size;
    if (newUsage > user.storageLimit) {
      return res.status(400).json({
        success: false,
        message: "Storage limit exceeded. Please delete some files.",
      });
    }

    const { fileUrl, publicId, resourceType } = await uploadToCloudinary(
      req.file,
      req.user._id.toString()
    );

    const file = await File.create({
      originalName: req.file.originalname,
      displayName: req.file.originalname.replace(/\.[^/.]+$/, ""),
      fileUrl,
      publicId,
      resourceType,
      mimeType: req.file.mimetype,
      size: req.file.size,
      owner: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { storageUsed: req.file.size },
    });

    res.status(201).json({ success: true, message: "File uploaded successfully", file });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all user files
// @route   GET /api/files
// @access  Private
const getFiles = async (req, res, next) => {
  try {
    const { search, sort = "-createdAt", page = 1, limit = 20 } = req.query;
    const query = { owner: req.user._id };

    if (search) {
      query.$or = [
        { displayName: { $regex: search, $options: "i" } },
        { originalName: { $regex: search, $options: "i" } },
      ];
    }

    const files = await File.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await File.countDocuments(query);

    res.json({
      success: true,
      files,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single file
// @route   GET /api/files/:id
// @access  Private
const getFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: "File not found" });
    res.json({ success: true, file });
  } catch (error) {
    next(error);
  }
};

// @desc    Rename file
// @route   PUT /api/files/:id/rename
// @access  Private
const renameFile = async (req, res, next) => {
  try {
    const { displayName } = req.body;
    if (!displayName || displayName.trim() === "") {
      return res.status(400).json({ success: false, message: "Display name is required" });
    }

    const file = await File.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { displayName: displayName.trim() },
      { new: true }
    );

    if (!file) return res.status(404).json({ success: false, message: "File not found" });
    res.json({ success: true, message: "File renamed successfully", file });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete file
// @route   DELETE /api/files/:id
// @access  Private
const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: "File not found" });

    // Delete from Cloudinary
    await deleteFromCloudinary(file.publicId, file.resourceType);

    await File.deleteOne({ _id: file._id });
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { storageUsed: -file.size },
    });

    res.json({ success: true, message: "File deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Create share link
// @route   POST /api/files/:id/share
// @access  Private
const createShareLink = async (req, res, next) => {
  try {
    const { isPublic = true, password, expiresAt } = req.body;

    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: "File not found" });

    const shareToken = uuidv4();
    let hashedPassword = null;
    if (password && password.trim() !== "") {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const updated = await File.findByIdAndUpdate(
      file._id,
      {
        isPublic,
        shareToken,
        sharePassword: hashedPassword,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
      { new: true }
    );

    const shareUrl = `${process.env.CLIENT_URL}/share/${shareToken}`;

    res.json({ success: true, message: "Share link created", shareUrl, shareToken, file: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update share settings
// @route   PUT /api/files/:id/share
// @access  Private
const updateShareSettings = async (req, res, next) => {
  try {
    const { isPublic, password, expiresAt, removePassword } = req.body;

    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: "File not found" });

    const updates = {};
    if (typeof isPublic === "boolean") updates.isPublic = isPublic;
    if (expiresAt !== undefined) updates.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (removePassword) updates.sharePassword = null;
    if (password && password.trim() !== "") {
      updates.sharePassword = await bcrypt.hash(password, 10);
    }

    const updated = await File.findByIdAndUpdate(file._id, updates, { new: true });
    res.json({ success: true, message: "Share settings updated", file: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Revoke share link
// @route   DELETE /api/files/:id/share
// @access  Private
const revokeShareLink = async (req, res, next) => {
  try {
    const file = await File.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { shareToken: null, isPublic: false, sharePassword: null, expiresAt: null },
      { new: true }
    );
    if (!file) return res.status(404).json({ success: false, message: "File not found" });
    res.json({ success: true, message: "Share link revoked" });
  } catch (error) {
    next(error);
  }
};

// @desc    Access shared file (public)
// @route   GET /api/share/:token
// @access  Public
const getSharedFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ shareToken: req.params.token }).populate("owner", "name");

    if (!file) return res.status(404).json({ success: false, message: "File not found or link is invalid" });
    if (!file.isPublic) return res.status(403).json({ success: false, message: "This file is private" });
    if (file.isExpired()) return res.status(410).json({ success: false, message: "This share link has expired" });

    await File.findByIdAndUpdate(file._id, { $inc: { viewCount: 1 } });

    res.json({
      success: true,
      file: {
        id: file._id,
        displayName: file.displayName,
        originalName: file.originalName,
        mimeType: file.mimeType,
        size: file.size,
        fileUrl: file.fileUrl,
        expiresAt: file.expiresAt,
        downloadCount: file.downloadCount,
        viewCount: file.viewCount,
        owner: file.owner,
        hasPassword: !!file.sharePassword,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify share password
// @route   POST /api/share/:token/verify
// @access  Public
const verifySharePassword = async (req, res, next) => {
  try {
    const { password } = req.body;
    const file = await File.findOne({ shareToken: req.params.token }).select("+sharePassword");

    if (!file || !file.isPublic) return res.status(404).json({ success: false, message: "File not found" });
    if (file.isExpired()) return res.status(410).json({ success: false, message: "This share link has expired" });
    if (!file.sharePassword) return res.json({ success: true, fileUrl: file.fileUrl });

    const isMatch = await bcrypt.compare(password, file.sharePassword);
    if (!isMatch) return res.status(401).json({ success: false, message: "Incorrect password" });

    await File.findByIdAndUpdate(file._id, { $inc: { downloadCount: 1 } });
    res.json({ success: true, fileUrl: file.fileUrl });
  } catch (error) {
    next(error);
  }
};

// @desc    Record download
// @route   POST /api/share/:token/download
// @access  Public
const recordDownload = async (req, res, next) => {
  try {
    await File.findOneAndUpdate(
      { shareToken: req.params.token },
      { $inc: { downloadCount: 1 } }
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadFile, getFiles, getFile, renameFile, deleteFile,
  createShareLink, updateShareSettings, revokeShareLink,
  getSharedFile, verifySharePassword, recordDownload,
};