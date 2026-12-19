import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const files = {
    "/": ["index.html", "text/html"],
    "/index.html": ["index.html", "text/html"],
    "/style.css": ["style.css", "text/css"],
    "/js/app.js": ["js/app.js", "text/javascript"],
    "/js/book.js": ["js/book.js", "text/javascript"],
    "/js/storage.js": ["js/storage.js", "text/javascript"],
    "/sample-books.json": ["sample-books.json", "application/json"],
};

const server = createServer(async (request, response) => {
    const path = new URL(request.url, "http://localhost").pathname;
    const file = Object.hasOwn(files, path) ? files[path] : null;

    if (!file) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    try {
        const [name, type] = file;
        const content = await readFile(new URL("./public/" + name, import.meta.url));
        response.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
        response.end(content);
    } catch {
        response.writeHead(500);
        response.end("Server error");
    }
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, "localhost", () => {
    console.log("Library: http://localhost:" + port);
});
