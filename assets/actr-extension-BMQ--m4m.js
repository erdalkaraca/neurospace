const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/dist-CyOWMm0T.js","assets/fs-access-boD1FsS3-BA86vpAp.js","assets/dist-DGH1i86j.js","assets/rolldown-runtime-DUjHZjTj.js","assets/repeat-DBES_NGY.js","assets/preload-helper-CAVtlQRV.js","assets/dist-CrZzsUhh.css","assets/lit-CU-L-7VB.js","assets/lit-BO88vJvz.js"])))=>i.map(i=>d[i]);
import{f as e,g as t,r as n}from"./fs-access-boD1FsS3-BA86vpAp.js";import{Dn as r,L as i,Nn as a,Pn as o,an as s,f as c,kn as l,mn as u,v as d}from"./dist-DGH1i86j.js";import{C as f,H as p,M as m,P as h,Z as ee,j as g,n as te,r as ne}from"./repeat-DBES_NGY.js";import"./lit-BO88vJvz.js";import"./api-nXg2PhH-.js";import{t as re}from"./preload-helper-CAVtlQRV.js";import{t as ie}from"./monaco-widget-bVmeI1xu-BQetZ0ny.js";import"./api-BEgu0Ww3.js";import"./widget-DfdCo7hd.js";import{_ as ae,a as oe,y as _}from"./js-terminal-backend-GbrxRfw_-C-szr1So.js";import"./webawesome-BAS3L1SJ.js";import{t as v}from"./pyservice-B2zNJ0p2-BrIsF6vr.js";import{s as y}from"./linux-service-CxA1hlyt-BCuTr05G.js";import{t as se}from"./api-CJPqlinA.js";import"./api-CQlogWXa.js";var ce=4;function le(e,t){let n=t?.timeoutMs??18e4,r=new TextEncoder,i=new TextDecoder,a=e.writable.getWriter(),o=e.readable.getReader(),s=new Map,c=1,l=Promise.resolve(),u=new Uint8Array,d=[],f=!1;function p(e){if(!f){f=!0;for(let t of s.values())t.reject(e);s.clear()}}function m(e){let t=r.encode(`${JSON.stringify(e)}\u0004`),n=l.then(()=>a.write(t));return l=n.then(()=>void 0,()=>void 0),n}function h(e,t,n=null){return m({result:t,error:n,id:e})}async function ee(e){let n=Array.isArray(e.params)?e.params:[];if(e.method!==`evaluate`){await h(e.id,[],{message:`Invalid method name ${String(e.method??``)}`});return}let r=await t?.onCommand?.(n);if(r!==void 0){await h(e.id,r);return}let i=n[0];typeof i==`string`&&i&&d.push([i,n.slice(1)]),await h(e.id,[!0])}function g(e){let t=e.id;if(typeof t!=`number`)return;let n=s.get(t);if(!n)return;s.delete(t);let r=e.error??null,i=Array.isArray(e.result)?e.result:e.result==null?[]:[e.result];n.resolve({result:i,error:r,id:t})}async function te(e){let t=e.trim();if(!t)return;let n;try{n=JSON.parse(t)}catch(e){p(e instanceof Error?e:Error(String(e)));return}`result`in n||`error`in n&&n.method==null?g(n):await ee(n)}function ne(e){u=ue(u,e);let t=[],n=0;for(let e=0;e<u.length;e+=1)u[e]===ce&&(t.push(u.slice(n,e)),n=e+1);return u=u.slice(n),t}async function re(){try{for(;!f;){let{done:e,value:t}=await o.read();if(e)break;if(t instanceof Uint8Array&&t.length!==0)for(let e of ne(t))await te(i.decode(e))}p(Error(`ACT-R dispatcher closed the connection`))}catch(e){p(e instanceof Error?e:Error(String(e)))}}return re(),{async request(e,t=[]){if(f)throw Error(`ACT-R dispatcher is closed`);let r=c;c+=1;let i=new Promise((t,i)=>{let a=setTimeout(()=>{s.has(r)&&(s.delete(r),i(Error(`ACT-R dispatcher timed out waiting for ${e}`)))},n);s.set(r,{resolve:e=>{clearTimeout(a),t(e)},reject:e=>{clearTimeout(a),i(e)}})});try{await m({method:e,params:t,id:r})}catch(e){throw s.delete(r),e}return await i},takeCallbacks(){let e=d;return d=[],e},async close(){if(!f){try{await m({method:`close`,params:[]})}catch{}p(Error(`ACT-R dispatcher closed`)),await a.close().catch(()=>void 0),await o.cancel().catch(()=>void 0)}}}}function ue(e,t){let n=new Uint8Array(new ArrayBuffer(e.length+t.length));return n.set(e),n.set(t,e.length),n}var de={production:null,highlightSide:null,fired:!1,rhsApplied:!1,bindings:{},buffers:{}};function fe(e){if(!e||typeof e!=`object`||Array.isArray(e))throw Error(`debug-step returned no snapshot`);let t=e,n=t.time,r=t.module,i=t.details;return{time:typeof n==`number`?n:null,module:typeof r==`string`?r:null,details:typeof i==`string`?i:null,done:t.done===!0,buffers:pe(t.buffers)}}function pe(e){if(!e||typeof e!=`object`||Array.isArray(e))return{};let t={};for(let[n,r]of Object.entries(e)){if(r==null){t[n.toLowerCase()]=null;continue}if(typeof r!=`object`||Array.isArray(r))continue;let e={};for(let[t,n]of Object.entries(r))(typeof n==`string`||typeof n==`number`)&&(e[t.toLowerCase()]=n);t[n.toLowerCase()]=e}return t}var me=[{id:`PRODUCTION-SELECTED`,label:`Production selected`,description:`A matching production was chosen to fire (needs high trace detail)`},{id:`PRODUCTION-FIRED`,label:`Production fired`,description:`The selected production begins its actions`},{id:`CONFLICT-RESOLUTION`,label:`Conflict resolution`,description:`Productions are matched against the buffers`},{id:`BUFFER-READ-ACTION`,label:`Buffer read`,description:`A buffer is read while matching or firing a production`},{id:`SET-BUFFER-CHUNK`,label:`Set buffer chunk`,description:`A chunk is placed into a buffer`},{id:`MOD-BUFFER-CHUNK`,label:`Mod buffer chunk`,description:`Slots of a buffer chunk are updated`},{id:`CLEAR-BUFFER`,label:`Clear buffer`,description:`A buffer is emptied`},{id:`MODULE-REQUEST`,label:`Module request`,description:`A request is sent to a module (e.g. retrieval)`}],he=new Set([`PRODUCTION-SELECTED`]);function ge(e,t,n){let r=(t.details??``).trim(),i=r.split(/\s+/)[0]?.toUpperCase()??``,a=r.split(/\s+/)[1]??``;if(!r)return{...e??de,buffers:t.buffers};if(i===`CONFLICT-RESOLUTION`)return{...de,buffers:t.buffers};if(i===`PRODUCTION-SELECTED`&&a)return{production:a,highlightSide:`lhs`,fired:!1,rhsApplied:!1,bindings:be(n,a,t.buffers),buffers:t.buffers};if(i===`PRODUCTION-FIRED`){let r=a||e?.production||null;return{production:r,highlightSide:r?`rhs`:null,fired:!0,rhsApplied:!1,bindings:e?.bindings??(r?be(n,r,t.buffers):{}),buffers:t.buffers}}return e?.production&&e.fired&&(i===`MOD-BUFFER-CHUNK`||i===`MODULE-REQUEST`||i===`CLEAR-BUFFER`||i===`SET-BUFFER-CHUNK`)?{...e,rhsApplied:!0,buffers:t.buffers}:{...e??de,buffers:t.buffers}}function _e(e,t,n){let r=b(e,t);if(!r)return null;let i=x(e,r.start,r.end),a=i.findIndex(e=>e.text===`==>`);if(a<0)return{start:r.start,end:r.end};if(n===`lhs`){let t=r.lhs[0];if(!t)return{start:r.start,end:r.end};let n=i[a].start;for(;n>t.actionStart&&/\s/.test(e[n-1]);)--n;return n<=t.actionStart?{start:r.start,end:r.end}:{start:t.actionStart,end:n}}let o=i.slice(a+1);return o.length===0?{start:r.start,end:r.end}:{start:o[0].start,end:o[o.length-1].end}}function ve(e){return e.highlightSide??(e.production?e.fired?`rhs`:`lhs`:null)}function ye(e,t,n){if(!n.production)return null;let r=b(e,n.production);if(!r||t<r.start||t>=r.end)return null;let i=ke(x(e,r.start,r.end),t);if(!i)return null;if(Ae(i.text)){let e=n.bindings[i.text.toLowerCase()];return e==null?null:w(i.text,e)}let a=Se([...r.lhs,...r.rhs],i);if(!a)return null;let o=r.rhs.includes(a);if(je(i.text))return Ce(a,n,o);let s=a.pairs.find(e=>e.slotStart===i.start||e.valueStart===i.start);return!s||!T(s)?null:s.valueStart===i.start?De(s.value)?Ee(s.slot):null:a.kind===`+`||a.kind===`=`&&o&&!n.rhsApplied?S(s,n.bindings):a.kind===`=`?Te(a.buffer,s.slot,n.buffers[a.buffer]??null):null}function be(e,t,n){let r=b(e,t);if(!r)return{};let i={};for(let e of r.lhs){if(e.kind!==`=`)continue;let t=n[e.buffer];if(t)for(let n of e.pairs){if(n.modifier===`-`||!T(n)||!Ae(n.value))continue;let e=Oe(t,n.slot);e!=null&&(i[n.value.toLowerCase()]=String(e))}}return i}function b(e,t){let n=t.toLowerCase(),r=0;for(;r<e.length;){let t=E(e,r);if(t==null||(r=t,r>=e.length))return null;if(e[r]!==`(`){r+=1;continue}let i=r,a=Pe(e,i);if(a<0)return null;let o=Ne(e,E(e,i+1)??i+1),s=o&&o.text.toLowerCase()===`p`?Ne(e,E(e,o.end)??o.end):null;if(s&&s.text.toLowerCase()===n)return{start:i,end:a,...xe(x(e,i,a))};r=i+1}return null}function xe(e){let t=[],n=[],r=t,i=null,a=()=>{i&&=(r.push(i),null)},o=0;for(;o<e.length;){let t=e[o];if(!t)break;if(t.text===`==>`){a(),r=n,o+=1;continue}if(je(t.text)){a(),i={kind:t.text[0],buffer:t.text.slice(1,-1).trim().toLowerCase(),actionStart:t.start,actionEnd:t.end,pairs:[]},o+=1;continue}if(!i||t.text.startsWith(`!`)){o+=1;continue}let s=null;Me(t.text)&&e[o+1]&&e[o+2]&&(s=t.text,o+=1);let c=e[o],l=e[o+1];if(!c||!l||je(c.text)||c.text===`==>`)break;i.pairs.push({modifier:s,slot:c.text,value:l.text,slotStart:c.start,slotEnd:c.end,valueStart:l.start,valueEnd:l.end}),o+=2}return a(),{lhs:t,rhs:n}}function x(e,t,n){let r=[],i=t;for(;i<n;){let t=E(e,i);if(t==null||t>=n)break;if(i=t,e[i]===`(`||e[i]===`)`){i+=1;continue}let a=Ne(e,i);if(!a||a.end>n)break;r.push(a),i=a.end}return r}function Se(e,t){let n=null;for(let r of e)t.start>=r.actionStart&&(n=r);return n}function Ce(e,t,n){return e.kind===`+`?C(`${e.buffer} request`,e.pairs.map(e=>S(e,t.bindings))):e.kind===`-`?`${e.buffer} cleared`:e.kind===`?`?null:n&&!t.rhsApplied?C(e.buffer,e.pairs.filter(T).map(e=>S(e,t.bindings))):we(e.buffer,t.buffers[e.buffer]??null)}function we(e,t){let n=Object.entries(t??{}).map(([e,t])=>w(e,t));return n.length===0?`${e} is empty`:C(e,n)}function Te(e,t,n){if(!n)return`${e} is empty`;let r=Oe(n,t);return r==null?Ee(t):w(t,r)}function S(e,t){if(De(e.value))return Ee(e.slot);let n=Ae(e.value)?t[e.value.toLowerCase()]??e.value:e.value;return w(e.slot,n)}function C(e,t){return[e,...t].join(`
`)}function w(e,t){return`${e} = ${t}`}function Ee(e){return`${e} is absent`}function T(e){return e.slot.toLowerCase()!==`isa`&&!e.slot.startsWith(`!`)}function De(e){return e.toLowerCase()===`nil`}function Oe(e,t){let n=Object.keys(e).find(e=>e.toLowerCase()===t.toLowerCase());return n==null?void 0:e[n]}function ke(e,t){return e.find(e=>t>=e.start&&t<=e.end)??null}function Ae(e){return/^=[A-Za-z][\w-]*$/.test(e)}function je(e){return/^[+\-=?][A-Za-z][\w-]*\s*>$/.test(e)}function Me(e){return e===`-`||e===`<`||e===`>`||e===`<=`||e===`>=`}function Ne(e,t){if(t>=e.length||/[\s()"]/.test(e[t]??``))return null;let n=t+1;for(;n<e.length&&!/[\s()"]/.test(e[n]??``);)n+=1;return{text:e.slice(t,n),start:t,end:n}}function Pe(e,t){let n=0,r=t;for(;r<e.length;){let t=Fe(e,r);if(t==null)return-1;if(t!==r){r=t;continue}let i=e[r];if(i===`(`)n+=1;else if(i===`)`&&(--n,n===0))return r+1;r+=1}return-1}function E(e,t){let n=t;for(;n<e.length;){if(/\s/.test(e[n]??``)){n+=1;continue}let t=Fe(e,n);if(t==null)return null;if(t===n)return n;n=t}return n}function Fe(e,t){let n=e[t];if(n===`;`){let n=e.indexOf(`
`,t);return n<0?e.length:n}if(n===`#`&&e[t+1]===`|`){let n=e.indexOf(`|#`,t+2);return n<0?null:n+2}if(n!==`"`)return t;let r=t+1;for(;r<e.length&&e[r]!==`"`;)e[r]===`\\`&&(r+=1),r+=1;return r>=e.length?null:r+1}var Ie=`actr-unkernel`,Le=`actr.erofs`;function Re(e=`/`){return`${e.endsWith(`/`)?e:`${e}/`}${Ie}/${Le}`}function ze(e){if(!e.error)return e.result??[];let t=typeof e.error==`string`?e.error:e.error.message??JSON.stringify(e.error);throw Error(t)}function Be(e){return e?typeof e==`string`?e:e.message??JSON.stringify(e):``}var Ve=/(?<![\n\r])(?=\d+\.\d{3}\s)/g;function He(e){return e.replace(/\r\n?/g,`
`).replace(Ve,`
`).replace(/^\n+/,``).trimEnd()}function Ue(e){let t=e.trimEnd();return/\(\s*sgp\b[^)]*:trace-detail\s+high\b/i.test(t)?`${t}\n`:/\(\s*sgp\b[^)]*:trace-detail\b/i.test(t)?`${t.replace(/(\(\s*sgp\b[^)]*:trace-detail\s+)([^\s)]+)/i,`$1high`)}\n`:`${t}\n\n(sgp :trace-detail high)\n`}var D=new Map,We=1;function O(e,t=0){let n=Number(e);return Number.isFinite(n)?n:t}function k(e,t=``){return e==null?t:String(e)}function A(e){let t=k(e,`black`);return/^[#a-zA-Z0-9(),.%\s-]+$/.test(t)?t:`black`}function Ge(e,t){let n=e.get(t);return n||(n={id:We++,title:t,x:0,y:0,width:300,height:300,items:[]},e.set(t,n)),n}function j(e,t){let n=e.items.findIndex(e=>e.name===t.name);n>=0?e.items[n]=t:e.items.push(t)}function Ke(e,t){let n=k(t[0]);if(n===`check`||!n)return;if(n===`close`){e.delete(k(t[1]));return}let r=Ge(e,k(t[1],`Experiment`));if(n===`open`)r.x=O(t[2]),r.y=O(t[3]),r.width=O(t[4],300),r.height=O(t[5],300),r.items=[],r.attention=void 0,r.cursor=void 0;else if(n===`remove`){let e=k(t[2]);r.items=r.items.filter(t=>t.name!==e)}else n===`text`?j(r,{kind:`text`,name:k(t[2]),x:O(t[3]),y:O(t[4]),text:k(t[5]),color:A(t[6]),size:O(t[7],12)}):n===`button`?j(r,{kind:`button`,name:k(t[2]),x:O(t[3]),y:O(t[4]),width:O(t[5],75),height:O(t[6],20),text:k(t[7]),color:A(t[8])}):n===`line`?j(r,{kind:`line`,name:k(t[2]),x1:O(t[3]),y1:O(t[4]),x2:O(t[5]),y2:O(t[6]),color:A(t[7])}):n===`attention`?r.attention={x:O(t[3])-r.x,y:O(t[4])-r.y,color:A(t[5])}:n===`clearattention`?r.attention=void 0:n===`cursor`?r.cursor={x:O(t[3]),y:O(t[4]),color:A(t[5])}:n===`clearcursor`&&(r.cursor=void 0)}function qe(e,t){for(let n of t)Array.isArray(n)&&Ke(e,n)}function Je(e,t){return`<circle cx="${e.x}" cy="${e.y}" r="6" fill="none" stroke="${e.color}" stroke-width="2"><title>${t}</title></circle>`}function Ye(e){let t=e.items.filter(e=>e.kind===`line`).map(e=>`<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${e.color}" stroke-width="2"/>`);return e.attention&&t.push(Je(e.attention,`attention`)),e.cursor&&t.push(Je(e.cursor,`cursor`)),`<svg width="${e.width}" height="${e.height}" style="position:absolute;inset:0;pointer-events:none">${t.join(``)}</svg>${e.items.filter(e=>e.kind!==`line`).map(e=>e.kind===`text`?`<div style="position:absolute;left:${e.x}px;top:${e.y}px;color:${e.color};font-size:${e.size}px;line-height:1.2">${Xe(e.text)}</div>`:`<button type="button" style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.width}px;height:${e.height}px;background:${e.color};border:1px solid #666">${Xe(e.text)}</button>`).join(``)}`}function Xe(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`)}function Ze(e,t){e.style.position=`relative`,e.style.overflow=`hidden`,e.style.background=`white`,e.style.width=`${t.width}px`,e.style.height=`${t.height}px`,e.innerHTML=Ye(t)}function Qe(e,t,n){let r=D.get(t.id);if(r)return r;let i=n(t.title);i.dataset.expSlot=e,i.place(t.x,t.y),i.addEventListener(`floating-close`,mt);let a=i.querySelector(`.actr-exp-stage`);if(!(a instanceof HTMLElement))throw Error(`ACT-R experiment window has no stage`);ht();let o={slot:e,panel:i,stage:a};return D.set(t.id,o),o}function $e(e){e.dataset.expClosing=`1`,e.dispatchEvent(new CustomEvent(`floating-close`,{bubbles:!0}))}function et(e,t,n){let r=new Set;for(let e of t.values())r.add(e.id);for(let[t,n]of D)n.slot!==e||r.has(t)||($e(n.panel),D.delete(t));for(let r of t.values()){let t=Qe(e,r,n);t.panel.label=r.title,Ze(t.stage,r)}}function tt(e,t){typeof document<`u`&&Promise.all([re(()=>import(`./dist-CyOWMm0T.js`),__vite__mapDeps([0,1,2,3,4,5,6])),re(()=>import(`./lit-CU-L-7VB.js`),__vite__mapDeps([7,4,8,3]))]).then(([n,r])=>{et(e,t,e=>n.floatingPanelService.open({id:`actr-exp-${e}`,label:e,component:()=>r.html`<div class="actr-exp-stage"></div>`}))})}var nt=new Map,M=new Map,rt=!1;function N(e){let t=M.get(e);return t||(t={keys:[],dismissed:!1,waiting:!1,notify:null},M.set(e,t)),t}function it(e){let t=N(e);t.dismissed=!1,t.keys.length=0}function at(e,t){let n=N(e);if(!n.waiting||!t)return;n.keys.push(t);let r=n.notify;n.notify=null,r?.()}function ot(e){let t=N(e);t.dismissed=!0,at(e,`escape`)}function st(e,t){return e===`evaluate`&&t?.[0]===`process-events`}function ct(e){return e.metaKey||e.ctrlKey||e.altKey?null:e.key===` `?`space`:e.key===`Enter`?`return`:e.key.length===1?e.key.toLowerCase():null}function lt(e){return e.dismissed?(e.dismissed=!1,e.keys.length=0,[`escape`]):null}function ut(e,t){let n=N(e),r=lt(n);if(r)return Promise.resolve(r);let i=n.keys.splice(0);return i.length?Promise.resolve(i):(n.waiting=!0,new Promise(e=>{let r=()=>{i&&clearTimeout(i),n.notify=null,n.waiting=!1,e(lt(n)??n.keys.splice(0))},i=t>0?setTimeout(r,t):void 0;n.notify=r}))}function dt(){return[...M.entries()].filter(([,e])=>e.waiting).map(([e])=>e)}function ft(e){for(let t of e.composedPath())if(t instanceof HTMLElement&&t.dataset.expSlot)return t.dataset.expSlot;let t=dt();return t.length===1?t[0]:null}function pt(e){let t=ft(e);if(!t)return;let n=ct(e);n&&(e.preventDefault(),e.stopPropagation(),at(t,n))}function mt(e){let t=e.currentTarget;if(!(t instanceof HTMLElement)||t.dataset.expClosing)return;let n=t.dataset.expSlot;t.dataset.expClosing=`1`,n&&ot(n);for(let[e,n]of D)n.panel===t&&D.delete(e)}function ht(){rt||typeof document>`u`||(rt=!0,document.addEventListener(`keydown`,pt,!0))}function gt(e,t){if(!e||!t?.length)return;let n=nt.get(e);n||(n=new Map,nt.set(e,n)),t.some(e=>Array.isArray(e)&&e[0]===`open`)&&it(e),qe(n,t),tt(e,n)}var _t=t(`ACT-R`),vt=`actr.image`,yt=`ACT-R`,bt=4,P=6e5,xt=`Neurospace ACT-R commands ready`,St=/Server started on port (\d+)/;function F(e,t){_t.info(t),e?.(t)}function I(e,t){if(t.error)throw Error(`${e} failed: ${Be(t.error)}`)}function Ct(e,t){return new Promise((n,r)=>{let i=setTimeout(n,e);t?.addEventListener(`abort`,()=>{clearTimeout(i),r(Error(`ACT-R startup was cancelled`))},{once:!0})})}function wt(){return`${Date.now().toString(36)}${Math.random().toString(36).slice(2,8)}`}function Tt(e){let t=e?.[0];if(typeof t!=`string`)return t;try{return JSON.parse(t)}catch{return t}}function L(e){let t=St.exec(e);if(!t)return null;let n=Number(t[1]);return Number.isInteger(n)&&n>0?n:null}function Et(e){let t=[],n=null,r=new Set,i=()=>{if(n)for(;t.length>0;)n.emitConsole(t.shift()??``)},a=e=>{if(e){if(t.push(e),n)i();else for(let e of r)e()}};return Ot(e.stdout,a),Ot(e.stderr,a),{text:()=>t.join(``),subscribe(e){return r.add(e),()=>r.delete(e)},attach(e){n=e,i()}}}function Dt(e,t){let n=L(e.text());return n?Promise.resolve(n):new Promise((n,r)=>{let i=!1,a=()=>{},o=e=>{i||(i=!0,clearTimeout(s),a(),e())},s=setTimeout(()=>o(()=>r(Error(`ACT-R did not announce its port`))),P);t.exited.then(t=>{let i=L(e.text());if(i){o(()=>n(i));return}let a=t.code??t.signal??t.type;o(()=>r(Error(`SBCL exited before the dispatcher was ready (${t.type} ${a})`.trim())))}),a=e.subscribe(()=>{let t=L(e.text());t&&o(()=>n(t))});let c=L(e.text());c&&o(()=>n(c))})}async function Ot(e,t){let n=e.getReader(),r=new TextDecoder;try{for(;;){let{done:e,value:i}=await n.read();if(e)return;if(!(i instanceof Uint8Array)||i.length===0)continue;let a=r.decode(i,{stream:!0});a&&t(a)}}catch{}}var kt=class{constructor(e,t,n,r,i){this.version=``,this.listeners=new Set,this.batchEndListeners=new Set,this.consoleText=``,this.modelMount=null,this.operation=Promise.resolve(),this.disposed=!1,this.exitError=null,this.pendingCallbacks=[],this.id=e,this.name=t,this.machineId=n,this.guest=r,this.client=i,r.exited.then(e=>{if(this.disposed)return;let t=e.code??e.signal??e.type;this.exitError=Error(`ACT-R exited (${e.type} ${t})`)})}handleGuestCommand(e){if(e[0]===`neurospace-window`)return gt(this.id,[e[2]]),[!0]}onConsole(e){return this.listeners.add(e),()=>this.listeners.delete(e)}onBatchEnd(e){return this.batchEndListeners.add(e),()=>this.batchEndListeners.delete(e)}emitConsole(e){this.consoleText+=e;for(let t of this.listeners)t(e)}signalBatchEnd(){for(let e of this.batchEndListeners)e()}enqueue(e){let t=this.operation.then(e,e);return this.operation=t.then(()=>void 0,()=>void 0),t}ensureAlive(){if(this.disposed)throw Error(`ACT-R process ${this.id} is disposed`);if(this.exitError)throw this.exitError}async rpc(e,t){return this.ensureAlive(),this.client.request(e,t)}async loadAndRun(e,t={}){let n=t.seconds??10;return this.enqueue(async()=>{this.ensureAlive();try{F(t.onProgress,`Staging model (${e.length} chars)…`),await this.resetAndLoad(e),F(t.onProgress,`Running for ${n}s…`),I(`run`,await this.rpc(`evaluate`,[`run`,!1,n]));let r=(await this.rpc(`evaluate`,[`act-r-version`,!1])).result?.[0];return F(t.onProgress,`Done`),r==null?``:String(r)}finally{this.signalBatchEnd()}})}async loadModel(e){return this.enqueue(async()=>{this.ensureAlive();try{await this.resetAndLoad(Ue(e))}finally{this.signalBatchEnd()}})}async debugStep(e={}){let t=[...e.haltOn??[]];return this.enqueue(async()=>{this.ensureAlive();try{let e=[`ns-debug-step`,!1];t.length>0&&e.push(t);let n=await this.rpc(`evaluate`,e);return I(`debug-step`,n),fe(Tt(n.result))}finally{this.signalBatchEnd()}})}async resetAndLoad(e){let t=await this.stageModel(e),n=await this.rpc(`evaluate`,[`reset`,!1]);n.error&&_t.warn(`reset: ${Be(n.error)}`);let r=await this.rpc(`evaluate`,[`load-act-r-model`,!1,t]);return I(`load-model`,r),r}async stageModel(e){await this.modelMount?.unmount().catch(()=>void 0);let t=`/models/${this.id}-${wt()}`;return this.modelMount=await y.mount(this.machineId,t,{"model.lisp":e}),`${t}/model.lisp`}async evaluate(e,...t){return this.enqueue(async()=>{try{return await this.rpc(`evaluate`,[e,!1,...t])}finally{this.signalBatchEnd()}})}async call(e,t=[]){return this.enqueue(async()=>{try{if(e===`human-keys`)return await this.sendKeys(t);let n=ze(await this.rpc(e,t));return this.pendingCallbacks=this.client.takeCallbacks(),n}finally{this.signalBatchEnd()}})}async sendKeys(e){for(let t of e)I(`output-key`,await this.rpc(`evaluate`,[`output-key`,!1,t]));let t=ze(await this.rpc(`evaluate`,[`process-events`,!1]));return this.pendingCallbacks=this.client.takeCallbacks(),t}takeCallbacks(){let e=this.pendingCallbacks;return this.pendingCallbacks=[],e}waitForOutput(e){return this.consoleText.includes(e)?Promise.resolve():new Promise((t,n)=>{let r=!1,i=()=>{},a=e=>{r||(r=!0,clearTimeout(o),i(),e())},o=setTimeout(()=>{a(()=>n(Error(`Timed out waiting for ACT-R (${e})`)))},P);this.guest.exited.then(r=>{if(this.consoleText.includes(e)){a(()=>t());return}let i=r.code??r.signal??r.type,o=this.consoleText.trim().split(`
`).slice(-4).join(` `).trim();a(()=>n(Error(`ACT-R exited before it was ready (${r.type} ${i})${o?`: ${o}`:``}`.trim())))}),i=this.onConsole(()=>{this.consoleText.includes(e)&&a(()=>t())})})}async dispose(){this.disposed||(this.disposed=!0,await this.modelMount?.unmount().catch(()=>void 0),this.modelMount=null,await this.client.close().catch(()=>void 0),this.guest.kill(`TERM`),await this.guest.close().catch(()=>void 0),R.forgetProcess(this.id))}},At=class{constructor(){this.processes=new Map,this.processCounter=0,this.machineId=null,this.opening=null}listProcesses(){return[...this.processes.values()]}getProcess(e){return this.processes.get(e)}forgetProcess(e){this.processes.delete(e)}async createProcess(e){if(this.processes.size>=bt)throw Error(`ACT-R process limit reached (${bt}). Close a console before starting another.`);let t=e?.onProgress,n=await this.ensureMachine(t);this.processCounter+=1;let r=`p${this.processCounter}`,i=e?.name?.trim()||`ACT-R ${r}`;F(t,`Starting SBCL…`);let a=await y.spawn(n,`/opt/actr/actr-start.sh`,{user:`root`}),o=Et(a),s={current:null},c;try{let e=await Dt(o,a);F(t,`ACT-R dispatcher listening on ${e}`),c=await this.openDispatcher(n,e,a,t,e=>s.current?.handleGuestCommand(e))}catch(e){throw a.kill(`TERM`),await a.close().catch(()=>void 0),e}let l=new kt(r,i,n,a,c);s.current=l,o.attach(l),this.processes.set(r,l);try{F(t,`Waiting for ACT-R commands…`),await l.waitForOutput(xt),l.version=await this.readVersion(c)||`ready`}catch(e){throw await l.dispose(),e}return l.emitConsole(`ACT-R process ${r} ready (${l.version})\n`),_t.info(`dispatcher[${r}] ready (${l.version})`),l}async readVersion(e){let t=await e.request(`evaluate`,[`act-r-version`,!1]);I(`act-r-version`,t);let n=t.result?.[0];return n==null?``:String(n)}async openDispatcher(e,t,n,r,i){let a=Date.now()+P,o=`dispatcher not listening yet`,s=null;n.exited.then(e=>{s=Error(`SBCL exited before the dispatcher was ready (${e.type} ${e.code??``})`.trim())});let c=!1;for(;Date.now()<a;){if(s)throw s;try{let n=le(await y.connect(e,t,{timeout:2}),{onCommand:i});try{await this.installClientCommands(n)}catch(e){throw await n.close().catch(()=>void 0),e}return F(r,`ACT-R dispatcher connected`),n}catch(e){if(s)throw s;if(o=e instanceof Error?e.message:String(e),c||=(F(r,`Dispatcher on 127.0.0.1:${t} is not accepting connections (${o})`),!0),!jt(e)&&!o.startsWith(`SBCL exited`))throw e instanceof Error?e:Error(o);await Ct(500)}}throw Error(`ACT-R dispatcher did not accept a connection (${o})`)}async installClientCommands(e){I(`add window`,await e.request(`add`,[`neurospace-window`,`neurospace-window`,`Experiment window`,!0]))}async ensureMachine(e){if(this.machineId&&y.machine(this.machineId))return this.machineId;this.machineId=null,this.opening||=this.openMachine(e).finally(()=>{this.opening=null});let t=await this.opening;return this.machineId=t,t}async openMachine(e){await y.ready();let t=y.bootImage(vt);if(!t)throw Error(`ACT-R boot image is not registered`);if(!await Mt(t.url))throw Error(`ACT-R boot image not found at ${t.url} — run npm run unkernel:build-image in extension-actr`);let n=y.machines().find(e=>e.image===`actr.image`)??await y.create(yt,`actr.image`);if(y.machine(n.id)?.state===`running`)return n.id;F(e,`Booting ACT-R Linux…`);let r=()=>{let t=y.machine(n.id);t?.progress&&F(e,t.progress)};y.addChangeListener(r);try{await y.start(n.id)}finally{y.removeChangeListener(r)}let i=y.machine(n.id);if(i?.state!==`running`)throw Error(i?.error||`ACT-R Linux did not start`);return n.id}};function jt(e){if(!(e instanceof Error))return!1;let t=e.code;return t===`ECONNREFUSED`||t===`ETIMEDOUT`||t===`EAGAIN`||t===`ENODEV`}async function Mt(e){try{let t=await fetch(e,{headers:{Range:`bytes=0-0`}});return t.ok||t.status===206}catch{return!1}}var R=new At;function Nt(){let e=Re(`/neurospace/`),t=new URL(e,window.location.href).href;y.registerBootImage({name:vt,label:`ACT-R`,url:t,hardware:{initialMiB:1024,maxMiB:2048,cpus:2}})}u.registerContribution(ie,{name:`actr-lisp`,label:`ACT-R Lisp`,extensions:[`.lisp`],aliases:[`ACT-R`,`actr-lisp`,`ACT-R Lisp`],conf:{comments:{lineComment:`;;`,blockComment:[`#|`,`|#`]},brackets:[[`(`,`)`],[`[`,`]`]],autoClosingPairs:[{open:`[`,close:`]`},{open:`(`,close:`)`},{open:`"`,close:`"`}],surroundingPairs:[{open:`[`,close:`]`},{open:`(`,close:`)`},{open:`"`,close:`"`}]},language:{defaultToken:``,ignoreCase:!0,tokenPostfix:`.actr`,brackets:[{open:`(`,close:`)`,token:`delimiter.parenthesis`},{open:`[`,close:`]`,token:`delimiter.square`}],modelForms:`clear-all.define-model.sgp.sgp-fct.chunk-type.add-dm.add-dm-fct.define-chunks.define-chunks-fct.goal-focus.goal-focus-fct.p.pp.pp-fct.spp.spp-fct.sdm.sdm-fct.sdp.sdp-fct.dm.dm-fct.set-similarities.set-all-base-levels.set-base-levels.set-visloc-default.set-buffer-chunk.mod-chunk-fct.mod-focus-fct.buffer-read.clear-buffer.declare-buffer-usage.extend-possible-slots.install-device.open-exp-window.close-exp-window.clear-exp-window.add-text-to-exp-window.add-button-to-exp-window.add-line-to-exp-window.remove-items-from-exp-window.modify-line-for-exp-window.start-hand-at-mouse.new-digit-sound.new-tone-sound.run.run-full-time.run-until-condition.run-n-events.reset.reload.model-output.command-output.print-warning.no-output.hide-act-r-output.show-act-r-output.start-echoing-act-r-output.stop-echoing-act-r-output.act-r-random.act-r-noise.mp-time.mp-time-ms.get-time.schedule-event.schedule-event-relative.schedule-event-now.schedule-break.schedule-break-relative.load-act-r-model.add-act-r-command.remove-act-r-command.evaluate-act-r-command.call-act-r-command.monitor-act-r-command.remove-act-r-command-monitor.permute-list.mean-deviation.correlation.visible-virtuals-available`.split(`.`),productionKeywords:[`isa`,`cmd`,`state`,`buffer`,`module`,`request`,`error`,`busy`,`free`,`full`,`empty`,`requested`,`unrequested`],lispSpecials:`defun.defmacro.defvar.defparameter.defstruct.defpackage.in-package.lambda.let.let*.flet.labels.progn.prog1.prog2.if.when.unless.cond.case.ecase.and.or.not.quote.setf.setq.psetf.incf.decf.push.pushnew.pop.dolist.dotimes.do.do*.loop.return.return-from.block.catch.throw.unwind-protect.handler-case.handler-bind.ignore-errors.eval-when.declare.the.values.multiple-value-bind.multiple-value-list.destructuring-bind.with-open-file.format.print.princ.prin1.terpri.fresh-line.warn.error.load.require.provide.funcall.apply.mapcar.mapcan.maplist.reduce.find.find-if.position.member.assoc.remove.remove-if.remove-if-not.delete.sort.append.nconc.cons.list.list*.length.nth.first.second.third.rest.car.cdr.caar.cadr.cdar.cddr.last.butlast.reverse.nreverse.subseq.copy-list.null.atom.consp.listp.symbolp.numberp.stringp.functionp.eq.eql.equal.equalp.string-equal.string=.string-upcase.string-downcase.concatenate.make-array.make-hash-table.make-list.aref.gethash.remhash.setf.getf.intern.gensym.read.read-from-string.read-line.write-to-string.princ-to-string.parse-integer.floor.ceiling.truncate.round.mod.rem.abs.min.max.sqrt.exp.log.random.zerop.plusp.minusp.evenp.oddp.t.nil`.split(`.`),tokenizer:{root:[{include:`@whitespace`},{include:`@strings`},[/==>/,`keyword.operator`],[/![a-zA-Z][\w\-]*!/,`keyword.operator`],[/[+\-=?][a-zA-Z][\w\-]*\s*>/,`type`],[/=[a-zA-Z][\w\-]*/,`variable`],[/#\\./,`constant.character`],[/#(?:[xXoObB][0-9a-fA-F]+|[\\+-=<>'"&#]\S*)/,`constant.character`],[/\*[^\s(*][^*\s()]*\*/,`variable.predefined`],[/:[a-zA-Z][\w+\-<>/*&=.?!$%:@\[\]^{}~#|]*/,`keyword.constant`],[/(?<=^|[\s()])(?:nil|t)(?=$|[\s()])/,`constant.language`],[/(?:0[xX][0-9a-fA-F]+)|(?:\d+\.\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|\d+(?:[eE][+-]?\d+)?/,`number`],[/[a-zA-Z*][\w+\-<>/*&=.?!$%@^{}~|]*/,{cases:{"@modelForms":`keyword`,"@productionKeywords":`keyword`,"@lispSpecials":`keyword`,"@default":`identifier`}}]],whitespace:[[/[ \t\r\n]+/,`white`],[/#\|/,`comment`,`@blockComment`],[/;.*$/,`comment`]],blockComment:[[/[^|#]+/,`comment`],[/\|#/,`comment`,`@pop`],[/[\|#]/,`comment`]],strings:[[/"/,`string`,`@stringBody`]],stringBody:[[/\\./,`string.escape`],[/"/,`string`,`@pop`],[/[^\\"]+/,`string`]]}}});var z=new Map,B=new Map,V=new Map,Pt=new Map,Ft=`ACTR_BIND_ID`;function It(e,t){z.set(e,t)}function Lt(e,t){let n=t.then(t=>(It(e,t),t),t=>{throw B.delete(e),t});B.set(e,n)}async function Rt(e){let t=z.get(e);if(t)return z.delete(e),B.delete(e),t;let n=B.get(e);if(!n)throw Error(`ACT-R process did not register with the console`);let r=await n;return z.delete(e),B.delete(e),r}function zt(e,t){V.set(e,t),Pt.set(t.id,e)}function Bt(e){let t=V.get(e);return V.delete(e),t&&Pt.delete(t.id),t}var Vt=`actrRequest`,H=`actrResponse`;function Ht(e){if(!e||typeof e!=`object`)return!1;let t=e;return t.type===`actrRequest`&&typeof t.id==`string`&&!!t.payload}function Ut(e){if(e.payload.method!==`evaluate`)return;let t=e.payload.params??[];if(t[0]!==`load-act-r-model`)return;let n=t[2];return typeof n==`string`&&n.trim()?n.trim():void 0}function Wt(e){return e.replace(/[;:]/g,`/`)}async function Gt(e,t,n=[]){if(!t)throw Error(`ACT-R dispatch requires a method`);return e.call(t,n)}async function Kt(e,t){try{let n=await Gt(e,t.payload.method,t.payload.params??[]),r=e.takeCallbacks?.()??[];return{id:t.id,type:H,payload:r.length?{result:n,callbacks:r}:{result:n}}}catch(e){let n=e instanceof Error?e.message:String(e);return{id:t.id,type:H,payload:{error:n}}}}function qt(){return`
if (!globalThis.__actrBridge) {
  globalThis.__actrBridge = true;
  const previous = globalThis.onmessage;
  const waiters = new Map();
  let sequence = 0;
  globalThis.onmessage = (event) => {
    const data = event.data;
    if (data && data.type === ${JSON.stringify(H)}) {
      const waiter = waiters.get(data.id);
      if (!waiter) return;
      waiters.delete(data.id);
      if (data.payload && data.payload.error) waiter.reject(new Error(data.payload.error));
      else waiter.resolve({
        result: (data.payload && data.payload.result) || [],
        callbacks: (data.payload && data.payload.callbacks) || [],
      });
      return;
    }
    if (previous) previous.call(globalThis, event);
  };
  globalThis.actrDispatch = (method, params) => new Promise((resolve, reject) => {
    const id = 'actr-' + (++sequence);
    waiters.set(id, { resolve, reject });
    globalThis.postMessage({
      id,
      type: ${JSON.stringify(Vt)},
      payload: { method: String(method), params },
    });
  });
}
`}var Jt=`terminal.actr`,Yt=`ACT-R> `;function U(e){return e.replace(/\r\n/g,`
`).replace(/\n/g,`\r
`)}function Xt(e){return/^-?\d+(\.\d+)?$/.test(e)?Number(e):e}function Zt(e){let t=e.trim();if(!t)return null;t.startsWith(`(`)&&t.endsWith(`)`)&&(t=t.slice(1,-1).trim());let n=t.split(/\s+/).filter(Boolean);if(n.length===0)return null;let[r,...i]=n;return{command:r,args:i.map(Xt)}}function Qt(e){return e.error?`\x1b[31m${typeof e.error==`string`?e.error:e.error.message??JSON.stringify(e.error)}\x1b[0m\r\n`:e.result==null||e.result.length===0?``:`${JSON.stringify(e.result)}\r\n`}var $t=class e{constructor(e,t){this.writeCallbacks=new Set,this.process=null,this.busy=!1,this.atLineStart=!0,this.pendingOutput=``,this.liveOutputSeen=!1,this.consoleCarry=``,this.bootPromise=null,this.closed=!1,this.bindId=e,this.label=t,this.lineInput=new oe(e=>this.emit(e))}static create(t){let n=t?.env?.ACTR_BIND_ID??crypto.randomUUID(),r=t?.name?.trim()||`ACT-R`,i=new e(n,r);return Lt(n,i.startBoot()),i}startBoot(){return this.bootPromise||=(async()=>{this.emit(`Starting ACT-R runtime…\r
`),this.emit(`Boot progress will appear here while the console loads.\r
\r
`);let e=await R.createProcess({name:this.label,onProgress:e=>{this.emit(`${U(e)}\r\n`)}});if(this.closed)throw await e.dispose(),Error(`ACT-R console was closed during startup`);return this.process=e,this.attachProcess(e),this.emit(`\r\nACT-R console ready (${e.version||`ready`}). `),this.emit(`Type commands (e.g. run 10, reset) or use Run in the editor.\r
`),this.emitPrompt(),e})(),this.bootPromise}attachProcess(e){this.unsubConsole?.(),this.unsubBatchEnd?.(),this.unsubConsole=e.onConsole(e=>this.emitConsoleChunk(e)),this.unsubBatchEnd=e.onBatchEnd(()=>{this.busy||this.emitPrompt()})}onDidWrite(e){return this.writeCallbacks.add(e),this.pendingOutput&&(e(this.pendingOutput),this.pendingOutput=``,this.liveOutputSeen=!0),()=>this.writeCallbacks.delete(e)}emit(e){if(e){if(this.writeCallbacks.size===0)this.pendingOutput+=e;else{for(let t of this.writeCallbacks)t(e);this.liveOutputSeen=!0}this.atLineStart=/[\r\n]$/.test(e)}}emitPrompt(){this.atLineStart||this.emit(`\r
`),this.emit(Yt)}emitConsoleChunk(e){let t=He(this.consoleCarry+e),n=t.lastIndexOf(`
`);if(n>=0&&n<t.length-1&&!/^\d+\.\d{3}\s/.test(t.slice(n+1))){this.consoleCarry=t.slice(n+1);let e=t.slice(0,n+1);e&&this.emit(U(e))}else this.consoleCarry=``,t&&this.emit(U(t.endsWith(`
`)?t:`${t}\n`))}async open(){this.startBoot(),!this.liveOutputSeen&&this.pendingOutput===``&&this.emit(`Starting ACT-R runtime…\r
`)}async close(){this.closed=!0,this.unsubConsole?.(),this.unsubConsole=void 0,this.unsubBatchEnd?.(),this.unsubBatchEnd=void 0,this.lineInput.reset();let e=this.process;if(this.process=null,e)await e.dispose();else if(this.bootPromise)try{await(await this.bootPromise).dispose()}catch{}}setDimensions(e){}handleInput(e){if(this.busy||this.closed||!this.process)return;let t=this.lineInput.feed(e);t!==null&&this.runLine(t)}async runLine(e){if(!this.process){this.emitPrompt();return}let t=Zt(e);if(!t)this.emitPrompt();else{this.busy=!0;try{let e=Qt(await this.process.evaluate(t.command,...t.args));e&&this.emit(e)}catch(e){let t=e instanceof Error?e.message:String(e);this.emit(`\x1b[31m${t}\x1b[0m\r\n`)}finally{this.busy=!1,this.emitPrompt()}}}};ae({id:Jt,label:`ACT-R`,icon:`brain`,hidden:!0,persist:!1,create:async e=>$t.create(e)});async function en(e,t){let n=crypto.randomUUID(),r=await _.createTerminal({profileId:Jt,name:e,env:{[Ft]:n}});if(!r)throw Error(`Failed to create ACT-R terminal`);r.show(!0),t?.(r);let i=await Rt(n);return zt(r.id,i),r.show(!0),{terminal:r,process:i}}function tn(e){return R.getProcess(e.id)===e}async function nn(t){let r=Wt(t);if(!r)throw Error(`Tutorial model not found: ${t}`);let i=await e.getWorkspace();if(!i)throw Error(`No workspace selected`);let a=await i.getResource(r);if(!a||!(a instanceof n))throw Error(`Tutorial model not found: ${r}`);let o=await a.getContents();if(typeof o!=`string`)throw Error(`Tutorial model is not text: ${r}`);return o}var W=`actr-debug-production`,G=`actr-debug-tooltip`,rn=`
  .${W} {
    background-color: rgba(201, 162, 39, 0.28);
    border-radius: 2px;
  }
`,an=`
  .${G} {
    position: fixed;
    inset: auto;
    margin: 0;
    width: max-content;
    max-width: 24rem;
    padding: 4px 8px;
    background: #252526;
    color: #f3f3f3;
    border: 1px solid #454545;
    border-radius: 4px;
    font: 12px/1.45 ui-monospace, monospace;
    white-space: pre-wrap;
    pointer-events: none;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
  }
`,K=new Map,q=new WeakMap,J=new WeakMap;function on(e,t){K.set(e,t)}function sn(e){K.delete(e)}function cn(e,t){let n=e.getDomNode()?.getRootNode();mn(n instanceof ShadowRoot?n:document.head,W,rn),dn(e),Y(J.get(e));let r=un(e),i=e.getModel(),a=t?.production??null,o=t?ve(t):null,s=i&&a&&o?_e(i.getValue(),a,o):null;if(!i||!s){r.set([]);return}let c=i.getPositionAt(s.start),l=i.getPositionAt(s.end),u={startLineNumber:c.lineNumber,startColumn:c.column,endLineNumber:l.lineNumber,endColumn:l.column};r.set([{range:u,options:{inlineClassName:W,overviewRuler:{color:`#c9a227`,position:2}}}]),e.revealRangeInCenterIfOutsideViewport(u)}function ln(e){q.get(e)?.set([]),q.delete(e),Y(J.get(e))}function un(e){let t=q.get(e);if(t)return t;let n=e.createDecorationsCollection();return q.set(e,n),n}function dn(e){if(J.has(e))return;mn(document.head,G,an);let t=document.createElement(`div`);t.className=G,t.popover=`manual`,document.body.appendChild(t),J.set(e,t);let n=()=>Y(t),r=e.getDomNode();r?.addEventListener(`mouseleave`,n),e.onMouseMove(n=>fn(e,t,n)),e.onDidDispose(()=>{r?.removeEventListener(`mouseleave`,n),t.remove(),J.delete(e)})}function fn(e,t,n){let r=e.getModel(),i=n.target.position,a=r?K.get(r.uri.toString()):void 0,o=r&&i&&a?ye(r.getValue(),r.getOffsetAt(i),a):null;if(!o){Y(t);return}let{clientX:s,clientY:c}=n.event.browserEvent;pn(t,o,s,c)}function pn(e,t,n,r){e.textContent=t,e.matches(`:popover-open`)||e.showPopover();let{offsetWidth:i,offsetHeight:a}=e,o=r-a-8,s=o<8?r+18:o,c=n+12+i>window.innerWidth-8?Math.max(8,n-i-12):n+12;e.style.left=`${c}px`,e.style.top=`${s}px`}function Y(e){e?.matches(`:popover-open`)&&e.hidePopover()}function mn(e,t,n){if(e.querySelector(`#${t}`))return;let r=document.createElement(`style`);r.id=t,r.textContent=n,e.appendChild(r)}var hn=`actr`,gn=(e,t)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" style="color: ${e}">${t}</svg>`,_n={run:gn(`var(--wa-color-green-50, #89d185)`,`<path fill="currentColor" d="M4 2.5v11l9.5-5.5z"/>`),"step-over":gn(`var(--wa-color-blue-50, #75beff)`,`<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M2.5 9a5.5 5.5 0 0 1 10.5-2.3M13.5 2.75v4h-4"/><circle fill="currentColor" cx="8" cy="12.5" r="1.75"/>`),stop:gn(`var(--wa-color-red-50, #f48771)`,`<rect fill="currentColor" x="3" y="3" width="10" height="10" rx="1"/>`)};o(hn,{resolver:e=>`data:image/svg+xml,${encodeURIComponent(_n[e]??``)}`});var X=e=>`${hn} ${e}`,vn=`actr-editor`,Z={run:`actr_run`,step:`actr_step`,stop:`actr_stop`},Q=class extends i{constructor(...e){super(...e),this.loading=!1,this.running=!1,this.stepping=!1,this.debugging=!1,this.debugDone=!1,this.actrConnecting=!1,this.actrConnected=!1,this.actrVersion=``,this.haltOnEvents=he,this.boundTerminalId=null,this.boundProcess=null,this.widgetRef=te(),this.debugView=null,this.isEditor=!0,this.scrollMode=`native`,this.onContentChange=()=>{this.markDirty(!0),this.debugging&&this.showDebugView()},this.onConnect=async()=>{if(!(this.actrConnecting||this.actrConnected||this.language!==`actr-lisp`)){this.actrConnecting=!0;try{await this.ensureConsole()}catch(e){let t=e instanceof Error?e.message:String(e);l(t),this.disposeBoundConsole()}finally{this.actrConnecting=!1}}},this.onHaltEventSelect=e=>{e.preventDefault();let t=e.detail?.item;if(!t)return;let n=t.value;if(!n||!me.some(e=>e.id===n))return;let r=new Set(this.haltOnEvents);t.checked?r.add(n):r.delete(n),this.haltOnEvents=r}}doBeforeUI(){this.watch(s,()=>{s.get()===this&&this.revealBoundConsole()}),this.unsubTerminalClosed=_.onDidCloseTerminal(e=>{e.id===this.boundTerminalId&&this.clearBinding()})}disconnectedCallback(){this.unsubTerminalClosed?.(),this.unsubTerminalClosed=void 0,super.disconnectedCallback()}async doInitUI(){this.loading=!0,this.error=void 0,this.initialContent=void 0,this.uri=void 0;try{let e=this.input?.data;if(!(e instanceof n))throw Error(`No file input available`);let t=await e.getContents(),r=typeof t==`string`?t:new TextDecoder().decode(t);this.initialContent=r,this.uri=e.getWorkspacePath()}catch(e){this.error=e instanceof Error?e.message:String(e)}finally{this.loading=!1}}save(){let e=this.input?.data;if(!(e instanceof n))return;let t=this.widgetRef.value?.getContent?.()??``;e.saveContents(t),this.markDirty(!1)}get language(){return this.uri?.toLowerCase().endsWith(`.lisp`)?`actr-lisp`:`plaintext`}get modelLabel(){let e=this.input?.data;if(e instanceof n){let t=e.getName().trim();if(t)return t}return`ACT-R`}get canRun(){return this.actrConnected&&this.language===`actr-lisp`&&!this.running&&!this.stepping&&!this.debugging&&!this.loading&&!this.actrConnecting}get canStep(){return this.actrConnected&&this.language===`actr-lisp`&&!this.running&&!this.stepping&&!this.debugDone&&!this.loading&&!this.actrConnecting}get canStop(){return this.debugging&&!this.stepping&&!this.running}clearBinding(){this.boundTerminalId&&Bt(this.boundTerminalId),this.boundTerminalId=null,this.boundProcess=null,this.actrConnected=!1,this.actrVersion=``,this.actrConnecting=!1,this.endDebugSession(),this.requestUpdate()}disposeBoundConsole(){let e=this.boundTerminalId;if(!e)return;let t=_.getTerminals().find(t=>t.id===e);this.clearBinding(),t?.dispose()}async revealBoundConsole(){this.boundTerminalId&&_.getTerminals().find(e=>e.id===this.boundTerminalId)?.show(!0)}async ensureConsole(){if(this.boundTerminalId&&this.boundProcess&&this.actrConnected){let e=_.getTerminals().find(e=>e.id===this.boundTerminalId);if(e)return e.show(!0),{terminal:e,process:this.boundProcess};this.clearBinding()}let e=await en(this.modelLabel,e=>{this.boundTerminalId=e.id});return this.boundTerminalId=e.terminal.id,this.boundProcess=e.process,this.actrConnected=!0,this.actrVersion=e.process.version||`ready`,e}async run(){if(!this.canRun||!this.boundProcess)return;let e=this.editorSource();if(!e.trim())l(`Nothing to run`);else{this.running=!0;try{let{terminal:t,process:n}=await this.ensureConsole();t.clear?.();let r=await n.loadAndRun(e,{seconds:10});r&&(this.actrVersion=r),t.show(!0)}catch(e){let t=e instanceof Error?e.message:String(e);l(t)}finally{this.running=!1}}}async step(){if(!this.canStep||!this.boundProcess)return;let e=this.editorSource();if(!e.trim())l(`Nothing to step`);else{this.stepping=!0;try{let{terminal:t,process:n}=await this.ensureConsole();this.debugging||(t.clear?.(),await n.loadModel(e),this.debugging=!0,this.debugView=null);let r=await n.debugStep({haltOn:this.haltOnEvents});this.debugDone=r.done,this.debugView=ge(this.debugView,r,this.editorSource()),this.showDebugView(),t.show(!0)}catch(e){let t=e instanceof Error?e.message:String(e);l(t),this.endDebugSession()}finally{this.stepping=!1}}}stop(){this.canStop&&this.endDebugSession()}editorSource(){return this.widgetRef.value?.getContent?.()??this.initialContent??``}showDebugView(){let e=this.widgetRef.value?.getEditor(),t=this.widgetRef.value?.getModel()?.uri.toString();e&&t&&this.debugView&&(on(t,this.debugView),cn(e,this.debugView))}endDebugSession(){let e=this.widgetRef.value?.getEditor(),t=this.widgetRef.value?.getModel()?.uri.toString();t&&sn(t),e&&ln(e),this.debugView=null,this.debugging=!1,this.debugDone=!1}renderToolbar(){if(this.language!==`actr-lisp`)return p`
        <span class="toolbar-note">Run is only available for .lisp ACT-R models</span>
      `;let e=this.actrConnecting?`Connecting to ACT-R…`:this.actrConnected?`ACT-R Connected`:`ACT-R Disconnected — Click to connect`,t=this.actrConnecting?`Connecting...`:this.actrConnected&&this.actrVersion?`ACT-R ${this.actrVersion}`:`Not connected`,n=this.actrConnected?`var(--wa-color-green-40)`:this.actrConnecting?`var(--wa-color-warning-500)`:`var(--wa-color-red-40)`;return p`
      <wa-button
        appearance="plain"
        size="s"
        style=${f({display:`flex`,alignItems:`center`,gap:`0.5rem`})}
        ?disabled=${this.actrConnecting}
        title=${e}
        @click=${this.onConnect}
      >
        <wa-icon name="circle" label="ACT-R status" style=${f({color:n})}></wa-icon>
        ${t}
      </wa-button>
      <docks-command
        cmd=${Z.run}
        icon=${X(`run`)}
        ?disabled=${!this.canRun}
        title="Load model into the attached ACT-R console and run for 10s"
      >${this.running?`Running…`:`Run`}</docks-command>
      <docks-command
        cmd=${Z.step}
        icon=${X(`step-over`)}
        ?disabled=${!this.canStep}
        title=${this.stepTitle()}
      >${this.stepping?`Stepping…`:`Step`}</docks-command>
      <docks-command
        cmd=${Z.stop}
        icon=${X(`stop`)}
        ?disabled=${!this.canStop}
        title="Leave the step session and clear the highlight"
      >Stop</docks-command>
      <wa-dropdown
        style=${f({alignSelf:`center`})}
        @wa-select=${this.onHaltEventSelect}
      >
        <wa-button
          slot="trigger"
          appearance="plain"
          size="s"
          with-caret
          ?disabled=${this.stepping||this.running}
          title="Choose which ACT-R events Step should halt on"
        >
          Halt on
        </wa-button>
        ${me.map(e=>p`
            <wa-dropdown-item
              type="checkbox"
              value=${e.id}
              ?checked=${this.haltOnEvents.has(e.id)}
            >
              <span style=${f({display:`flex`,flexDirection:`column`,gap:`0.15em`})}>
                <span>${e.label}</span>
                <span
                  style=${f({fontSize:`var(--wa-font-size-2xs, 0.6875rem)`,lineHeight:`1.3`,color:`var(--wa-color-text-quiet)`,fontWeight:`normal`})}
                >
                  ${e.description}
                </span>
              </span>
            </wa-dropdown-item>
          `)}
      </wa-dropdown>
    `}stepTitle(){return this.debugDone?`The model has finished. Stop to load it again.`:this.haltOnEvents.size===0?this.debugging?`Run the next scheduled event`:`Load the model and run one scheduled event`:this.haltOnEvents.size===1&&this.haltOnEvents.has(`PRODUCTION-SELECTED`)?this.debugging?`Run until the next production is selected`:`Load the model and run until the first production is selected`:this.debugging?`Run until the next selected event type`:`Load the model and run until the first selected event type`}doClose(){this.endDebugSession(),this.disposeBoundConsole(),this.widgetRef.value?.dispose?.()}renderContent(){return this.error?p`<div class="state state-error">${this.error}</div>`:this.loading?p`<div class="state state-loading"><wa-spinner></wa-spinner></div>`:this.initialContent===void 0?p`<div class="editor-placeholder"></div>`:p`
      <div class="editor-container">
        <docks-monaco-widget
          .value=${this.initialContent}
          .uri=${this.uri}
          language=${this.language}
          @content-change=${this.onContentChange}
          ${ne(this.widgetRef)}
        ></docks-monaco-widget>
      </div>
    `}static{this.styles=ee`
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 0;
    }

    :host .part-shell {
      flex: 1;
      min-height: 0;
    }

    :host .part-content-inner {
      height: 100%;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    .editor-container {
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }

    .editor-container docks-monaco-widget {
      display: block;
      height: 100%;
      width: 100%;
    }

    .editor-placeholder {
      flex: 1;
      min-height: 0;
    }

    .state {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--wa-space-m, 1rem);
      box-sizing: border-box;
    }

    .state-error {
      color: var(--wa-color-danger-fill-loud);
    }

    .toolbar-note {
      margin-left: 0.5rem;
      font-size: 0.75rem;
      color: var(--wa-color-text-quiet, #aaa);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 28rem;
    }
  `}};a([m({attribute:!1})],Q.prototype,`input`,void 0),a([g()],Q.prototype,`loading`,void 0),a([g()],Q.prototype,`error`,void 0),a([g()],Q.prototype,`initialContent`,void 0),a([g()],Q.prototype,`uri`,void 0),a([g()],Q.prototype,`running`,void 0),a([g()],Q.prototype,`stepping`,void 0),a([g()],Q.prototype,`debugging`,void 0),a([g()],Q.prototype,`debugDone`,void 0),a([g()],Q.prototype,`actrConnecting`,void 0),a([g()],Q.prototype,`actrConnected`,void 0),a([g()],Q.prototype,`actrVersion`,void 0),a([g()],Q.prototype,`haltOnEvents`,void 0),a([g()],Q.prototype,`boundTerminalId`,void 0),Q=a([h(`ns-actr-editor`)],Q);function yn(){let e=s.get();return e instanceof Q?e:null}var bn=[{id:Z.run,name:`ACT-R: Run`,description:`Load the active ACT-R model into its console and run it for 10s`,icon:X(`run`),keyBinding:`CTRL+F5`,enabled:e=>e.canRun,execute:e=>e.run()},{id:Z.step,name:`ACT-R: Step`,description:`Run the next scheduled event of the active ACT-R model`,icon:X(`step-over`),keyBinding:`F10`,enabled:e=>e.canStep,execute:e=>e.step()},{id:Z.stop,name:`ACT-R: Stop`,description:`Leave the step session of the active ACT-R model`,icon:X(`stop`),keyBinding:`SHIFT+F5`,enabled:e=>e.canStop,execute:e=>e.stop()}];for(let{enabled:e,execute:t,...n}of bn)r({command:n,handler:{canExecute:()=>{let t=yn();return t!==null&&e(t)},execute:()=>{let e=yn();return e?t(e):void 0}}});d({name:`attribution.act-r`,label:`ACT-R`,component:()=>p`
    <p>
      Tutorial content and models are from the
      <a href="https://act-r.psy.cmu.edu/software/" target="_blank" rel="noopener noreferrer"
        >ACT-R 7 software</a
      >
      distributed by the ACT-R Research Group, Carnegie Mellon University.
    </p>
  `}),se({label:`ACT-R`,icon:`brain`,contributionId:`actr.tutorial`,items:[{label:`Tutorial archive`,icon:`file-zipper`,contributionId:`actr.tutorial.archive`,items:[{label:`ACT-R 7 tutorial (zip)`,icon:`file-arrow-down`,state:{url:`https://act-r.psy.cmu.edu/actr7.x/units.zip`,filename:`units.zip`,openInNewTab:!0}}]}]});var xn=`"""Tutorial ACT-R client for the calls the unit notebooks and task scripts make.

The host installs a dispatcher with set_dispatcher. It receives the remote
method and its parameter list, and returns the JSON-RPC result list. Importing
this module does not open a connection.
"""

_send = None
_model = False
_commands = {}

_MISSING = "Could not start ACT-R connection."


def set_dispatcher(send):
    global _send
    _send = send


def handle_command(name, model, params):
    command = _commands.get(name)
    if command is None:
        raise KeyError(name)

    global _model
    previous = _model
    _model = model
    try:
        if params is None:
            return command()
        return command(*params)
    finally:
        _model = previous


def _normalize(value):
    """Pyodide 0.29 maps JavaScript null to jsnull, which is not None."""
    if value is None or type(value).__name__ == "JsNull":
        return None
    if isinstance(value, list):
        return [_normalize(item) for item in value]
    if isinstance(value, dict):
        return {key: _normalize(item) for key, item in value.items()}
    return value


def _apply_callbacks(callbacks):
    for item in callbacks or []:
        if not item:
            continue
        name = item[0]
        args = list(item[1]) if len(item) > 1 and item[1] is not None else []
        model = args[0] if args else None
        try:
            handle_command(name, model, args)
        except Exception as exc:
            print(exc)


def _command_result(result):
    """A host reply is either the result list or {result, callbacks}."""
    result = _normalize(result)
    if isinstance(result, dict) and "result" in result:
        _apply_callbacks(result.get("callbacks"))
        value = result.get("result")
        return [] if value is None else value
    return result


def _rpc(method, *params):
    if _send is None:
        return [False, _MISSING]
    try:
        result = _normalize(_command_result(_send(method, list(params))))
    except Exception as exc:
        return [False, str(exc)]
    if result is None:
        return [True]
    if isinstance(result, list):
        return [True, *result]
    return [True, result]


def _report(response):
    for item in response[1:]:
        print(item)
    return False


def _evaluate(command, *params):
    response = _rpc("evaluate", command, _model, *params)
    if response[0]:
        return response[1:]
    print("Error evaluating", command, ": ", end="")
    return _report(response)


def _single(command, *params):
    result = _evaluate(command, *params)
    if not result:
        return False
    return result[0]


def _options(values):
    return [[key, value] for key, value in values]


def reset():
    return _single("reset")


def reload(compile=False):
    return _single("reload", compile)


def run(time, real_time=False):
    return _evaluate("run", time, real_time)


def run_full_time(time, real_time=False):
    return _evaluate("run-full-time", time, real_time)


def buffer_chunk(*params):
    return _single("buffer-chunk", *params)


def whynot(*params):
    return _single("whynot", *params)


def whynot_dm(*params):
    return _single("whynot-dm", *params)


def pdisable(*params):
    return _single("pdisable", *params)


def load_act_r_model(path):
    return _single("load-act-r-model", path)


def goal_focus(goal=None):
    return _single("goal-focus", goal)


def clear_exp_window(win=None):
    return _single("clear-exp-window", win)


def open_exp_window(title, visible=True, width=300, height=300, x=300, y=300):
    return _single(
        "open-exp-window",
        title,
        _options((
            ("visible", visible),
            ("width", width),
            ("height", height),
            ("x", x),
            ("y", y),
        )),
    )


def add_text_to_exp_window(window, text, x=0, y=0, color="black", height=20, width=75, font_size=12):
    return _single(
        "add-text-to-exp-window",
        window,
        text,
        _options((
            ("color", color),
            ("width", width),
            ("height", height),
            ("x", x),
            ("y", y),
            ("font-size", font_size),
        )),
    )


def add_button_to_exp_window(window, text="", x=0, y=0, action=None, height=20, width=75, color="gray"):
    return _single(
        "add-button-to-exp-window",
        window,
        _options((
            ("color", color),
            ("width", width),
            ("height", height),
            ("x", x),
            ("y", y),
            ("text", text),
            ("action", action),
        )),
    )


def remove_items_from_exp_window(window, *items):
    return _single("remove-items-from-exp-window", window, *items)


def add_line_to_exp_window(window, start, end, color=False):
    if color:
        return _single("add-line-to-exp-window", window, start, end, color)
    return _single("add-line-to-exp-window", window, start, end)


def modify_line_for_exp_window(line, start, end, color=False):
    if color:
        return _single("modify-line-for-exp-window", line, start, end, color)
    return _single("modify-line-for-exp-window", line, start, end)


def install_device(device):
    return _single("install-device", device)


def print_warning(warning):
    _evaluate("print-warning", warning)


def random(value):
    return _single("act-r-random", value)


def get_time(model_time=True):
    return _single("get-time", model_time)


def mean_deviation(results, data, output=True):
    return _single("mean-deviation", results, data, output)


def correlation(results, data, output=True):
    return _single("correlation", results, data, output)


def buffer_read(buffer):
    return _single("buffer-read", buffer)


def buffer_slot_value(buffer_name, slot_name):
    return _single("buffer-slot-value", buffer_name, slot_name)


def clear_buffer(buffer):
    return _single("clear-buffer", buffer)


def new_tone_sound(freq, duration, onset=False, time_in_ms=False):
    return _single("new-tone-sound", freq, duration, onset, time_in_ms)


def new_digit_sound(digit, onset=False, time_in_ms=False):
    return _single("new-digit-sound", digit, onset, time_in_ms)


def define_chunks(*chunks):
    return _single("define-chunks", *chunks)


def add_dm(*chunks):
    return _single("add-dm", *chunks)


def chunk_slot_value(chunk_name, slot_name):
    return _single("chunk-slot-value", chunk_name, slot_name)


def chunk_p(chunk_name):
    return _single("chunk-p", chunk_name)


def copy_chunk(chunk_name):
    return _single("copy-chunk", chunk_name)


def mod_chunk(chunk_name, *mods):
    return _single("mod-chunk", chunk_name, *mods)


def mod_focus(*mods):
    return _single("mod-focus", *mods)


def extend_possible_slots(slot_name, warn=True):
    return _single("extend-possible-slots", slot_name, warn)


def model_output(output_string):
    return _single("model-output", output_string)


def set_buffer_chunk(buffer_name, chunk_name, requested=True):
    return _single("set-buffer-chunk", buffer_name, chunk_name, requested)


def start_hand_at_mouse():
    return _single("start-hand-at-mouse")


def schedule_event_relative(
    time_delay,
    action,
    params=None,
    module=":NONE",
    priority=0,
    maintenance=False,
    destination=None,
    details=None,
    output=True,
    time_in_ms=False,
    precondition=None,
):
    return _single(
        "schedule-event-relative",
        time_delay,
        action,
        _options((
            ("params", params),
            ("module", module),
            ("priority", priority),
            ("maintenance", maintenance),
            ("destination", destination),
            ("details", details),
            ("output", output),
            ("time-in-ms", time_in_ms),
            ("precondition", precondition),
        )),
    )


def mp_show_queue(indicate_traced=False):
    return _single("mp-show-queue", indicate_traced)


def print_dm_finsts():
    return _single("print-dm-finsts")


def record_history(*params):
    return _single("record-history", *params)


def get_history_data(history, *params):
    return _single("get-history-data", history, *params)


def saved_activation_history():
    return _single("saved-activation-history")


def print_activation_trace(time, ms=True):
    return _single("print-activation-trace", time, ms)


def print_chunk_activation_trace(chunk, time, ms=True):
    return _single("print-chunk-activation-trace", chunk, time, ms)


def sdm(*params):
    return _single("sdm", *params)


def sdp(*params):
    return _single("sdp", *params)


def set_parameter_value(param, value):
    return _single("set-parameter-value", param, value)


def simulate_retrieval_request(*spec):
    return _single("simulate-retrieval-request", *spec)


def visible_virtuals_available():
    return _single("visible-virtuals-available?")


def no_output(command, *params):
    return _single("no-output", command, *params)


def process_events():
    """Let a person act on the experiment window, then return any key that arrived."""
    _single("process-events")


def permute_list(items):
    indexes = list(range(len(items)))
    order = _single("permute-list", indexes)
    return [items[index] for index in order]


def add_command(name, function=None, documentation="No documentation provided.", single=True, local_name=None, encoded=False):
    if name in _commands and _commands[name] != function:
        print("Command ", name, " already exists and is now being replaced by ", function)
    elif name in _commands:
        print("Command ", name, " already exists for function ", function)

    call_name = name if function else None
    existing = _rpc("check", name)
    if not existing[0]:
        print("Invalid command name ", name, " cannot be added.")
        return False
    if len(existing) > 1 and existing[1] is None:
        result = _rpc("add", name, call_name, documentation, single, local_name, encoded)
        if not result[0]:
            return _report(result)
        _commands[name] = function
        return result[1] if len(result) > 1 else True
    if len(existing) > 2 and existing[2] is None:
        print("Cannot add command ", name, " because it has already been added by a different owner.")
        return False
    _commands[name] = function
    return True


def monitor_command(original, monitor):
    response = _rpc("monitor", original, monitor)
    if response[0]:
        return response[1:]
    return _report(response)


def remove_command_monitor(original, monitor):
    response = _rpc("remove-monitor", original, monitor)
    if response[0]:
        return response[1:]
    return _report(response)


def remove_command(name):
    _commands.pop(name, None)
    response = _rpc("remove", name)
    if response[0]:
        return True
    return _report(response)
`,Sn=t(`ACT-R`),Cn=Symbol.for(`neurospace.actrDispatcher`),$=new WeakMap,wn=new WeakMap,Tn=new WeakMap,En=new WeakMap,Dn=new WeakSet;function On(e){return e.worker}function kn(e){let t=On(e);if(!t)return;Dn.add(t);let n=wn.get(t);wn.delete(t),$.delete(t),Tn.delete(t),En.delete(t),n?.dispose({confirm:!1})}function An(e){let t=s.get();if(t?.getPyEnv?.()===e)return t.input?.data?.getName?.()?.trim()||void 0}async function jn(e,t){let n=await nn(t),r=$.get(e);if(!r||!tn(r)){let t=Tn.get(e),n=await en(t&&An(t)||En.get(e)||`ACT-R`);if(Dn.has(e))throw n.terminal.dispose({confirm:!1}),Error(`Python session closed`);r=n.process,$.set(e,r),wn.set(e,n.terminal)}return await r.loadModel(n),r}function Mn(e){let t=$.get(e);if(!t||!tn(t))throw Error(`Could not start ACT-R connection.`);return t}function Nn(){return`
import json, sys, sysconfig
from pathlib import Path
from pyodide.ffi import run_sync, to_js
import js

source = json.loads(${JSON.stringify(JSON.stringify(xn))})
root = Path(sysconfig.get_path("purelib"))
(root / "actr.py").write_text(source, encoding="utf-8")
sys.modules.pop("actr", None)
import actr

from pyodide.code import run_js
run_js(json.loads(${JSON.stringify(JSON.stringify(qt()))}))

def _send(method, params):
    converted = to_js(params)
    try:
        result = run_sync(js.actrDispatch(method, converted))
    finally:
        if hasattr(converted, "destroy"):
            converted.destroy()
    if hasattr(result, "to_py"):
        return result.to_py()
    return result

actr.set_dispatcher(_send)
`}function Pn(e){let t=e;if(t.__actrMainBridge)return;t.__actrMainBridge=!0;let n=e.onmessage?.bind(e);e.onmessage=t=>{if(!Ht(t.data)){n?.(t);return}let r=t.data;(async()=>{let t;try{let n=Ut(r);if(n)await jn(e,n),t={id:r.id,type:H,payload:{result:[!0]}};else if(st(r.payload.method,r.payload.params)){let n=Mn(e),i=await ut(n.id,0);t=i.length?await Kt(n,{...r,payload:{method:`human-keys`,params:i}}):{id:r.id,type:H,payload:{result:[null]}}}else t=await Kt(Mn(e),r)}catch(e){let n=e instanceof Error?e.message:String(e);t={id:r.id,type:H,payload:{error:n}}}e.postMessage(t)})()}}async function Fn(e){let t=On(e);if(!t)throw Error(`Python worker is not running`);Tn.set(t,e);let n=An(e);n&&En.set(t,n),Pn(t),await e.execCode(Nn())}function In(){if(v.prototype.init[Cn])return;let e=v.prototype.init;v.prototype.init=async function(...t){await e.apply(this,t);try{await Fn(this)}catch(e){Sn.error(e instanceof Error?e.message:String(e))}};let t=v.prototype.close;v.prototype.close=function(){kn(this),t.call(this)},v.prototype.init[Cn]=!0}In(),Nt();var Ln=e=>e.getName().toLowerCase().endsWith(`.lisp`);c.registerEditorInputHandler({editorId:vn,label:`ACT-R Editor`,canHandle:e=>e instanceof n&&Ln(e),handle:async e=>{let t={title:e.getWorkspacePath(),data:e,key:`actr-editor-${e.getWorkspacePath()}`,icon:`brain`,state:{},component:e=>p`<ns-actr-editor id="${e}" .input=${t}></ns-actr-editor>`};return t},ranking:2e3});