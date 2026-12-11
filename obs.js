// Oche Live – tiny obs-websocket v5 client (built into OBS 28+). Used by the overlay page and the extension.
(function (root) {
  const b64sha = async s => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    let bin = ''; new Uint8Array(buf).forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin);
  };

  class OBSClient {
    // opts: { host, port, password, onEvent(eventData), onStatus(status, detail) }
    constructor(opts) {
      this.o = Object.assign({ host: '127.0.0.1', port: 4455, password: '' }, opts);
      this.ws = null; this.ready = false; this.pending = new Map(); this.n = 0; this.stopped = false; this.retry = 1500;
    }
    status(s, d) { this.state = s; this.o.onStatus && this.o.onStatus(s, d); }
    connect() {
      this.stopped = false; clearTimeout(this.rt);
      let ws;
      try { ws = new WebSocket(`ws://${this.o.host}:${this.o.port}`); } catch (e) { return this.later(); }
      this.ws = ws; this.status('connecting');
      ws.onmessage = async e => {
        let m; try { m = JSON.parse(e.data); } catch (_) { return; }
        if (m.op === 0) { // Hello
          const d = { rpcVersion: 1, eventSubscriptions: this.o.events || 1 }; // 1 = General (CustomEvent); 4 Scenes; 64 Outputs; 256 MediaInputs
          const a = m.d && m.d.authentication;
          if (a) {
            if (!this.o.password) { this.status('needs-password'); this.stopped = true; ws.close(); return; }
            d.authentication = await b64sha((await b64sha(this.o.password + a.salt)) + a.challenge);
          }
          ws.send(JSON.stringify({ op: 1, d }));
        } else if (m.op === 2) { // Identified
          this.ready = true; this.retry = 1500; this.status('connected', m.d);
        } else if (m.op === 5) { // Event
          if (m.d.eventType === 'CustomEvent' && this.o.onEvent) this.o.onEvent(m.d.eventData || {});
          else if (this.o.onAny) this.o.onAny(m.d.eventType, m.d.eventData || {});
        } else if (m.op === 7) { // RequestResponse
          const p = this.pending.get(m.d.requestId); if (!p) return;
          this.pending.delete(m.d.requestId);
          const st = m.d.requestStatus || {};
          if (st.result) p.res(m.d.responseData || {});
          else { const err = new Error(st.comment || ('OBS request failed (' + st.code + ')')); err.code = st.code; p.rej(err); }
        }
      };
      ws.onclose = ev => {
        this.ready = false;
        for (const p of this.pending.values()) p.rej(new Error('OBS connection closed'));
        this.pending.clear();
        if (ev.code === 4009) { this.status('wrong-password'); this.stopped = true; return; }
        if (!this.stopped) { this.status('offline'); this.later(); }
      };
      ws.onerror = () => {};
    }
    later() { clearTimeout(this.rt); this.rt = setTimeout(() => this.connect(), this.retry); this.retry = Math.min(this.retry * 1.6, 10000); }
    close() { this.stopped = true; clearTimeout(this.rt); try { this.ws && this.ws.close(); } catch (_) {} }
    request(requestType, requestData) {
      if (!this.ready) return Promise.reject(new Error('Not connected to OBS'));
      const requestId = 'r' + (++this.n);
      return new Promise((res, rej) => {
        this.pending.set(requestId, { res, rej });
        this.ws.send(JSON.stringify({ op: 6, d: { requestType, requestId, requestData } }));
        setTimeout(() => { if (this.pending.has(requestId)) { this.pending.delete(requestId); rej(new Error('OBS did not answer')); } }, 8000);
      });
    }
    broadcast(eventData) { return this.request('BroadcastCustomEvent', { eventData }); }
  }
  root.OBSClient = OBSClient;
})(typeof self !== 'undefined' ? self : this);
