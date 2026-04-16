const db = require('../database/models');
const { Peliculas } = db;
const cloudinary = require('cloudinary').v2;

const cloudinaryCloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const cloudinaryApiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
const cloudinaryApiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
  console.error('Cloudinary credentials are missing or empty. env values:', {
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY && '[redacted]',
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET && '[redacted]'
  });
}

cloudinary.config({
  cloud_name: cloudinaryCloudName,
  api_key: cloudinaryApiKey,
  api_secret: cloudinaryApiSecret,
});

const uploadToCloudinary = async (file) => {
  if (!file) return null;

  const payload = file.buffer
    ? `data:${file.mimetype};base64,${file.buffer.toString('base64')}`
    : file.path;

  try {
    const uploadResult = await cloudinary.uploader.upload(payload, {
      folder: 'peliculas',
      resource_type: 'image'
    });
    return uploadResult.secure_url;
  } catch (uploadError) {
    console.error('Cloudinary upload error:', {
      message: uploadError.message,
      code: uploadError.http_code || uploadError.code,
      body: uploadError.body || uploadError
    });
    throw uploadError;
  }
};

// Create a new película
exports.create = async (req, res) => {
  try {
    console.log('create invoked', { body: req.body, file: req.file && { originalname: req.file.originalname, mimetype: req.file.mimetype, size: req.file.size } });
    const { title, director, year, comments } = req.body;

    if (!title || !director || !year) {
      return res.status(400).json({
        error: 'title, director, and year are required fields'
      });
    }

    let imageUrl = null;

    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file);
    } else if (req.body.imageUrl) {
      imageUrl = req.body.imageUrl;
    }

    const pelicula = await Peliculas.create({
      title,
      director,
      year,
      comments: comments || null,
      imageUrl
    });

    res.status(201).json({
      message: 'Película created successfully',
      data: pelicula
    });
  } catch (error) {
    console.error('Create película error:', error);
    const status = error.http_code || error.status || 502;
    res.status(status).json({
      error: error.message || 'Image upload failed'
    });
  }
};

// Get all películas
exports.getAll = async (req, res) => {
  try {
    const peliculas = await Peliculas.findAll();

    res.status(200).json({
      message: 'Películas retrieved successfully',
      data: peliculas
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};

// Get a single película by ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;

    const pelicula = await Peliculas.findByPk(id);

    if (!pelicula) {
      return res.status(404).json({
        error: 'Película not found'
      });
    }

    res.status(200).json({
      message: 'Película retrieved successfully',
      data: pelicula
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};

// Update a película by ID
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, director, year, comments } = req.body;

    const pelicula = await Peliculas.findByPk(id);

    if (!pelicula) {
      return res.status(404).json({
        error: 'Película not found'
      });
    }

    let imageUrl = pelicula.imageUrl;

    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file);
    } else if (req.body.imageUrl) {
      imageUrl = req.body.imageUrl;
    }

    await pelicula.update({
      title: title || pelicula.title,
      director: director || pelicula.director,
      year: year || pelicula.year,
      comments: comments !== undefined ? comments : pelicula.comments,
      imageUrl
    });

    res.status(200).json({
      message: 'Película updated successfully',
      data: pelicula
    });
  } catch (error) {
    console.error('Update película error:', error);
    const status = error.http_code || error.status || 502;
    res.status(status).json({
      error: error.message || 'Image upload failed'
    });
  }
};

// Delete a película by ID
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const pelicula = await Peliculas.findByPk(id);

    if (!pelicula) {
      return res.status(404).json({
        error: 'Película not found'
      });
    }

    await pelicula.destroy();

    res.status(200).json({
      message: 'Película deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};
