// Checks an upload really is a JPEG and removes everything that isn't picture
// data (EXIF including GPS position, comments, thumbnails).
export function cleanJpeg(buf) {
  if (!buf || buf.length < 100 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  const keep = [buf.subarray(0, 2)];
  let i = 2;
  let size = null;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    if (marker === 0xff) { i++; continue; }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2 || i + 2 + len > buf.length) return null;
    const segment = buf.subarray(i, i + 2 + len);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      if (len < 8) return null;
      size = { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    if (marker === 0xda) {
      const end = buf.lastIndexOf(Buffer.from([0xff, 0xd9]));
      if (!size || end < i || !size.width || !size.height || size.width > 6000 || size.height > 6000) return null;
      keep.push(buf.subarray(i, end + 2)); // drop anything hidden after the end marker
      return { data: Buffer.concat(keep), ...size };
    }
    const metadata = (marker >= 0xe1 && marker <= 0xed) || marker === 0xef || marker === 0xfe;
    if (!metadata) keep.push(segment);
    i += 2 + len;
  }
  return null;
}
