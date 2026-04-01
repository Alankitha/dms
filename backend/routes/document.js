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