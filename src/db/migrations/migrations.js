// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo
// El contenido de cada .sql se copia aquí al empaquetar (babel-plugin-inline-import) y Metro guarda
// ese resultado en caché: después de editar un .sql, reinicia con `pnpm start --clear`.

import journal from './meta/_journal.json';
import m0000 from './0000_tense_lucky_pierre.sql';
import m0001 from './0001_rates_by_block.sql';
import m0002 from './0002_settlement_columns.sql';
import m0003 from './0003_payments.sql';
import m0004 from './0004_shifts.sql';
import m0005 from './0005_console_names.sql';
import m0006 from './0006_session_extensions.sql';
import m0007 from './0007_usage_minutes.sql';
import m0008 from './0008_maintenances.sql';
import m0009 from './0009_restore_ps3.sql';
import m0010 from './0010_extension_blocks.sql';
import m0011 from './0011_games.sql';
import m0012 from './0012_session_events.sql';
import m0013 from './0013_settings.sql';
import m0014 from './0014_flat_extra_controller.sql';
import m0015 from './0015_customers.sql';
import m0016 from './0016_more_consoles_games.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004,
m0005,
m0006,
m0007,
m0008,
m0009,
m0010,
m0011,
m0012,
m0013,
m0014,
m0015,
m0016
    }
  }
  