const router = require('express').Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const auth = require('../middleware/auth');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/', auth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });
  const stream = cloudinary.uploader.upload_stream(
    { folder: 'portfolio', resource_type: 'image' },
    (error, result) => {
      if (error) return res.status(500).json({ error: 'Upload failed' });
      return res.json({ url: result.secure_url });
    }
  );
  stream.end(req.file.buffer);
});

module.exports = router;
