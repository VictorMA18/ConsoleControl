/* eslint-env node */
// In-memory SQLite with the part of the expo-sqlite API that Drizzle uses, so the repositories and
// the seed run against a real database in Jest.
const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
const { readdirSync, readFileSync } = process.getBuiltinModule('node:fs');

const MIGRATIONS = 'src/db/migrations';

const raw = new DatabaseSync(':memory:');

function result(rows, info = {}) {
  return { ...info, getAllSync: () => rows, getFirstSync: () => rows[0] };
}

const client = {
  execSync: (sql) => raw.exec(sql),
  prepareSync: (sql) => ({
    executeSync: (params = []) => {
      const statement = raw.prepare(sql);
      if (/^\s*select/i.test(sql) || /returning/i.test(sql)) {
        const rows = statement.all(...params);
        return result(rows, { changes: rows.length });
      }
      const { changes, lastInsertRowid } = statement.run(...params);
      return result([], { changes, lastInsertRowId: lastInsertRowid });
    },
    executeForRawResultSync: (params = []) => {
      const statement = raw.prepare(sql);
      statement.setReturnArrays(true);
      return result(statement.all(...params));
    },
  }),
};

// Applies the real migrations the way the app does: foreign keys on, one transaction.
function migrate() {
  raw.exec('PRAGMA foreign_keys = ON; BEGIN');
  for (const file of readdirSync(MIGRATIONS)
    .filter((name) => name.endsWith('.sql'))
    .sort()) {
    for (const statement of readFileSync(`${MIGRATIONS}/${file}`, 'utf8').split(
      '--> statement-breakpoint',
    )) {
      raw.exec(statement);
    }
  }
  raw.exec('COMMIT');
}

module.exports = { openDatabaseSync: () => client, migrate };
