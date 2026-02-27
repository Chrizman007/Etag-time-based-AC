const urlBase = "localhost:3000";

const btnFetchProduct = document.getElementById('fetchData');

if (btnFetchProduct) {
    btnFetchProduct.addEventListener('click', () => {
        const lastModified = localStorage.getItem('lastModifiedProduct');
        
        const headers = {};
        if (lastModified) {
            headers['If-Modified-Since'] = lastModified;
        }

        fetch(`http://${urlBase}/producto`, {
            method: 'GET',
            headers: headers
        })
        .then(response => {
            if (response.status === 304) {
                console.log('El producto está en caché (304 Not Modified).');
                return Promise.resolve(null);
            } else {
                return response.json().then(data => {
                    const newLastModified = response.headers.get('Last-Modified');
                    if (newLastModified) {
                        localStorage.setItem('lastModifiedProduct', newLastModified);
                        console.log('Nueva fecha guardada:', newLastModified);
                    }
                    return data;
                });
            }
        })
        .then(data => {
            if (data) {
                const productContainer = document.getElementById('dataContainer');
                if (productContainer) {
                    productContainer.innerHTML = `
                        <h3>${data.nombre}</h3>
                        <p>Precio: $${data.precio}</p>
                        <p>Descripción: ${data.descripcion}</p>
                    `;
                }
            }
        })
        .catch(error => {
            if (error instanceof TypeError) {
                console.error('Error de red o CORS al intentar obtener el producto:', error.message);
            } else if (error instanceof SyntaxError) {
                console.error('El servidor no devolvió un JSON válido para el producto:', error.message);
            }
        });
    });
}