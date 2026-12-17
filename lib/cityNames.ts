// Lo usan el buscador y scripts/buildCities.mjs: si cambia algo aquí hay que volver a generar los datos

// Letras que normalize("NFD") no separa en letra y tilde
const SPECIAL_LETTERS: Record<string, string> = {
  ß: "ss", æ: "ae", œ: "oe", ø: "o", ł: "l", đ: "d", ð: "d", þ: "th", ı: "i", ə: "e",
};

// "A Coruña" -> "a coruna"
export function normalizeName(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ßæœøłđðþıə]/g, (letter) => SPECIAL_LETTERS[letter])
    .normalize("NFD")
    .replace(/[̀-ͯ'’ʻ`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// El índice de búsqueda está repartido en un archivo por cada pareja de letras iniciales
export function getIndexKey(normalizedName: string): string {
  return normalizedName.replaceAll(" ", "").slice(0, 2);
}
