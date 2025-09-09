export function toEnglishDigits(input: string): string {
  if (!input) return input;
  const arabicZeroCharCode = "٠".charCodeAt(0);
  const persianZeroCharCode = "۰".charCodeAt(0);

  let converted = "";
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const code = ch.charCodeAt(0);

    // Arabic-Indic digits ٠١٢٣٤٥٦٧٨٩
    if (code >= arabicZeroCharCode && code <= arabicZeroCharCode + 9) {
      converted += String(code - arabicZeroCharCode);
      continue;
    }
    // Persian digits ۰۱۲۳۴۵۶۷۸۹
    if (code >= persianZeroCharCode && code <= persianZeroCharCode + 9) {
      converted += String(code - persianZeroCharCode);
      continue;
    }
    converted += ch;
  }
  return converted;
}



