// GIF image data compression, used by the hero GIF scripts.
function lzwDecode(data, min, size) {
  const clear = 1 << min, end = clear + 1, out = new Uint8Array(size);
  const prefix = new Int32Array(4096), suffix = new Uint8Array(4096), first = new Uint8Array(4096), stack = new Uint8Array(4097);
  let bits = min + 1, next = clear + 2, prev = -1, buf = 0, have = 0, pos = 0, n = 0;
  for (let i = 0; i < clear; i++) { suffix[i] = i; first[i] = i; }
  for (;;) {
    while (have < bits && pos < data.length) { buf |= data[pos++] << have; have += 8; }
    if (have < bits) break;
    const code = buf & ((1 << bits) - 1);
    buf >>>= bits; have -= bits;
    if (code === clear) { bits = min + 1; next = clear + 2; prev = -1; continue; }
    if (code === end) break;
    let cur = code, top = 0;
    if (code >= next) { stack[top++] = first[prev]; cur = prev; }
    while (cur >= clear) { stack[top++] = suffix[cur]; cur = prefix[cur]; }
    stack[top++] = suffix[cur];
    const head = suffix[cur];
    while (top && n < size) out[n++] = stack[--top];
    if (prev >= 0 && next < 4096) {
      prefix[next] = prev; suffix[next] = head; first[next] = first[prev]; next++;
      if (next === 1 << bits && bits < 12) bits++;
    }
    prev = code;
  }
  return out;
}

function lzwEncode(pixels, min) {
  const clear = 1 << min, end = clear + 1, bytes = [];
  let bits = min + 1, next = clear + 2, dict = new Map(), buf = 0, have = 0;
  const emit = (code) => {
    buf |= code << have; have += bits;
    while (have >= 8) { bytes.push(buf & 255); buf >>>= 8; have -= 8; }
  };
  emit(clear);
  let cur = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const key = (cur << 8) | pixels[i];
    const found = dict.get(key);
    if (found !== undefined) { cur = found; continue; }
    emit(cur);
    if (next < 4096) {
      if (next === 1 << bits && bits < 12) bits++;
      dict.set(key, next++);
    } else {
      emit(clear); bits = min + 1; next = clear + 2; dict = new Map();
    }
    cur = pixels[i];
  }
  emit(cur);
  if (next === 1 << bits && bits < 12) bits++;
  emit(end);
  if (have) bytes.push(buf & 255);
  const blocks = [min];
  for (let i = 0; i < bytes.length; i += 255) {
    const part = bytes.slice(i, i + 255);
    blocks.push(part.length, ...part);
  }
  blocks.push(0);
  return Buffer.from(blocks);
}

module.exports = { lzwDecode, lzwEncode };
