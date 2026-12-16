const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/modal.js': ['modal.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/reset.css': ['reset.css', 'text/css; charset=utf-8'],
};

http.createServer(async (req, res) => {
  if (req.method !== 'GET') { res.writeHead(405); return res.end(); }
  const route = (req.url || '').split('?')[0];
  if (route === '/api/productos') {
    try {
      const response = await fetch('https://fakestoreapi.com/products', { signal: AbortSignal.timeout(10000), redirect: 'error' });
      if (!response.ok) throw new Error('API unavailable');
      const products = await response.json();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(products));
    } catch {
      res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ error: 'No se pudieron cargar los productos.' }));
    }
  }
  const productMatch = route.match(/^\/api\/productos\/([1-9][0-9]*)$/);
  if (productMatch) {
    try {
      const response = await fetch(`https://fakestoreapi.com/products/${productMatch[1]}`, {
        signal: AbortSignal.timeout(10000),
        redirect: 'error'
      });
      if (!response.ok) throw new Error('Producto no encontrado');

      const product = await response.json();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(product));
      return;
    } catch {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Producto no encontrado.' }));
      return;
    }
  }
  const file = files[route];
  if (!file) { res.writeHead(404); return res.end('No encontrado'); }
  try {
    const contents = await fs.readFile(path.join(__dirname, 'app', file[0]));
    res.writeHead(200, { 'Content-Type': file[1] });
    res.end(contents);
  } catch { res.writeHead(500); res.end('Error al cargar la página'); }
}).listen(3000, '127.0.0.1', () => console.log('Tienda disponible en http://localhost:3000'));
