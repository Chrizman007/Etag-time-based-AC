const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

const corsOptions = {
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    exposedHeaders: ['Etag', 'Last-Modified'] 
};

app.use(cors(corsOptions));

app.get('/data', (req, res) => {
    try {
        const data = {
            message: "Hola, este es la información en tu Caché :("
        };

        const etag = `"${Buffer.from(JSON.stringify(data)).toString('base64')}"`;
        console.log(`etag ${etag}`);
        
        const lastModifiedDate = new Date('2024-01-01T12:00:00Z').toUTCString();
        const ifModifiedSince = req.headers['if-modified-since'];

        if (ifModifiedSince) {
            const parsedDate = new Date(ifModifiedSince);
            if (isNaN(parsedDate.getTime())) {
                throw new TypeError("El formato de fecha en 'if-modified-since' es inválido.");
            }
        }

        if (req.headers['if-none-match'] === etag || ifModifiedSince === lastModifiedDate) {
            res.status(304).end();
        } else {
            res.setHeader('ETag', etag);
            res.setHeader('Last-Modified', lastModifiedDate);
            res.json(data);
        }

    } catch (error) {
        if (error instanceof TypeError) {
            console.error("Error de tipo de dato:", error.message);
            res.status(400).json({ error: "Petición malformada", detalle: error.message });
        } else if (error instanceof ReferenceError) {
            console.error("Error de referencia de variable:", error.message);
            res.status(500).json({ error: "Error interno del servidor" });
        }
    }
});

app.get('/producto', (req, res) => {
    try {
        const producto = {
            id: 1,
            nombre: "Laptop ASUS TUF Gaming A15",
            precio: 25000,
            descripcion: "Procesador AMD Ryzen 9 5900HX, 16 GB RAM y tarjeta gráfica NVIDIA GeForce RTX 3060."
        };

        const lastModifiedDate = new Date('2024-02-01T10:00:00Z').toUTCString();
        const ifModifiedSince = req.headers['if-modified-since'];

        if (ifModifiedSince) {
            const parsedDate = new Date(ifModifiedSince);
            if (isNaN(parsedDate.getTime())) {
                throw new TypeError("Formato de fecha inválido en 'if-modified-since'");
            }
        }

        if (ifModifiedSince === lastModifiedDate) {
            res.status(304).end();
        } else {
            res.setHeader('Last-Modified', lastModifiedDate);
            res.json(producto);
        }

    } catch (error) {
        if (error instanceof TypeError) {
            console.error("Error de tipo al procesar la fecha del producto:", error.message);
            res.status(400).json({ error: "Encabezado de fecha malformado" });
        }
    }
});

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});
