import {
  randomUUID,
  randomBytes,
  createCipheriv,
  createDecipheriv,
  scryptSync,
} from 'node:crypto';
import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { fail } from './store.js';
export function reportStorage(dir, secret, cloud) {
  const key = scryptSync(secret, 'medicare-report-storage-v1', 32);
  const folder = path.join(dir, 'reports');
  return {
    async save(content) {
      const bytes = Buffer.from(content, 'base64');
      if (
        bytes.length > 2 * 1024 * 1024 ||
        !bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))
      )
        throw fail(400, 'Choose a PDF under 2 MB.');
      const iv = randomBytes(12),
        cipher = createCipheriv('aes-256-gcm', key, iv);
      const ciphertext = Buffer.concat([cipher.update(bytes), cipher.final()]);
      const body = Buffer.concat([iv, cipher.getAuthTag(), ciphertext]);
      const id = randomUUID();
      if (cloud) {
        const result = await new Promise((resolve, reject) =>
          cloudinary.uploader
            .upload_stream(
              { resource_type: 'raw', public_id: 'medicare/' + id },
              (err, data) => (err ? reject(err) : resolve(data)),
            )
            .end(body),
        );
        return { cloudId: result.public_id, url: result.secure_url };
      }
      await mkdir(folder, { recursive: true });
      await writeFile(path.join(folder, id), body);
      return { id };
    },
    async remove(ref) {
      if (ref.cloudId)
        await cloudinary.uploader.destroy(ref.cloudId, {
          resource_type: 'raw',
        });
      else await unlink(path.join(folder, ref.id));
    },
    async read(ref) {
      let body;
      if (ref.url) {
        const response = await fetch(ref.url);
        if (!response.ok) throw fail(502, 'Report storage is unavailable.');
        body = Buffer.from(await response.arrayBuffer());
      } else body = await readFile(path.join(folder, ref.id));
      const decipher = createDecipheriv(
        'aes-256-gcm',
        key,
        body.subarray(0, 12),
      );
      decipher.setAuthTag(body.subarray(12, 28));
      return Buffer.concat([
        decipher.update(body.subarray(28)),
        decipher.final(),
      ]);
    },
  };
}
