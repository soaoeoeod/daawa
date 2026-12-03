/* Encodes invitation data into the link (#z...) and back.
   The data lives only in the URL hash, so it is never sent to the hosting server. */
(function (g) {
  function toB64url(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64url(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function pipe(bytes, stream) {
    const s = new Blob([bytes]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  function clean(o) {
    if (Array.isArray(o)) return o.map(clean);
    if (o && typeof o === 'object') {
      const r = {};
      for (const k in o) {
        const v = o[k];
        if (v === '' || v === null || v === undefined || v === false) continue;
        if (Array.isArray(v) && !v.length) continue;
        r[k] = clean(v);
      }
      return r;
    }
    return o;
  }
  g.Codec = {
    clean,
    async encode(obj) {
      const bytes = new TextEncoder().encode(JSON.stringify(clean(obj)));
      if (g.CompressionStream) return 'z' + toB64url(await pipe(bytes, new CompressionStream('deflate-raw')));
      return 'j' + toB64url(bytes);
    },
    async decode(str) {
      str = (str || '').replace(/^#/, '');
      if (!str) return null;
      const kind = str[0];
      let bytes = fromB64url(str.slice(1));
      if (kind === 'z') {
        if (!g.DecompressionStream) throw new Error('old-browser');
        bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
      } else if (kind !== 'j') return null;
      return JSON.parse(new TextDecoder().decode(bytes));
    }
  };
})(window);
