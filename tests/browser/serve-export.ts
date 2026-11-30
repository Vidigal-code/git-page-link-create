import { createServer, type ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { APP_BASE_PATH, EXPORT_DIRECTORY, SERVER_HOST, SERVER_PORT, SERVER_URL } from './server-config';

const CONTENT_TYPES: Readonly<Record<string, string>> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
};

async function serveExport(url: string, response: ServerResponse): Promise<void> {
    const pathname = decodeURIComponent(new URL(url, SERVER_URL).pathname);
    if (!pathname.startsWith(`${APP_BASE_PATH}/`)) {
        response.writeHead(404).end();
        return;
    }

    let filePath = resolve(EXPORT_DIRECTORY, pathname.slice(APP_BASE_PATH.length + 1));
    const relativePath = relative(EXPORT_DIRECTORY, filePath);
    if (relativePath === '..' || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
        response.writeHead(403).end();
        return;
    }

    if ((await stat(filePath)).isDirectory()) filePath = join(filePath, 'index.html');
    const content = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream' });
    response.end(content);
}

createServer((request, response) => {
    serveExport(request.url ?? '/', response).catch((error: unknown) => {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            response.writeHead(404).end();
            return;
        }
        console.error('Failed to serve the static export', error);
        response.writeHead(500).end();
    });
}).listen(SERVER_PORT, SERVER_HOST);
