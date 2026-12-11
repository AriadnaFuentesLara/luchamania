// Revisa una imagen por su CONTENIDO (los primeros bytes), no por el nombre ni por lo que dice
// el navegador, que se pueden falsificar. Solo se aceptan JPG, PNG y WebP.
// La usan las fotos de productos y los comprobantes de SINPE.
export function tipoDeImagen(bytes: Uint8Array) {
  const empieza = (...firma: number[]) => firma.every((b, i) => bytes[i] === b);
  if (empieza(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (empieza(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  // WebP: "RIFF" .... "WEBP"
  if (empieza(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  return null;
}