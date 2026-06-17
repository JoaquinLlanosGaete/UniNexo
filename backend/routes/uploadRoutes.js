const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { auth } = require('../middleware/auth'); // Opcional, pero recomendado para que solo usuarios logueados suban fotos

router.post('/', auth, upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No se subió ningún archivo' });
    }

    // Retornamos la ruta donde quedó expuesta la imagen
    const imageUrl = `/api/uploads/${req.file.filename}`;
    res.json({ url: imageUrl });
});

module.exports = router;