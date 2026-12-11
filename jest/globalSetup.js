// `node:sqlite` (usado por las pruebas de base de datos) imprime un ExperimentalWarning al
// cargarse. Se silencia solo ese aviso, en los dos lugares donde Jest puede correr las pruebas:
// - en los workers, que heredan NODE_OPTIONS porque se lanzan después de este archivo;
// - en el proceso principal, cuando Jest corre sin workers (pocas CPU o `-i`).
module.exports = async function globalSetup() {
  const flag = '--disable-warning=ExperimentalWarning';
  const current = process.env.NODE_OPTIONS ?? '';
  if (!current.includes(flag)) process.env.NODE_OPTIONS = `${current} ${flag}`.trim();

  const emitWarning = process.emitWarning.bind(process);
  process.emitWarning = (warning, ...rest) => {
    const text = typeof warning === 'string' ? warning : (warning?.message ?? '');
    const type = typeof rest[0] === 'string' ? rest[0] : (rest[0]?.type ?? warning?.name);
    if (type === 'ExperimentalWarning' && text.includes('SQLite')) return;
    emitWarning(warning, ...rest);
  };
};
