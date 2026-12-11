// Colours for the converter's own lines, shared by the film (demo.html) and the tiles (tiles.html).
// It only wraps what the converter printed in colour tags. It never changes a word.
export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const paint = line => esc(line)
  .replace(/^([=-]{20,})$/, '<i>$1</i>')
  .replace(/^(  [A-Z][A-Z !*]+)$/, '<b>$1</b>')
  .replace(/^(\[\d+\/\d+\] Processing: )(.*)$/, '<b>$1</b><u>$2</u>')
  .replace(/^(\[\+\].*)$/, '<s>$1</s>')
  .replace(/^(\[!\].*)$/, '<em>$1</em>')
  .replace(/^(\[\*\])( Detected format: )(.*)$/, '<i>$1</i>$2<b>$3</b>')
  .replace(/^(\[\*\])( Wrote .*)$/, '<i>$1$2</i>')
  .replace(/^(\[\*\])/, '<i>$1</i>')
  .replace(/^(    \.\.\. .*)$/, '<i>$1</i>');
