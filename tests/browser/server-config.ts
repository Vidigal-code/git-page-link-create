import { resolve } from 'node:path';

export const SERVER_HOST = '127.0.0.1';
export const SERVER_PORT = Number(process.env.E2E_PORT ?? '4173');
export const EXPORT_DIRECTORY = resolve(process.env.E2E_OUTPUT_DIR ?? 'out');
export const APP_BASE_PATH = process.env.E2E_BASE_PATH ?? '/git-page-link-create';
export const SERVER_URL = `http://${SERVER_HOST}:${SERVER_PORT}`;
export const APP_URL = `${SERVER_URL}${APP_BASE_PATH}/`;
