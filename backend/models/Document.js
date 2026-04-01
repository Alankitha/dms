const express = require("express");
const router = express.Router();
const multer = require("multer");
const Document = require("../models/Document");

// 📦 Multer storage config
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// 📤 Upload document
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const tagsArray = req.body.tags
      ? req.body.tags.split(",").map(tag => tag.trim().toLowerCase())
      : [];

    const doc = new Document({
      filename: req.file.filename,
      path: req.file.path,
      tags: tagsArray,
      uploadedBy: "user1"
    });

    await doc.save();
    res.send("File uploaded successfully");
  } catch (err) {
    console.log(err);
    res.status(500).send(err.message);
  }
});

// 🔍 Search documents
router.get("/search", async (req, res) => {
  try {
    const query = req.query.q.toLowerCase();

    const docs = await Document.find({
      $or: [
        { filename: { $regex: query, $options: "i" } },
        { tags: { $in: [query] } }
      ]
    });

    res.json(docs);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 📂 Get user's documents
router.get("/mydocs", async (req, res) => {
  try {
    const docs = await Document.find({ uploadedBy: "user1" });
    res.json(docs);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 🔄 Update document (version control)
router.post("/update/:id", upload.single("file"), async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) return res.status(404).send("Document not found");

    // Save old version
    doc.versions.push({
      filename: doc.filename,
      date: new Date()
    });

    // Replace with new file
    doc.filename = req.file.filename;
    doc.path = req.file.path;

    await doc.save();

    res.send("Document updated with version history");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;