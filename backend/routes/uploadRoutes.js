const express = require('express');
const { upload } = require('../middleware/upload');
const { uploadFiles } = require('../controllers/uploadController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', optionalAuth, upload.array('files', 8), uploadFiles);

module.exports = router;
