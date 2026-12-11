import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { openStore } from './store.js';
import { seed } from './accounts.js';
import { createApp } from './app.js';
import { reportStorage } from './reports.js';
const dir = path.resolve('data'),
  prod = process.env.NODE_ENV === 'production';
const demo = !prod && !process.env.MONGODB_URI;
if (prod && (!process.env.MONGODB_URI || !process.env.CLOUDINARY_URL))
  throw Error('Production requires MONGODB_URI and CLOUDINARY_URL.');
let secret = process.env.JWT_SECRET;
if (!secret && demo) {
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'local-secret');
  try {
    writeFileSync(file, randomBytes(48).toString('hex'), {
      flag: 'wx',
      mode: 0o600,
    });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
  secret = readFileSync(file, 'utf8');
}
if (!secret || secret.length < 32)
  throw Error('Set a stable JWT_SECRET of at least 32 characters.');
const store = await openStore(process.env.MONGODB_URI, dir);
await seed(store, demo);
const app = createApp({
  store,
  secret,
  demo,
  files: reportStorage(dir, secret, process.env.CLOUDINARY_URL),
  origin: process.env.CLIENT_ORIGIN,
});
if (existsSync('dist/index.html')) app.use(express.static('dist'));
const port = Number(process.env.PORT || 5000);
app.listen(port, prod ? '0.0.0.0' : '127.0.0.1', () =>
  console.log(
    'MediCare API on port ' +
      port +
      ' | ' +
      (demo ? 'Local fictional demo' : 'MongoDB workspace'),
  ),
);
