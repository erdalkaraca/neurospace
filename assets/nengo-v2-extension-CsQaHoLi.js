import{f as e,h as t,m as n,r}from"./fs-access-boD1FsS3-BA86vpAp.js";import{L as i,Nn as a,f as o,in as s,ln as c}from"./dist-DGH1i86j.js";import{H as l,M as u,P as d,Z as f,j as p}from"./repeat-DBES_NGY.js";import"./lit-BO88vJvz.js";import{s as m}from"./linux-service-CxA1hlyt-BCuTr05G.js";import"./api-nXg2PhH-.js";var ee=`nengo-unkernel`,h=`nengo.erofs`,te=`nengo-v2`,g=8080,_=`127.0.0.1`;function ne(e=`/`){return`${e.endsWith(`/`)?e:`${e}/`}${ee}/${h}`}function v(e=`/`){return`${e.endsWith(`/`)?e:`${e}/`}${te}/`}function re(e){let t=e.indexOf(`/`);if(t<=0)return null;let n=e.slice(0,t);return!n||n===`.`||n===`..`||n.includes(`\0`)?null:{folder:n,path:`/mnt/${e}`}}function y(e){let t=/token=([^&\s]+)/.exec(e);return t?decodeURIComponent(t[1]):null}var ie=new TextEncoder,ae=new TextDecoder,b=[13,10,13,10];function x(e,t,n,r){let i=ie.encode([`${e} ${t} HTTP/1.1`,...n.map(([e,t])=>`${e}: ${t}`),``,``].join(`\r
`));if(!r||r.length===0)return k(i);let a=new Uint8Array(new ArrayBuffer(i.length+r.length));return a.set(i),a.set(r,i.length),a}function S(e,t=!1){let n=D(e,b);if(n<0)return null;let r=ae.decode(e.subarray(0,n)).split(`\r
`),i=E(r[0]??``);if(i==null)return null;let a=[];for(let e of r.slice(1)){let t=e.indexOf(`:`);t<=0||a.push([e.slice(0,t).trim(),e.slice(t+1).trim()])}let o=n+4;if(i===101)return{status:i,headers:a,body:O(),rest:k(e.subarray(o))};let s=C(a,`content-length`);if(s!=null){let t=Number(s);return!Number.isInteger(t)||t<0||e.length<o+t?null:{status:i,headers:a,body:k(e.subarray(o,o+t)),rest:k(e.subarray(o+t))}}return t?{status:i,headers:a,body:k(e.subarray(o)),rest:O()}:null}function C(e,t){let n=t.toLowerCase(),r=e.find(([e])=>e.toLowerCase()===n);return r?r[1]:null}function w(e,t,n=A()){let r=new Uint8Array(new ArrayBuffer(t.length));for(let e=0;e<t.length;e+=1)r[e]=t[e]^n[e%4];let i=t.length<126?0:t.length<65536?2:8,a=2+i+4,o=new Uint8Array(new ArrayBuffer(a+t.length));return o[0]=128|e&15,t.length<126?o[1]=128|t.length:t.length<65536?(o[1]=254,o[2]=t.length>>8&255,o[3]=t.length&255):(o[1]=255,new DataView(o.buffer).setUint32(6,t.length)),o.set(n,2+i),o.set(r,a),o}function T(e){let t=[],n=0;for(;n+2<=e.length;){let r=e[n],i=e[n+1],a=r&15,o=!!(i&128),s=i&127,c=2;if(s===126){if(n+4>e.length)break;s=e[n+2]<<8|e[n+3],c=4}else if(s===127){if(n+10>e.length)break;let t=new DataView(e.buffer,e.byteOffset+n+2,8);if(t.getUint32(0)!==0)break;s=t.getUint32(4),c=10}let l=o?4:0;if(n+c+l+s>e.length)break;let u=o?e.subarray(n+c,n+c+4):null,d=k(e.subarray(n+c+l,n+c+l+s));if(u)for(let e=0;e<d.length;e+=1)d[e]=d[e]^u[e%4];t.push({opcode:a,data:d}),n+=c+l+s}return{frames:t,rest:k(e.subarray(n))}}function E(e){let t=/^HTTP\/\d+(?:\.\d+)?\s+(\d+)/.exec(e);if(!t)return null;let n=Number(t[1]);return Number.isInteger(n)?n:null}function D(e,t){for(let n=0;n<=e.length-t.length;n+=1){let r=!0;for(let i=0;i<t.length;i+=1)if(e[n+i]!==t[i]){r=!1;break}if(r)return n}return-1}function O(){return new Uint8Array(new ArrayBuffer(0))}function k(e){let t=new Uint8Array(new ArrayBuffer(e.byteLength));return t.set(e),t}function A(){let e=new Uint8Array(new ArrayBuffer(4));return crypto.getRandomValues(e),e}var j=`nengo.image`,M=`Nengo`,N=6e5,P=class{constructor(){this.machineId=null,this.opening=null,this.server=null,this.starting=null,this.cookies=new Map}async pageUrl(t,n){let r=re(t);if(!r)throw Error(`Open this model from a workspace folder.`);if(!(await e.getFolders()).some(e=>e.name===r.folder))throw Error(`Workspace folder "${r.folder}" is not connected.`);let i=await this.ensureMachine(n);n?.(`Mounting the model…`),await m.mountFolder(i,r.folder);let a=await this.ensureServer(i,r.path,n);return`${v(`/neurospace/`)}?token=${encodeURIComponent(a)}&filename=${encodeURIComponent(r.path)}`}async exchange(e,t,n,r){let i=this.requireServer(),a=await m.connect(i.machineId,g,{timeout:20,signal:AbortSignal.timeout(6e4)});try{let i=await F(a,e,t,this.requestHeaders(n,r),r);return this.rememberCookies(i.headers),i}finally{await a.close().catch(()=>void 0)}}async openSocket(e,t,n){let r=this.requireServer(),i=await m.connect(r.machineId,g,{timeout:20,signal:AbortSignal.timeout(2e4)}),a=!1,o=!1,s=!1,c=()=>{o||(o=!0,a=!0,s&&n(),i.close().catch(()=>void 0))};try{let n=await F(i,`GET`,e,this.requestHeaders([[`Upgrade`,`websocket`],[`Connection`,`Upgrade`],[`Origin`,`http://${_}:${g}`],[`Sec-WebSocket-Key`,V()],[`Sec-WebSocket-Version`,`13`]],void 0));if(n.status!==101)throw Error(`Nengo refused the live connection (${n.status})`);this.rememberCookies(n.headers);let r=i.writable.getWriter(),o=i.readable.getReader(),l=Promise.resolve(),u=(e,t)=>{l=l.then(async()=>{a||await r.write(w(e,t))}).then(()=>void 0,()=>c())},d=n.rest;return(async()=>{await Promise.resolve();try{for(;!a;){let e=T(d);d=e.rest;for(let n of e.frames){if(n.opcode===8){c();return}n.opcode===9?u(10,n.data):n.opcode!==10&&t(n)}let{done:n,value:r}=await o.read();if(n)break;d=B(d,r)}}finally{c()}})(),s=!0,{send:u,close:()=>{u(8,new Uint8Array(new ArrayBuffer(0))),c()}}}catch(e){throw c(),e}}requireServer(){if(!this.server)throw Error(`Nengo GUI is not running`);return this.server}requestHeaders(e,t){let n=[[`Host`,`${_}:${g}`]];if(this.cookies.size>0){let e=[...this.cookies].map(([e,t])=>`${e}=${t}`).join(`; `);n.push([`Cookie`,e])}for(let[t,r]of e){let e=t.toLowerCase();e!==`host`&&e!==`cookie`&&e!==`content-length`&&n.push([t,r])}return n.some(([e])=>e.toLowerCase()===`connection`)||n.push([`Connection`,`close`]),t&&t.length>0&&n.push([`Content-Length`,String(t.length)]),n}rememberCookies(e){for(let[t,n]of e){if(t.toLowerCase()!==`set-cookie`)continue;let e=n.split(`;`,1)[0]??``,r=e.indexOf(`=`);r<=0||this.cookies.set(e.slice(0,r).trim(),e.slice(r+1).trim())}}ensureServer(e,t,n){return this.server?.machineId===e?Promise.resolve(this.server.token):(this.starting||=this.startServer(e,t,n).finally(()=>{this.starting=null}),this.starting)}async startServer(e,t,n){n?.(`Starting Nengo GUI…`);let r=v(`/neurospace/`).replace(/\/$/,``),i=await m.spawn(e,`/usr/bin/python3`,{args:[`/opt/nengo/nengo-start.py`,t,r],user:`root`}),a=L(i);try{let t=await R(a,i);return this.server={machineId:e,token:t,guest:i},i.exited.then(()=>{this.server?.guest===i&&(this.server=null)}),t}catch(e){throw i.kill(`TERM`),await i.close().catch(()=>void 0),e}}async ensureMachine(e){if(this.machineId&&m.machine(this.machineId))return this.machineId;this.machineId=null,this.opening||=this.openMachine(e).finally(()=>{this.opening=null});let t=await this.opening;return this.machineId=t,t}async openMachine(e){await m.ready();let t=m.bootImage(j);if(!t)throw Error(`Nengo boot image is not registered`);if(!await H(t.url))throw Error(`Nengo boot image not found at ${t.url} — run npm run unkernel:build-image in extension-nengov2`);let n=m.machines().find(e=>e.image===j)??await m.create(M,j);if(m.machine(n.id)?.state===`running`)return n.id;e?.(`Booting Nengo Linux…`);let r=()=>{let t=m.machine(n.id);t?.progress&&e?.(t.progress)};m.addChangeListener(r);try{await m.start(n.id)}finally{m.removeChangeListener(r)}let i=m.machine(n.id);if(i?.state!==`running`)throw Error(i?.error||`Nengo Linux did not start`);return n.id}};async function F(e,t,n,r,i){let a=e.writable.getWriter();await a.write(x(t,n,r,i)),a.releaseLock();let o=e.readable.getReader();try{return await I(o)}finally{o.releaseLock()}}async function I(e){let t=new Uint8Array(new ArrayBuffer(0));for(;;){let n=S(t);if(n)return n;let{done:r,value:i}=await e.read();if(r){let e=S(t,!0);if(!e)throw Error(`Nengo closed the connection`);return e}t=B(t,i)}}function L(e){let t=``,n=new Set;return z(e.stdout,e=>{t+=e;for(let e of n)e()}),z(e.stderr,e=>{t+=e;for(let e of n)e()}),{text:()=>t,subscribe(e){return n.add(e),()=>n.delete(e)}}}function R(e,t){let n=y(e.text());return n?Promise.resolve(n):new Promise((n,r)=>{let i=!1,a=()=>{},o=e=>{i||(i=!0,clearTimeout(s),a(),e())},s=setTimeout(()=>{o(()=>r(Error(`Timed out waiting for Nengo GUI`)))},N);t.exited.then(t=>{let i=y(e.text());if(i){o(()=>n(i));return}let a=t.code??t.signal??t.type,s=e.text().trim().split(`
`).slice(-4).join(` `).trim();o(()=>r(Error(`Nengo GUI exited (${t.type} ${a})${s?`: ${s}`:``}`.trim())))}),a=e.subscribe(()=>{let t=y(e.text());t&&o(()=>n(t))})})}async function z(e,t){let n=e.getReader(),r=new TextDecoder;try{for(;;){let{done:e,value:i}=await n.read();if(e)return;if(!(i instanceof Uint8Array)||i.length===0)continue;let a=r.decode(i,{stream:!0});a&&t(a)}}catch{}}function B(e,t){let n=new Uint8Array(new ArrayBuffer(e.length+t.length));return n.set(e),n.set(t,e.length),n}function V(){let e=new Uint8Array(new ArrayBuffer(16));crypto.getRandomValues(e);let t=``;for(let n of e)t+=String.fromCharCode(n);return btoa(t)}async function H(e){try{let t=await fetch(e,{headers:{Range:`bytes=0-0`}});return t.ok||t.status===206}catch{return!1}}var U=new P;function W(){let e=ne(`/neurospace/`);m.registerBootImage({name:j,label:`Nengo`,url:new URL(e,window.location.href).href,hardware:{initialMiB:1024,maxMiB:2048,cpus:2}})}function oe(){return`
(() => {
  const SOURCE = 'nengo-v2';
  const HOST = 'nengo-v2-host';
  const sockets = new Map();
  class GuestSocket extends EventTarget {
    constructor(url) {
      super();
      this.url = String(url);
      this.readyState = GuestSocket.CONNECTING;
      this.binaryType = 'blob';
      this.id = crypto.randomUUID();
      sockets.set(this.id, this);
      parent.postMessage({ source: SOURCE, type: 'ws-open', id: this.id, url: this.url }, location.origin);
    }
    set onopen(fn) { this._hook('open', fn); }
    get onopen() { return this._open || null; }
    set onmessage(fn) { this._hook('message', fn); }
    get onmessage() { return this._message || null; }
    set onclose(fn) { this._hook('close', fn); }
    get onclose() { return this._close || null; }
    set onerror(fn) { this._hook('error', fn); }
    get onerror() { return this._error || null; }
    _hook(type, fn) {
      const key = '_' + type;
      if (this[key]) this.removeEventListener(type, this[key]);
      this[key] = typeof fn === 'function' ? fn : null;
      if (this[key]) this.addEventListener(type, this[key]);
    }
    send(data) {
      if (this.readyState !== GuestSocket.OPEN) return;
      if (typeof data === 'string') {
        parent.postMessage({ source: SOURCE, type: 'ws-send', id: this.id, text: data }, location.origin);
        return;
      }
      const bytes = data instanceof ArrayBuffer
        ? data
        : data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
      parent.postMessage({ source: SOURCE, type: 'ws-send', id: this.id, bytes }, location.origin, [bytes]);
    }
    close() {
      if (this.readyState >= GuestSocket.CLOSING) return;
      this.readyState = GuestSocket.CLOSING;
      parent.postMessage({ source: SOURCE, type: 'ws-close', id: this.id }, location.origin);
    }
  }
  GuestSocket.CONNECTING = 0;
  GuestSocket.OPEN = 1;
  GuestSocket.CLOSING = 2;
  GuestSocket.CLOSED = 3;
  window.WebSocket = GuestSocket;
  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || !event.data || event.data.source !== HOST) return;
    const sock = sockets.get(event.data.id);
    if (!sock) return;
    if (event.data.type === 'ws-open') {
      sock.readyState = GuestSocket.OPEN;
      sock.dispatchEvent(new Event('open'));
      return;
    }
    if (event.data.type === 'ws-frame') {
      const data = event.data.bytes
        ? (sock.binaryType === 'arraybuffer' ? event.data.bytes : new Blob([event.data.bytes]))
        : event.data.text;
      sock.dispatchEvent(new MessageEvent('message', { data }));
      return;
    }
    if (event.data.type === 'ws-close') {
      sock.readyState = GuestSocket.CLOSED;
      sockets.delete(sock.id);
      sock.dispatchEvent(new CloseEvent('close'));
    }
  });
})();
`}var G=`data-nengo-v2-shim`;function K(e){let t=new TextDecoder().decode(e);if(t.includes(G))return q(e);let n=`<script ${G}>${oe()}<\/script>`,r=t.indexOf(`<head>`),i=r>=0?t.slice(0,r+6)+n+t.slice(r+6):n+t;return new TextEncoder().encode(i)}function q(e){let t=new Uint8Array(new ArrayBuffer(e.byteLength));return t.set(e),t}var se=`nengo-v2`,J=`nengo-v2-host`,Y=new Map,X=!1,Z=null;function Q(){!X&&typeof navigator<`u`&&`serviceWorker`in navigator&&(X=!0,navigator.serviceWorker.addEventListener(`message`,e=>{let t=e.data;t&&t.type===`nengo-http`&&t.id&&t.target&&ue(e,t)}),window.addEventListener(`message`,e=>{if(e.origin!==location.origin)return;let t=e.data;t&&t.source===se&&t.id&&de(e,t)}))}function ce(){return Q(),Z||=le().catch(e=>{throw Z=null,e}),Z}async function le(){let e=v(`/neurospace/`),t=await navigator.serviceWorker.register(`${e}sw.js`,{scope:e,updateViaCache:`none`}),n=t.active??t.installing??t.waiting;if(!n)throw Error(`Nengo service worker did not install`);n.state!==`activated`&&await new Promise((e,t)=>{let r=setTimeout(()=>t(Error(`Nengo service worker did not activate`)),15e3);n.addEventListener(`statechange`,()=>{n.state===`activated`&&(clearTimeout(r),e()),n.state===`redundant`&&(clearTimeout(r),t(Error(`Nengo service worker was discarded`)))})});let r=t.active;if(!r)throw Error(`Nengo service worker is not active`);await new Promise((e,t)=>{let n=setTimeout(()=>t(Error(`Nengo service worker did not connect`)),15e3),i=t=>{t.data?.type===`nengo-bridge-ack`&&(clearTimeout(n),navigator.serviceWorker.removeEventListener(`message`,i),e())};navigator.serviceWorker.addEventListener(`message`,i),r.postMessage({type:`nengo-bridge`})})}async function ue(e,t){let n=e.source,r=(e,t)=>{n&&`postMessage`in n&&n.postMessage(e,t??[])};try{let e=t.body?new Uint8Array(t.body):void 0,n=await U.exchange(t.method||`GET`,t.target,t.headers??[],e),i=n.body;(C(n.headers,`content-type`)??``).includes(`text/html`)&&(i=K(i)),r({type:`nengo-http-result`,id:t.id,ok:!0,status:n.status,headers:n.headers,body:i.buffer},[i.buffer])}catch(e){r({type:`nengo-http-result`,id:t.id,ok:!1,status:502,error:e instanceof Error?e.message:String(e)})}}async function de(e,t){let n=e.source;if(!n||!(`postMessage`in n)||!t.id)return;let r=(e,t)=>{n.postMessage(e,location.origin,t??[])};if(t.type===`ws-open`){try{let e=new URL(t.url??``,location.origin),n=await U.openSocket(`${e.pathname}${e.search}`,e=>{e.opcode===1?r({source:J,type:`ws-frame`,id:t.id,text:new TextDecoder().decode(e.data)}):r({source:J,type:`ws-frame`,id:t.id,bytes:e.data.buffer},[e.data.buffer])},()=>{Y.delete(t.id),r({source:J,type:`ws-close`,id:t.id})});Y.set(t.id,n),r({source:J,type:`ws-open`,id:t.id})}catch{r({source:J,type:`ws-close`,id:t.id})}return}let i=Y.get(t.id);i&&(t.type===`ws-send`?typeof t.text==`string`?i.send(1,new TextEncoder().encode(t.text)):t.bytes&&i.send(2,new Uint8Array(t.bytes)):t.type===`ws-close`&&i.close())}var fe=`nengo-v2-editor`,pe=`nengo.showToolbar`,$=class extends i{constructor(...e){super(...e),this.isEditor=!0,this.scrollMode=`native`,this.status=`Starting Nengo GUI…`,this.showToolbar=!1}connectedCallback(){super.connectedCallback(),this.settingsToken=n(s,()=>{this.refreshToolbarSetting()})}disconnectedCallback(){this.settingsToken&&t(this.settingsToken),this.settingsToken=void 0,this.frameSize?.disconnect(),this.frameSize=void 0,super.disconnectedCallback()}async doInitUI(){this.guiUrl=void 0,this.error=void 0,this.status=`Starting Nengo GUI…`;let e=this.editorFile();if(!e)this.error=`No file input available`;else try{await ce(),this.guiUrl=await U.pageUrl(e.getWorkspacePath(),e=>{this.status=e}),await this.refreshToolbarSetting()}catch(e){this.error=e instanceof Error?e.message:String(e)}}editorFile(){let e=this.input?.data;return e instanceof r?e:null}renderContent(){return this.error?l`<div class="state">${this.error}</div>`:this.guiUrl?l`<iframe title="Nengo GUI" src=${this.guiUrl} @load=${this.onFrameLoad}></iframe>`:l`<div class="state"><wa-spinner></wa-spinner><span>${this.status}</span></div>`}onFrameLoad(e){let t=e.currentTarget;this.frame=t,this.frameSize?.disconnect(),this.frameSize=new ResizeObserver(()=>this.applyToolbar()),this.frameSize.observe(t),this.applyToolbar()}async refreshToolbarSetting(){let e=await c.getAt(pe);this.showToolbar=e===!0,this.applyToolbar()}applyToolbar(){let e=(this.frame?.contentDocument)?.getElementById(`top_toolbar_div`);if(!e)return;e.style.display=this.showToolbar?``:`none`;let t=(this.frame?.contentWindow)?.Nengo?.netgraph;t&&(t.tool_height=this.showToolbar?e.offsetHeight:0)}static{this.styles=f`
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 0;
    }

    iframe {
      flex: 1;
      width: 100%;
      height: 100%;
      border: 0;
      background: #fff;
    }

    .state {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
    }
  `}};a([u({attribute:!1})],$.prototype,`input`,void 0),a([p()],$.prototype,`guiUrl`,void 0),a([p()],$.prototype,`status`,void 0),a([p()],$.prototype,`error`,void 0),$=a([d(`nengo-v2-editor`)],$),W(),Q(),c.registerSchema({type:`object`,properties:{nengo:{type:`object`,title:`Nengo`,properties:{showToolbar:{type:`boolean`,title:`Show GUI toolbar`,description:`Show the toolbar above the Nengo diagram. It stays hidden otherwise.`,default:!1}}}}});var me=e=>e.getName().toLowerCase().endsWith(`.nengo.py`);o.registerEditorInputHandler({editorId:fe,label:`Nengo GUI`,canHandle:e=>e instanceof r&&me(e),handle:async e=>{let t={title:e.getWorkspacePath(),data:e,key:`nengo-v2-editor-${e.getWorkspacePath()}`,icon:`brain`,state:{},component:e=>l`<nengo-v2-editor id="${e}" .input=${t}></nengo-v2-editor>`};return t},ranking:3e3});