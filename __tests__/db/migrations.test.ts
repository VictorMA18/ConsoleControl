// Runs the real .sql files on SQLite the way the app does: foreign keys on and every pending
// migration inside one transaction.
// The project does not include the Node types, so the built-in modules are loaded this way.
const { readdirSync, readFileSync } = process.getBuiltinModule('node:fs');
const { DatabaseSync } = process.getBuiltinModule('node:sqlite');

// Jest runs from the repository root.
const DIR = 'src/db/migrations';
const FILES = readdirSync(DIR)
  .filter((file: string) => file.endsWith('.sql'))
  .sort();

type Db = InstanceType<typeof DatabaseSync>;

function migrate(db: Db, files: string[]) {
  db.exec('PRAGMA foreign_keys = ON; BEGIN');
  for (const file of files) {
    for (const statement of readFileSync(`${DIR}/${file}`, 'utf8').split(
      '--> statement-breakpoint',
    )) {
      db.exec(statement);
    }
  }
  db.exec('COMMIT');
}

const count = (db: Db, table: string) =>
  db.prepare(`select count(*) as total from ${table}`).get()?.total;

const beforeRestore = FILES.findIndex((file: string) => file.startsWith('0009_'));
const PS5 = '551f976b-9f52-4e32-9db4-a2c938431f4f';
const SWITCH = 'fb64a232-3044-4929-99c9-8a0c7203cdac';
const PS3 = '2c26a7b0-b208-44c7-b905-8de14c44db65';

describe('migrations', () => {
  it('run on an empty database and leave the inventory for the seed to load', () => {
    const db = new DatabaseSync(':memory:');

    migrate(db, FILES);

    expect(count(db, 'consoles')).toBe(0);
    expect(count(db, 'controllers')).toBe(0);
    expect(count(db, 'rates')).toBe(0);
  });

  it('still add the missing PS3 and extra controllers to an installed database', () => {
    const db = new DatabaseSync(':memory:');
    migrate(db, FILES.slice(0, beforeRestore));
    db.exec(
      `insert into consoles (id, name, console_type, created_at, updated_at)
       values ('${PS5}', 'MAQ #3', 'ps5', 0, 0), ('${SWITCH}', 'MAQ #5', 'switch', 0, 0)`,
    );

    migrate(db, FILES.slice(beforeRestore));

    expect(db.prepare(`select name from consoles where id = '${PS3}'`).get()?.name).toBe('MAQ #1');
    // 4 of the PS3 plus controllers 5 and 6 of the PS5 and of the Switch.
    expect(count(db, 'controllers')).toBe(8);
  });

  // HU-013 (L27): S/ 1.00 per extra controller, without overwriting a price the owner edited.
  it('set the extra controller charge to S/ 1.00 only where it still has its initial value', () => {
    const flat = FILES.findIndex((file: string) => file.startsWith('0014_'));
    const db = new DatabaseSync(':memory:');
    migrate(db, FILES.slice(0, flat));
    db.exec(
      `insert into rates (id, console_type, block_minutes, price_cents, extra_controller_cents,
         created_at, updated_at, sync_status)
       values ('a', 'ps5', 60, 1000, 450, 0, 0, 'sincronizado'),
              ('b', 'ps4', 120, 1300, 550, 0, 0, 'sincronizado'),
              ('c', 'switch', 60, 800, 200, 0, 0, 'sincronizado')`,
    );

    migrate(db, FILES.slice(flat));

    const row = (id: string) =>
      db
        .prepare(
          `select extra_controller_cents as cents, sync_status as sync from rates where id = ?`,
        )
        .get(id);
    expect(row('a')).toEqual({ cents: 100, sync: 'pendiente' });
    expect(row('b')).toEqual({ cents: 100, sync: 'pendiente' });
    // Edited on the phone (initial value was 350): kept as it was.
    expect(row('c')).toEqual({ cents: 200, sync: 'sincronizado' });
  });
});
