const { asyncHandler } = require('../middleware/errorHandler');
const { persistUploadedFile } = require('../middleware/upload');

const uploadFiles = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (files.length === 0) {
    return res.status(400).json({ success: false, message: 'No files provided' });
  }

  const folder = req.body.folder || 'villcraft/uploads';
  const urls = await Promise.all(files.map((file) => persistUploadedFile(file, folder)));
  res.status(201).json({ success: true, urls });
});

module.exports = { uploadFiles };
