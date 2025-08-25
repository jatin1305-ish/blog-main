const router = require('express').Router();
const multer = require('multer');

// Save in /uploads, keep original name
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Make sure this folder exists!
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

router.post('/', upload.single('image'), (req, res) => {
  // Send back public path to image
  res.json({ url: '/uploads/' + req.file.filename });
});

module.exports = router;
