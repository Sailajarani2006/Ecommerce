const express = require("express");
const router = express.Router();
const {
  uploadFile,
  getFiles,
  getFile,
  renameFile,
  deleteFile,
  createShareLink,
  updateShareSettings,
  revokeShareLink,
} = require("../controllers/fileController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(protect);

router.get("/", getFiles);
router.post("/upload", upload.single("file"), uploadFile);
router.get("/:id", getFile);
router.put("/:id/rename", renameFile);
router.delete("/:id", deleteFile);
router.post("/:id/share", createShareLink);
router.put("/:id/share", updateShareSettings);
router.delete("/:id/share", revokeShareLink);

module.exports = router;
