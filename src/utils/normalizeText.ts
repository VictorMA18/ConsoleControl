// Texto en la forma en que se compara: minúsculas, sin tildes, sin espacios al inicio ni al final
// y con un solo espacio entre palabras.
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
