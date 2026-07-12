export function decodeEntities(text: string): string {
  const decoder = document.createElement('textarea');
  decoder.innerHTML = text;
  return decoder.value;
}
