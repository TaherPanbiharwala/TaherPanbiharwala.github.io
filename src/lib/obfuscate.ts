/** Reverse + base64, decoded client-side by scripts/contact.ts. Not encryption — just scraper friction. */
export const obfuscate = (value: string): string => btoa(value.split('').reverse().join(''));
