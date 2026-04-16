const { Router } = require('express');
const multer = require('multer');
const peliculasController = require('../controllers/peliculas');

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

// Welcome endpoint
router.get('/', (req, res) => res.send("Welcome to Películas API"));

// Películas CRUD endpoints
router.post('/peliculas', upload.single('image'), peliculasController.create);
router.get('/peliculas', peliculasController.getAll);
router.get('/peliculas/:id', peliculasController.getById);
router.put('/peliculas/:id', upload.single('image'), peliculasController.update);
router.delete('/peliculas/:id', peliculasController.delete);

module.exports = router;