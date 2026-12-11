// Each update replaces one versioned record. A competing writer receives a conflict.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
export const fail = (status, message) =>
  Object.assign(new Error(message), { status });
export async function openStore(uri, dir) {
  if (uri) {
    const { MongoClient } = await import('mongodb');
    const client = new MongoClient(uri);
    await client.connect();
    const rows = client.db().collection('portal');
    return {
      all: (type) => rows.find({ type }).toArray(),
      get: (id) => rows.findOne({ _id: id }),
      async create(row) {
        try {
          await rows.insertOne({ ...row, version: 1 });
        } catch (e) {
          if (e.code === 11000) throw fail(409, 'This record already exists.');
          throw e;
        }
      },
      async replace(row) {
        const result = await rows.replaceOne(
          { _id: row._id, version: row.version },
          { ...row, version: row.version + 1 },
        );
        if (!result.modifiedCount)
          throw fail(
            409,
            'Another user changed this record. Refresh and retry.',
          );
      },
      close: () => client.close(),
    };
  }
  mkdirSync(dir, { recursive: true });
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(path.join(dir, 'portal.db'));
  db.exec(
    'PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, type TEXT, version INTEGER, body TEXT)',
  );
  const decode = (row) =>
    row && { ...JSON.parse(row.body), version: row.version };
  return {
    all: (type) =>
      db.prepare('SELECT * FROM records WHERE type=?').all(type).map(decode),
    get: (id) => decode(db.prepare('SELECT * FROM records WHERE id=?').get(id)),
    create(row) {
      const result = db
        .prepare('INSERT OR IGNORE INTO records VALUES (?,?,1,?)')
        .run(row._id, row.type, JSON.stringify(row));
      if (!result.changes) throw fail(409, 'This record already exists.');
    },
    replace(row) {
      const result = db
        .prepare(
          'UPDATE records SET body=?,version=version+1 WHERE id=? AND version=?',
        )
        .run(JSON.stringify(row), row._id, row.version);
      if (!result.changes)
        throw fail(409, 'Another user changed this record. Refresh and retry.');
    },
    close: () => db.close(),
  };
}
