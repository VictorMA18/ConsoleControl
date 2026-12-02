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

  // Fase 4 (S4): a phone installed with the first migration (Sprint 1) must keep its data after
  // every later migration runs in order.
  it('keep the data of a database created with the first migration only', () => {
    const db = new DatabaseSync(':memory:');
    migrate(db, FILES.slice(0, 1));
    db.exec(
      `insert into consoles (id, name, console_type, created_at, updated_at)
       values ('${PS5}', 'MAQ #3', 'ps5', 1, 1);
       insert into controllers (id, console_id, label, created_at, updated_at)
       values ('c1', '${PS5}', 'Mando 1', 1, 1), ('c2', '${PS5}', 'Mando 2', 1, 1);
       insert into rates (id, console_type, mode, price_cents, extra_controller_cents,
         created_at, updated_at)
       values ('r1', 'ps5', 'fijo', 1000, 350, 1, 1);
       insert into sessions (id, console_id, rate_id, controller_count, mode, duration_ms,
         started_at, ended_at, status, total_cents, created_at, updated_at)
       values ('s1', '${PS5}', 'r1', 2, 'fijo', 3600000, 1000, 2000, 'finalizada', 1350, 1, 1)`,
    );

    migrate(db, FILES.slice(1));

    expect(db.prepare(`select name, console_type from consoles where id = '${PS5}'`).get()).toEqual(
      {
        name: 'MAQ #3',
        console_type: 'ps5',
      },
    );
    expect(db.prepare(`select id from controllers where console_id = '${PS5}'`).all()).toHaveLength(
      2 + 2, // the two inserted here and the two the restore migration adds to the PS5.
    );
    expect(
      db.prepare(`select console_id, controller_count, total_cents, status from sessions`).all(),
    ).toEqual([{ console_id: PS5, controller_count: 2, total_cents: 1350, status: 'finalizada' }]);
  });

  it('still add the missing PS3 and extra controllers to an installed database', () => {
    const db = new DatabaseSync(':memory:');
    migrate(db, FILES.slice(0, beforeRestore));
    db.exec(
      `insert into consoles (id, name, console_type, created_at, updated_at)
       values ('${PS5}', 'MAQ #3', 'ps5', 0, 0), ('${SWITCH}', 'MAQ #5', 'switch', 0, 0)`,
    );

    // Up to 0015: 0016 (more consoles) has its own tests below.
    migrate(
      db,
      FILES.slice(
        beforeRestore,
        FILES.findIndex((file: string) => file.startsWith('0016_')),
      ),
    );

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

  // Fase 4 (S12): two more consoles per type reach installed phones without touching their data.
  describe('0016 (more consoles and example games)', () => {
    const added = FILES.findIndex((file: string) => file.startsWith('0016_'));

    it('add 10 consoles with their controllers to an installed database and keep its data', () => {
      const db = new DatabaseSync(':memory:');
      migrate(db, FILES.slice(0, added));
      db.exec(
        `insert into consoles (id, name, console_type, created_at, updated_at)
         values ('${PS5}', 'MAQ #3', 'ps5', 0, 0);
         insert into games (id, name, search_name, created_at, updated_at)
         values ('g1', 'Mi juego', 'mi juego', 0, 0)`,
      );

      migrate(db, FILES.slice(added));

      expect(count(db, 'consoles')).toBe(1 + 10);
      // 2 consoles of each type: 4 + 4 + 6 + 4 + 6 controllers, twice.
      expect(
        db.prepare(`select count(*) as total from controllers where label = 'Mando 1'`).get()
          ?.total,
      ).toBe(10);
      expect(count(db, 'controllers')).toBe(2 * (4 + 4 + 6 + 4 + 6));
      expect(db.prepare(`select name from games where id = 'g1'`).get()?.name).toBe('Mi juego');
    });

    it('can run twice and add nothing the second time', () => {
      const db = new DatabaseSync(':memory:');
      migrate(db, FILES.slice(0, added));
      db.exec(
        `insert into consoles (id, name, console_type, created_at, updated_at)
         values ('${PS5}', 'MAQ #3', 'ps5', 0, 0)`,
      );
      migrate(db, FILES.slice(added));
      const before = count(db, 'controllers');

      db.exec('BEGIN');
      for (const statement of readFileSync(`${DIR}/${FILES[added]}`, 'utf8').split(
        '--> statement-breakpoint',
      )) {
        db.exec(statement);
      }
      db.exec('COMMIT');

      expect(count(db, 'controllers')).toBe(before);
      expect(count(db, 'consoles')).toBe(1 + 10);
    });
  });
});
