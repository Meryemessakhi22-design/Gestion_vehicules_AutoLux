const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const nom = `vehicule-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, nom);
  }
});

const filtrer = (req, file, cb) => {
  const types = /jpeg|jpg|png|webp/;
  if (types.test(path.extname(file.originalname).toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Image uniquement (jpg, png, webp)'));
  }
};

module.exports = multer({ storage, fileFilter: filtrer, limits: { fileSize: 5 * 1024 * 1024 } });