const { Command } = require('commander');

const http = require('http');

const fs = require('fs').promises;

const path = require('path');

const superagent = require('superagent');



const program = new Command();



program

  .requiredOption('-h, --host <type>', 'address of the server')

  .requiredOption('-p, --port <type>', 'port of the server')

  .requiredOption('-c, --cache <type>', 'path to cache directory');



program.parse(process.argv);

const options = program.opts();



async function ensureDir(dir) {

  try {

    await fs.mkdir(dir, { recursive: true });

  } catch (err) {

    console.error('Error creating cache directory', err);

  }

}



const server = http.createServer(async (req, res) => {

  const statusCode = req.url.slice(1); // Отримуємо код з URL (напр. /200 -> 200)

  const cachePath = path.join(options.cache, `${statusCode}.jpg`);



  if (!/^\d+$/.test(statusCode)) {

    res.writeHead(400, { 'Content-Type': 'text/plain' });

    return res.end('Invalid status code');

  }



  switch (req.method) {

    case 'GET':

      try {

        const data = await fs.readFile(cachePath);

        res.writeHead(200, { 'Content-Type': 'image/jpeg' });

        res.end(data);

      } catch (err) {

        // Частина 3: Якщо в кеші немає - йдемо на http.cat

        try {

          const response = await superagent.get(`https://http.cat/${statusCode}`);

          const image = response.body;

          await fs.writeFile(cachePath, image);

          res.writeHead(200, { 'Content-Type': 'image/jpeg' });

          res.end(image);

        } catch (catErr) {

          res.writeHead(404, { 'Content-Type': 'text/plain' });

          res.end('Not Found');

        }

      }

      break;



    case 'PUT':

      let body = [];

      req.on('data', chunk => body.push(chunk));

      req.on('end', async () => {

        try {

          await fs.writeFile(cachePath, Buffer.concat(body));

          res.writeHead(201, { 'Content-Type': 'text/plain' });

          res.end('Created');

        } catch (err) {

          res.writeHead(500, { 'Content-Type': 'text/plain' });

          res.end('Error writing file');

        }

      });

      break;



    case 'DELETE':

      try {

        await fs.unlink(cachePath);

        res.writeHead(200, { 'Content-Type': 'text/plain' });

        res.end('Deleted');

      } catch (err) {

        res.writeHead(404, { 'Content-Type': 'text/plain' });

        res.end('Not Found in cache');

      }

      break;



    default:

      res.writeHead(405, { 'Content-Type': 'text/plain' });

      res.end('Method Not Allowed');

  }

});



ensureDir(options.cache).then(() => {

  server.listen(options.port, options.host, () => {

    console.log(`Server running at http://${options.host}:${options.port}/`);

    console.log(`Cache directory: ${options.cache}`);

  });

});
