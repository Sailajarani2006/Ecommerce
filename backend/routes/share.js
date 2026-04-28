const express = require("express");
const router = express.Router();
const {
  getSharedFile,
  verifySharePassword,
  recordDownload,
} = require("../controllers/fileController");

router.get("/:token", getSharedFile);
router.post("/:token/verify", verifySharePassword);
router.post("/:token/download", recordDownload);

module.exports = router;
