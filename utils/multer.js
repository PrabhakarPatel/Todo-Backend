const multer = require("multer");
const path = require("path");
const fs = require("fs");
const storage = multer.diskStorage({
  destination: async function (req, file, cb) {
    try {
      const user = await require("../models/user").findById(req.user.userId);

      if (!user) return cb(new Error("User not found"));

      const username = user.name;
      const safeFolder = username.replace(/\s+/g, "-").toLowerCase();

      const uploadPath = path.join(__dirname, "../my-uploads", safeFolder);

      fs.mkdirSync(uploadPath, { recursive: true });

      cb(null, uploadPath);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

module.exports = upload;
