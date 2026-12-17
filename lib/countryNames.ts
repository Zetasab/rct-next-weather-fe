// Nombres que WeatherAPI escribe de otra forma que el navegador
const ENGLISH_ALIASES: Record<string, string> = {
  "Antigua and Barbuda": "AG",
  "Bosnia and Herzegovina": "BA",
  "Brunei Darussalam": "BN",
  Congo: "CG",
  "Cook Island": "CK",
  "Cote d'Ivoire": "CI",
  "Czech Republic": "CZ",
  "Democratic Republic of Congo": "CD",
  "Fiji Islands": "FJ",
  "French Polynesia Islands": "PF",
  "Hong Kong": "HK",
  Kyrghyzstan: "KG",
  "Lao People's Democratic Republic": "LA",
  Macau: "MO",
  Macedonia: "MK",
  Myanmar: "MM",
  "Nauru Island": "NR",
  Palestine: "PS",
  "Pitcairn Island": "PN",
  "Reunion and associated islands": "RE",
  "Saint Helena": "SH",
  "Saint Kitts and Nevis": "KN",
  "Saint Lucia": "LC",
  "Saint Pierre and Miquelon": "PM",
  "Saint Vincent and the Grenadines": "VC",
  "Sao Tome and Principe": "ST",
  "Seychelles Islands": "SC",
  Swaziland: "SZ",
  "Tokelau Islands": "TK",
  "Trinidad and Tobago": "TT",
  Turkey: "TR",
  "Turks and Caicos Islands": "TC",
  "United States of America": "US",
  "Virgin Islands": "VG",
  "Wallis and Futuna Islands": "WF",
};

const spanishNames = new Intl.DisplayNames("es", { type: "region" });
let codeByEnglishName: Map<string, string> | undefined;

function buildCodeMap(): Map<string, string> {
  const englishNames = new Intl.DisplayNames("en", { type: "region", fallback: "none" });
  const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  const codes = letters.flatMap((first) => letters.map((second) => first + second));
  const entries = codes.flatMap((code): [string, string][] => {
    // Los códigos retirados repiten nombre: "UK" también es Reino Unido, pero el bueno es "GB"
    const isCurrent = Intl.getCanonicalLocales(`und-${code}`)[0] === `und-${code}`;
    const name = isCurrent ? englishNames.of(code) : undefined;
    return name ? [[name, code]] : [];
  });
  return new Map([...entries, ...Object.entries(ENGLISH_ALIASES)]);
}

// WeatherAPI da el nombre del país en inglés y nuestras ciudades están guardadas por código ISO
export function getCountryCode(englishName: string): string | undefined {
  codeByEnglishName ??= buildCodeMap();
  return codeByEnglishName.get(englishName);
}

export function getCountryName(code: string): string {
  return spanishNames.of(code) ?? code;
}
