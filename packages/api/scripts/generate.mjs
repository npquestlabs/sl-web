// Writes schema.d.ts from the backend's API docs, so the apps are type-checked
// against what the API really accepts and returns.
//
//   npm run gen:api                       from a backend running locally
//   npm run gen:api -- path/to/spec.json  from a file or another URL
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';

const source = process.argv[2] ?? 'http://localhost:5000/api/v1/docs.json';
const url = existsSync(source) ? pathToFileURL(source) : new URL(source);

const ast = await openapiTS(url);
const banner =
  '// Generated from the backend API docs by `npm run gen:api`. Do not edit.\n\n';
await writeFile(
  new URL('../schema.d.ts', import.meta.url),
  banner + astToString(ast),
);
console.log(`schema.d.ts written from ${source}`);
