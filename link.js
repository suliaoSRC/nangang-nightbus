/* NightLink. Small MQTT 3.1.1 over WSS transport for a two-person game.
 * Only the calling page handles the invite fragment. Brokers see an opaque
 * topic, timing, sizes and authenticated ciphertext. No retained publications or
 * persistent broker sessions. Status announces transport, NOT partner presence.
 * The game exchanges its current state when a partner joins or reconnects.
 */
const NightLink = (() => {
  'use strict';
  const brokers = ['wss://broker.emqx.io:8084/mqtt', 'wss://demo.tbmq.io/mqtt'];
  const maxText = 24576, maxWire = maxText + 28, maxPacket = maxWire + 256;
  const random = n => crypto.getRandomValues(new Uint8Array(n));
  const hex = bytes => Array.from(bytes, n => n.toString(16).padStart(2,'0')).join('');
  function token() {
    const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    return Array.from(random(32), n => abc[n & 63]).join('');
  }
  function join(...parts) {
    const out = new Uint8Array(parts.reduce((s,p) => s + p.length, 0));
    let pos = 0;
    for (const part of parts) { out.set(part, pos); pos += part.length; }
    return out;
  }
  const field = bytes => join([bytes.length >> 8, bytes.length & 255], bytes);
  function packet(flags,...parts) {
    const header = [flags];
    let n = parts.reduce((s,p) => s + p.length, 0);
    do { const b = n & 127; n >>>= 7; header.push(n ? b | 128 : b); } while(n);
    return join(header,...parts);
  }
  // MQTT packet boundaries need not match WebSocket message boundaries.
  function stream(accept) {
    let tail = new Uint8Array();
    return data => {
      if (data.byteLength > 8 * maxPacket) throw Error('frame size');
      const buf = join(tail,new Uint8Array(data));
      let pos = 0;
      while (pos < buf.length) {
        let p = pos+1, len = 0, mult = 1;
        for (;;) {
          if (p === buf.length) { tail = buf.slice(pos); return; }
          const b = buf[p++];
          len += (b & 127)*mult;
          if (len > maxPacket || mult > 16384) throw Error('packet size');
          if (!(b & 128)) break;
          mult *= 128;
        }
        if (p+len > buf.length) break;
        accept(buf[pos],buf.subarray(p,p+len));
        pos = p+len;
      }
      tail = buf.slice(pos);
    };
  }
  function connect(invite,{onmessage=()=>{},onstatus=()=>{}}={}) {
    if (typeof invite !== 'string' || !/^[A-Za-z0-9_-]{32}$/.test(invite)) throw Error('邀请链接不完整');
    if (typeof crypto==='undefined' || !crypto.subtle || typeof TextEncoder==='undefined' || typeof TextDecoder==='undefined')
      throw Error('请用支持安全加密的浏览器打开 HTTPS 邀请链接');
    const utf8 = new TextEncoder(), decode = new TextDecoder(), subtle = crypto.subtle;
    const sender = hex(random(12)), seen = new Set(), relays = [], listeners = [];
    let closed = false, closing = false, local, status, key, topic, topicField;
    let tx = Promise.resolve(), rx = Promise.resolve(), qSend = 0, qReceive = 0;
    function announce() {
      const next = relays.some(r=>r.ready) ? 'online' : local ? 'local' : 'offline';
      if (!closing && status !== next) {
        status = next;
        try { onstatus(next); } catch (_) {}
      }
    }
    const params = iv => ({name:'AES-GCM',iv,additionalData:topic,tagLength:128});
    function receive(wire) {
      if (closing || !(wire instanceof Uint8Array) || wire.length<29 || wire.length>maxWire || qReceive>=128) return;
      const iv = wire.subarray(0,12), id = hex(iv);
      if (seen.has(id)) return;
      qReceive++;
      rx = rx.then(async () => {
        if (closing || seen.has(id)) return;
        const text = await subtle.decrypt(params(iv),key,wire.subarray(12));
        if (closing) return;
        const msg = JSON.parse(decode.decode(text));
        if (!Array.isArray(msg) || msg.length!==2 || typeof msg[0]!=='string') return;
        // Deduplicate only after authentication so forged traffic can't suppress a packet.
        seen.add(id);
        if (seen.size>1024) seen.delete(seen.values().next().value);
        if (msg[0]!==sender) onmessage(msg[1]);
      }).catch(()=>{}).then(()=>{ qReceive--; });
    }
    function send(obj) {
      if (closing || qSend>=64 || obj===undefined) return false;
      let bytes;
      try { bytes = utf8.encode(JSON.stringify([sender,obj])); } catch (_) { return false; }
      if (bytes.length > maxText) return false;
      qSend++;
      tx = tx.then(async () => {
        await initialized;
        if (closed || !key) return;
        const iv = random(12);
        const cipher = await subtle.encrypt(params(iv),key,bytes);
        if (closed) return;
        const wire = join(iv,new Uint8Array(cipher));
        if (local) try { local.postMessage(wire); } catch (_) { local.close(); local=null; announce(); }
        const publish = packet(0x30,topicField,wire); // QoS 0, RETAIN 0
        for (const relay of relays) relay.publish(publish);
      }).catch(()=>{}).then(()=>{ qSend--; });
      return true;
    }

    function relay(url) {
      let ws, timer, retries=0, stage=0, lastReply=0;
      const pending=[];
      const api = {ready:false,publish,wake,stop};
      function stop() {
        clearTimeout(timer);
        stage=0;
        api.ready=false;
        if (!ws) return;
        const s=ws;
        ws=null;
        s.onmessage=s.onopen=s.onclose=null;
        s.onerror=()=>{};
        try { if (s.readyState===1) s.send(new Uint8Array([224,0])); } catch (_) {}
        try { s.close(); } catch (_) {}
      }
      function fail() {
        stop();
        if (closing) return;
        timer=setTimeout(open,Math.min(24000,900*Math.pow(2,Math.min(5,retries++)))+Math.random()*550);
        announce();
      }
      function write(data) {
        try {
          if (!ws || ws.readyState!==1 || ws.bufferedAmount>256*1024) throw Error('slow connection');
          ws.send(data);
          return true;
        } catch (_) { fail(); return false; }
      }
      function publish(data) {
        if (closed || (api.ready && write(data))) return;
        if (pending.length>=16) pending.shift();
        pending.push({data,time:Date.now()});
      }
      function ping() {
        clearTimeout(timer);
        if (write(new Uint8Array([192,0]))) timer=setTimeout(fail,12000);
      }
      function schedulePing() {
        clearTimeout(timer);
        lastReply=Date.now();
        timer=setTimeout(ping,18000);
      }
      function accept(code,payload) {
        if (closed || !ws) return;
        if (code===32 && stage===1 && payload.length===2 && payload[0]===0 && payload[1]===0) {
          stage=2;
          write(packet(130,[0,1],topicField,[0])); // SUBSCRIBE, packet id 1, QoS 0
        } else if (code===144 && stage===2 && payload.length===3 && payload[0]===0 && payload[1]===1 && payload[2]===0) {
          stage=3;
          retries=0;
          api.ready=true;
          schedulePing();
          while (pending.length) {
            const {time,data}=pending[0];
            if (Date.now()-time < 10000 && !write(data)) return;
            pending.shift();
          }
          announce();
        } else if (code===208 && api.ready) {
          schedulePing();
        } else if (code===48 && stage>=2 && payload.length>topicField.length && topicField.every((b,i)=>payload[i]===b)) {
          receive(payload.subarray(topicField.length));
        } else if (code===32 || code===144 || code===224) fail();
      }
      function open() {
        if (closing || ws) return;
        clearTimeout(timer);
        try {
          const socket=ws=new WebSocket(url,'mqtt');
          const parse=stream(accept);
          socket.binaryType='arraybuffer';
          timer=setTimeout(fail,15000);
          socket.onopen=()=>{
            if (socket!==ws) return;
            stage=1;
            const id=field(utf8.encode('nb'+hex(random(10))));
            const demo=url==='wss://demo.tbmq.io/mqtt';
            // Protocol level 4, clean session, keep alive 45s. No password or will.
            write(packet(16,field(utf8.encode('MQTT')),[4,demo?130:2,0,45],id,demo?field(utf8.encode('demo')):[]));
          };
          socket.onmessage=e=>{
            if (socket!==ws) return;
            try { if (typeof e.data==='string') throw Error('binary MQTT only'); parse(e.data); }
            catch (_) { fail(); }
          };
          socket.onclose=socket.onerror=()=>{ if (socket===ws) fail(); };
        } catch (_) { fail(); }
      }
      function wake() {
        if (api.ready && Date.now()-lastReply>34000) stop();
        if (!ws) open();
        else if (api.ready) ping();
      }
      return api;
    }

    const initialized=(async()=>{
      // A high-entropy invite, never a passphrase. Independent domains for the
      // public routing name and the non-extractable AES key.
      const digest=label=>subtle.digest('SHA-256',utf8.encode('nightbus/v1/'+label+'/'+invite));
      const [room,secret]=await Promise.all([digest('room'),digest('key')]);
      key=await subtle.importKey('raw',secret,'AES-GCM',false,['encrypt','decrypt']);
      if (closing) return;
      const name='nightbus/v1/'+hex(new Uint8Array(room).subarray(0,20));
      topic=utf8.encode(name);
      topicField=field(topic);
      if (typeof BroadcastChannel==='function') try {
        local=new BroadcastChannel(name);
        local.onmessage=e=>receive(e.data);
      } catch (_) { local=null; }
      if (typeof WebSocket==='function') {
        for (const url of brokers) relays.push(relay(url));
        const wake=()=>{ if (!closed) for (const r of relays) r.wake(); };
        function listen(target,event,cb) {
          target.addEventListener(event,cb);
          listeners.push(()=>target.removeEventListener(event,cb));
        }
        if (typeof window!=='undefined') {
          listen(window,'online',wake);
          listen(window,'pageshow',wake);
          listen(document,'visibilitychange',()=>{ if (!document.hidden) wake(); });
        }
        wake();
      }
      announce();
    })().catch(()=>{ announce(); });
    function close() {
      if (closing) return;
      closing=true;
      for (const off of listeners) off();
      // Allow an already queued farewell to finish encryption on an existing
      // route. Never wait to join a new broker or notify the UI after close.
      function finish() {
        if (closed) return;
        closed=true;
        for (const r of relays) r.stop();
        if (local) local.close();
        seen.clear();
        key=null;
      }
      if (qSend && key && (local || relays.some(r=>r.ready))) {
        const timeout=setTimeout(finish,300);
        tx.then(()=>{clearTimeout(timeout);finish()});
      } else finish();
    }
    return {send,close};
  }
  return Object.freeze({token,connect});
})();
