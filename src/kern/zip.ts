/* Kleines ZIP ohne Kompression. Bilder sind schon komprimiert. */
const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = (b: Uint8Array) => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
export async function zip(d: { name: string; b: Blob }[]): Promise<Blob> {
  const teile: BlobPart[] = [], kopf: BlobPart[] = []; let ort = 0, kl = 0; const e = new TextEncoder(), jetzt = new Date(), zeit = jetzt.getHours() << 11 | jetzt.getMinutes() << 5, tag = (jetzt.getFullYear() - 1980) << 9 | (jetzt.getMonth() + 1) << 5 | jetzt.getDate();
  for (const f of d) { const b = new Uint8Array(await f.b.arrayBuffer()), n = e.encode(f.name), h = (z: boolean) => { const v = new DataView(new ArrayBuffer(z ? 46 : 30)); let o = 0; const s = (x: number) => { v.setUint16(o, x, true); o += 2; }, l = (x: number) => { v.setUint32(o, x, true); o += 4; }; l(z ? 0x02014b50 : 0x04034b50); if (z) s(20); s(20); s(0x800); s(0); s(zeit); s(tag); l(crc(b)); l(b.length); l(b.length); s(n.length); s(0); if (z) { s(0); s(0); s(0); l(0); l(ort); } return v.buffer as ArrayBuffer; };
    teile.push(h(false), n, b); kopf.push(h(true), n); kl += 46 + n.length; ort += 30 + n.length + b.length; }
  const v = new DataView(new ArrayBuffer(22)); v.setUint32(0, 0x06054b50, true); v.setUint16(8, d.length, true); v.setUint16(10, d.length, true); v.setUint32(12, kl, true); v.setUint32(16, ort, true); return new Blob([...teile, ...kopf, v.buffer as ArrayBuffer], { type: 'application/zip' });
}
