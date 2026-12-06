import{c as e,f as t,h as n,i as r,l as i,m as a,n as o,p as s,r as c}from"./fs-access-boD1FsS3-BA86vpAp.js";import{a as l,c as u,i as d,l as f,n as p,o as m,r as h,s as g,t as _}from"./linux-service-CxA1hlyt-BCuTr05G.js";import{H as v,P as ee,R as y,Z as te,j as ne,n as re,r as ie,z as b}from"./repeat-DBES_NGY.js";import{Ht as x,L as ae,Nn as S,Y as C,mn as w,xt as T}from"./dist-DGH1i86j.js";import{_ as E,y as oe}from"./js-terminal-backend-GbrxRfw_-C-szr1So.js";import"./lit-BO88vJvz.js";import"./api-BEgu0Ww3.js";function D(e,t){return e===`/`?`/${t}`:`${e}/${t}`}function se(e){let t=e.split(`
`).map(e=>e.trim()).filter(Boolean);return t[0]===`missing`?null:t[0]===`d`?{kind:`dir`,size:0}:t[0]===`f`||t[0]===`o`?{kind:`file`,size:O(t[1])}:null}function ce(e){let t=[];for(let n of e.split(`
`)){if(!n)continue;let e=/^([df]) (\d+) ([A-Za-z0-9+/=]+)$/.exec(n.trim());if(!e)continue;let r=le(e[3]).replace(/[\r\n]+$/g,``);!r||r===`.`||r===`..`||r.includes(`/`)||r.includes(`\0`)||r.includes(`
`)||t.push({kind:e[1]===`d`?`dir`:`file`,size:O(e[2]),name:r})}return t}function O(e){let t=Number(e??0);return Number.isSafeInteger(t)&&t>=0?t:0}function le(e){let t=globalThis.atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e+=1)n[e]=t.charCodeAt(e);return new TextDecoder().decode(n)}function k(n){s(e,t.getWorkspaceSync()??n.getWorkspace())}async function ue(e){return e instanceof Uint8Array?e:e instanceof ArrayBuffer?new Uint8Array(e):typeof e==`string`?new TextEncoder().encode(e):e instanceof Blob?new Uint8Array(await e.arrayBuffer()):e instanceof ReadableStream?new Uint8Array(await new Response(e).arrayBuffer()):new TextEncoder().encode(String(e??``))}var A=class e extends o{constructor(e,t,n,r){super(),this.access=e,this.guestPath=t,this.name=n,this.parent=r}getName(){return this.name}getParent(){return this.parent}async listChildren(e){return(await this.access.list(this.guestPath)).map(e=>this.child(e))}async getResource(t,n){if(!t?.trim())throw Error(`No path provided`);let r=t.endsWith(`/`),i=t.split(`/`).filter(e=>e.trim());if(i.some(e=>e===`.`||e===`..`))return null;let a=this,o=!1;for(let t=0;t<i.length;t+=1){let s=i[t],c=t===i.length-1,l=D(a.guestPath,s),u=await this.access.stat(l);if(u){if(c)return r&&u.kind!==`dir`?null:u.kind===`dir`?new e(this.access,l,s,a):new j(this.access,l,s,a);if(u.kind!==`dir`)return null;a=new e(this.access,l,s,a)}else{if(!n?.create)return null;if(c&&!r){await this.access.write(l,new Uint8Array),o=!0;let e=new j(this.access,l,s,a);return o&&k(this),e}await this.access.mkdir(l),o=!0,a=new e(this.access,l,s,a)}}return o&&k(this),a}touch(){k(this)}async delete(e){if(e)await this.access.remove(D(this.guestPath,e)),k(this);else{if(!this.parent)return;await this.parent.delete(this.name)}}async copyTo(e){for(let t of await this.listChildren(!1))await t.copyTo(`${e}/${t.getName()}`)}async rename(e){let n=e.trim();if(!n||n===this.name||n.includes(`/`))return;if(!this.parent){this.name=n,await t.updateFolderName(this,n),k(this);return}let r=this.parent.childPath(n);await this.access.move(this.guestPath,r),this.guestPath=r,this.name=n,k(this)}childPath(e){return D(this.guestPath,e)}child(t){let n=D(this.guestPath,t.name);return t.kind===`dir`?new e(this.access,n,t.name,this):new j(this.access,n,t.name,this)}},j=class extends c{constructor(e,t,n,r){super(),this.access=e,this.guestPath=t,this.name=n,this.parent=r}getName(){return this.name}getParent(){return this.parent}async getContents(e){let t=await this.access.read(this.guestPath);if(!e||e.contentType===r.TEXT)return new TextDecoder().decode(t);let n=new ArrayBuffer(t.byteLength);new Uint8Array(n).set(t);let i=new Blob([n]);return e.blob?i:e.uri?URL.createObjectURL(i):i.stream()}async saveContents(e){await this.access.write(this.guestPath,await ue(e)),k(this)}async size(){let e=await this.access.stat(this.guestPath);return!e||e.kind===`dir`?null:e.size}async delete(){await this.parent.delete(this.name)}async copyTo(e){let t=await this.getContents({blob:!0}),n=await this.getWorkspace().getResource(e,{create:!0});if(!(n instanceof c))throw Error(`Failed to create target file: ${e}`);await n.saveContents(t)}async rename(e){let t=e.trim();if(!t||t===this.name||t.includes(`/`)||!(this.parent instanceof A))return;let n=this.parent.childPath(t);await this.access.move(this.guestPath,n),this.guestPath=n,this.name=t,k(this)}},de=p,M=`/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,fe=`
p=$1
if [ -d "$p" ]; then
  printf 'd\\n'
  exit 0
fi
if [ -f "$p" ]; then
  s=$(stat -L -c %s "$p" 2>/dev/null || echo 0)
  printf 'f\\n%s\\n' "$s"
  exit 0
fi
if [ -e "$p" ] || [ -L "$p" ]; then
  printf 'o\\n'
  exit 0
fi
printf 'missing\\n'
`,pe=`
d=$1
if [ ! -d "$d" ]; then
  echo "not a directory" >&2
  exit 1
fi
find "$d" -mindepth 1 -maxdepth 1 -exec sh -c '
  for f do
    if [ -d "$f" ]; then k=d; else k=f; fi
    s=0
    if [ -f "$f" ]; then s=$(stat -L -c %s "$f" 2>/dev/null || echo 0); fi
    n=$(printf %s "$(basename "$f")" | base64)
    printf "%s %s %s\\n" "$k" "$s" "$n"
  done
' _ {} +
`,N=`
if [ ! -f "$1" ]; then
  echo "not a file" >&2
  exit 2
fi
cat "$1"
`,P=new Map;function F(){return{user:`root`,env:{PATH:M},boot:!1}}function I(){return{user:`root`,env:{PATH:M},boot:!1}}function L(e){return typeof e==`string`?e:new TextDecoder().decode(e)}function R(e){return typeof e==`string`?new TextEncoder().encode(e):e}function z(e){if(g.machine(e)?.state!==`running`)throw Error(String(f.FILESYSTEM_STOPPED))}async function B(e,t,n){z(e);let r=await g.exec(e,`sh`,[`-c`,t,`sh`,n],F());if(r.exitCode!==0)throw Error(L(r.stderr).trim()||`guest command failed`);return L(r.stdout)}async function V(e,t,n){z(e);let r=await g.exec(e,t,n,F());if(r.exitCode!==0)throw Error(L(r.stderr).trim()||`${t} failed`)}async function H(e){let t=e.getReader(),n=[],r=0;for(;;){let{done:e,value:i}=await t.read();if(e)break;i?.byteLength&&(n.push(i),r+=i.byteLength)}let i=new Uint8Array(r),a=0;for(let e of n)i.set(e,a),a+=e.byteLength;return i}function me(e){return{async stat(t){return se(await B(e,fe,t))},async list(t){return ce(await B(e,pe,t))},async read(t){z(e);let n=await g.exec(e,`sh`,[`-c`,N,`sh`,t],{...F(),encoding:`buffer`});if(n.exitCode!==0)throw Error(L(n.stderr).trim()||`read failed`);return R(n.stdout)},async write(t,n){z(e);let r=await g.spawn(e,`tee`,{...I(),args:[t]}),i=H(r.stdout),a=H(r.stderr),o=r.stdin.getWriter();try{n.byteLength>0&&await o.write(n),await o.close()}catch(e){throw await r.close().catch(()=>void 0),e}let[s,,c]=await Promise.all([r.exited,i,a]);if(s.type!==`exit`||s.code!==0)throw Error(new TextDecoder().decode(c).trim()||`write failed`)},mkdir(t){return V(e,`mkdir`,[`--`,t])},remove(t){return V(e,`rm`,[`-rf`,`--`,t])},move(t,n){return V(e,`mv`,[`--`,t,n])}}}async function he(e){let n=new Set((await t.getFolders()).map(e=>e.name));if(!n.has(e))return e;let r=2;for(;n.has(`${e} ${r}`);)r+=1;return`${e} ${r}`}function U(e){return P.has(e)}async function ge(e){if(!P.has(e)){if(g.machine(e)?.state!==`running`)throw Error(String(f.FILESYSTEM_STOPPED));await t.connectFolder({linux:!0,id:e})}}async function W(e){let n=P.get(e);n&&(P.delete(e),await t.disconnectFolder(n))}t.registerContribution({type:de,name:`Linux`,ephemeral:!0,canHandle(e){if(!e||typeof e!=`object`)return!1;let t=e;return t.linux===!0&&typeof t.id==`string`},async connect(e){let t=P.get(e.id);if(t)return t;let n=g.machine(e.id);if(n?.state!==`running`)throw Error(String(f.FILESYSTEM_STOPPED));let r=new A(me(e.id),`/`,await he(n.name));return P.set(e.id,r),r}}),g.addChangeListener(()=>{for(let e of[...P.keys()])g.machine(e)?.state!==`running`&&W(e)}),a(i,()=>{t.getFolders().then(e=>{let t=new Set(e.map(e=>e.name));for(let[e,n]of P)t.has(n.getName())||P.delete(e)})});function G(e){document.body.appendChild(e)}function K(e){b(v``,e),e.remove()}function q(e){let t=g.bootImage(e),n=d(t),r=t?.hardware?.initialMiB??n.memoryMiB;return{initialMiB:r,maxMiB:t?.hardware?.maxMiB??r,cpus:h(t)??1,diskMiB:t?.hardware?.diskMiB??4096}}function J(e,t){return e.querySelector(`wa-input[data-field="${t}"]`)?.value?.trim()??``}function Y(e,t=1){if(!/^\d+$/.test(e))return;let n=Number(e);return n>=t?n:void 0}function _e(){let e=document.createElement(`div`);G(e);let t=g.bootImages(),n=t[0]?.name??``,r=``,i=q(n),a=String(i.initialMiB??``),o=String(i.maxMiB??``),s=String(i.cpus??``),c=String(i.diskMiB??``),l=``,u=!1,d=!1;return new Promise(i=>{let p=t=>{u||(u=!0,K(e),i(t))},m=()=>{d=!0,b(v`
        <wa-dialog open label=${f.NEW_MACHINE} @wa-hide=${e=>{e.target!==e.currentTarget||d||p(null)}}>
          <div style="display: flex; flex-direction: column; gap: var(--wa-space-m); min-width: 18rem;">
            <wa-input
              data-field="name"
              label=${f.NAME}
              .value=${r}
              @input=${e=>{r=e.target.value??``}}
            ></wa-input>
            <wa-select
              label=${f.DISTRO}
              .value=${n}
              @change=${e=>{let t=e.target.value??``;if(!g.bootImage(t)||t===n)return;n=t;let r=q(n);a=String(r.initialMiB??``),o=String(r.maxMiB??``),s=String(r.cpus??``),c=String(r.diskMiB??``),l=``,m()}}
            >
              ${t.map(e=>v`<wa-option value=${e.name}>${e.label}</wa-option>`)}
            </wa-select>
            <wa-input
              data-field="initial"
              type="number"
              min="1"
              step="1"
              label=${f.INITIAL_RAM}
              hint=${f.MIB}
              .value=${a}
              @input=${e=>{a=e.target.value??``}}
            ></wa-input>
            <wa-input
              data-field="max"
              type="number"
              min="1"
              step="1"
              label=${f.MAX_RAM}
              hint=${f.MIB}
              .value=${o}
              @input=${e=>{o=e.target.value??``}}
            ></wa-input>
            <wa-input
              data-field="cpus"
              type="number"
              min="1"
              step="1"
              label=${f.CPUS}
              .value=${s}
              @input=${e=>{s=e.target.value??``}}
            ></wa-input>
            <wa-input
              data-field="disk"
              type="number"
              min=${String(_)}
              step="1024"
              label=${f.DISK}
              hint=${f.MIB}
              .value=${c}
              @input=${e=>{c=e.target.value??``}}
            ></wa-input>
            ${l?v`<div style="color: var(--wa-color-danger-on-quiet);">${l}</div>`:``}
          </div>
          <wa-button slot="footer" variant="neutral" @click=${()=>p(null)}>${f.CANCEL}</wa-button>
          <wa-button
            slot="footer"
            variant="brand"
            @click=${()=>{if(r=J(e,`name`),a=J(e,`initial`),o=J(e,`max`),s=J(e,`cpus`),c=J(e,`disk`),!r){l=String(f.NAME_REQUIRED),m();return}let t=e.querySelector(`wa-select`),n=g.bootImage(t?.value??``);if(!n){l=String(f.NO_IMAGES),m();return}let i=Y(a),u=Y(o),d=Y(s);if(i===void 0||u===void 0){l=String(f.RAM_INVALID),m();return}if(i>u){l=String(f.RAM_ORDER),m();return}if(d===void 0){l=String(f.CPUS_INVALID),m();return}let h=Y(c,_);h===void 0?(l=String(f.DISK_INVALID({min:String(_)})),m()):p({name:r,image:n.name,hardware:{initialMiB:i,maxMiB:u,cpus:d,diskMiB:h}})}}
          >${f.CREATE}</wa-button>
        </wa-dialog>
      `,e),d=!1};m()})}function ve(e){let t=document.createElement(`div`);G(t);let n=!1;return new Promise(r=>{let i=e=>{n||(n=!0,K(t),r(e))};b(v`
      <wa-dialog open label=${f.MOUNT_TITLE} @wa-hide=${()=>i(null)}>
        <div style="display: flex; flex-direction: column; gap: var(--wa-space-xs); min-width: 16rem;">
          ${e.length===0?v`<div>${f.NO_FOLDERS}</div>`:e.map(e=>v`
                <wa-button variant="neutral" @click=${()=>i(e)}>${e}</wa-button>
              `)}
        </div>
        <wa-button slot="footer" variant="neutral" @click=${()=>i(null)}>${f.CANCEL}</wa-button>
      </wa-dialog>
    `,t)})}var X=`terminal.linux`;async function Z(e){return await g.ready(),new ye(e?.env?.machineId)}var ye=class{constructor(e){this.shell=null,this.writes=new Set,this.onMachineChanged=()=>this.onMachine(),this.progress=``,this.reportedStop=!1,this.machineId=e}onDidWrite(e){return this.writes.add(e),()=>this.writes.delete(e)}async open(e){if(!this.machineId||!g.machine(this.machineId))this.push(f.MACHINE_MISSING);else{g.addChangeListener(this.onMachineChanged);try{this.shell=await g.shell(this.machineId,e?.cols??80,e?.rows??24),this.pump(this.shell)}catch(e){let t=g.machine(this.machineId)?.error||(e instanceof Error?e.message:String(e));this.push(t?`${t}\r\n`:f.MACHINE_STOPPED)}}}handleInput(e){this.shell&&this.shell.write(e)}setDimensions(e){this.shell?.resize(e.cols,e.rows)}async close(){g.removeChangeListener(this.onMachineChanged);let e=this.shell;this.shell=null,e&&await e.close().catch(()=>void 0)}onMachine(){let e=this.machineId?g.machine(this.machineId):void 0;e&&(this.shell?e.state===`stopped`&&!this.reportedStop&&(this.reportedStop=!0,this.push(`\r\n${f.MACHINE_STOPPED}`)):e.progress&&e.progress!==this.progress&&(this.progress=e.progress,this.push(`${f.BOOTING}: ${e.progress}\r\n`)))}async pump(e){let t=e.output.getReader(),n=new TextDecoder;try{for(;;){let{value:e,done:r}=await t.read();if(r)break;e&&this.push(n.decode(e,{stream:!0}))}this.push(n.decode())}catch{}finally{t.releaseLock()}}push(e){if(e)for(let t of this.writes)t(e)}};function be(e){return e===`running`?f.STATE_RUNNING:e===`booting`?f.STATE_BOOTING:f.STATE_STOPPED}function xe(e){return e===`stopped`?`danger`:e===`running`?`success`:`neutral`}function Q(e){let t=e.getAttribute(`data-kind`);if(t===`machine`){let t=e.getAttribute(`data-id`);return t?{kind:`machine`,id:t}:null}if(t===`mount`){let t=e.getAttribute(`data-machine`),n=e.getAttribute(`data-name`);return!t||!n?null:{kind:`mount`,machineId:t,name:n}}return null}var $=class extends ae{constructor(...e){super(...e),this.selection=null,this.scrollMode=`native`,this.treeRef=re(),this.expanded=new Set,this.onMachinesChanged=()=>this.requestUpdate(),this.workspaceTokens=[],this.treeMenuAbort=null,this.syncContextMenuTarget=e=>{let t=e.target?.closest(`wa-tree-item`);if(!t)return;let n=Q(t);n&&(this.selection=n)}}connectedCallback(){super.connectedCallback(),g.addChangeListener(this.onMachinesChanged),this.workspaceTokens=[a(i,()=>void this.refreshMounts()),a(e,()=>void this.refreshMounts())],this.load()}disconnectedCallback(){g.removeChangeListener(this.onMachinesChanged);for(let e of this.workspaceTokens)n(e);this.workspaceTokens=[],this.treeMenuAbort?.abort(),super.disconnectedCallback()}updated(e){super.updated(e),this.attachTreeContextMenuSync()}renderToolbar(){let e=this.selectedMachine(),t=e?.state===`stopped`,n=e?.state===`running`||e?.state===`booting`;return v`
      <docks-command icon="plus" title=${f.NEW} .action=${()=>void this.create()}></docks-command>
      <docks-command
        icon="terminal"
        title=${f.ATTACH_TERMINAL}
        ?disabled=${!e}
        .action=${()=>void this.attach()}
      ></docks-command>
      <docks-command
        icon="play"
        title=${f.START}
        ?disabled=${!t}
        .action=${()=>void this.start()}
      ></docks-command>
      <docks-command
        icon="folder-plus"
        title=${f.MOUNT_FOLDER}
        ?disabled=${!e}
        .action=${()=>void this.mount()}
      ></docks-command>
      <docks-command
        icon="power-off"
        title=${f.STOP}
        ?disabled=${!n}
        .action=${()=>void this.stop()}
      ></docks-command>
      <docks-command
        icon="trash"
        title=${f.DELETE}
        ?disabled=${!t}
        .action=${()=>void this.deleteSelected()}
      ></docks-command>
    `}renderContextMenu(){let e=this.selectedMachine();if(!e||!this.selection)return y;if(this.selection.kind===`mount`)return x({icon:`eject`,label:f.UNMOUNT,action:()=>void this.unmount()});let t=e.state===`stopped`,n=e.state===`running`||e.state===`booting`,r=U(e.id);return v`
      ${x({icon:`terminal`,label:f.ATTACH_TERMINAL,action:()=>void this.attach()})}
      ${x({icon:`folder-plus`,label:f.MOUNT_FOLDER,action:()=>void this.mount()})}
      ${x({icon:r?`eject`:`hard-drive`,label:r?f.UNMOUNT_FILESYSTEM:f.MOUNT_FILESYSTEM,disabled:e.state!==`running`,action:()=>void this.mountFilesystem()})}
      ${x({icon:`play`,label:f.START,disabled:!t,action:()=>void this.start()})}
      ${x({icon:`power-off`,label:f.STOP,disabled:!n,action:()=>void this.stop()})}
      ${x({icon:`trash`,label:f.DELETE,disabled:!t,action:()=>void this.deleteSelected()})}
    `}renderContent(){let e=g.machines();return v`
      <div ${ie(this.treeRef)}>
        <wa-tree selection="single" @wa-selection-change=${this.nobubble(e=>this.onSelection(e))}>
          ${e.map(e=>this.renderMachine(e))}
        </wa-tree>
      </div>
    `}static{this.styles=te`
    .tree-item-rows {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: var(--wa-space-2xs);
      min-width: 0;
      width: 100%;
    }

    .tree-item-label-row {
      min-width: 0;
    }

    .tree-item-detail-row {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      overflow-wrap: anywhere;
    }

    .tree-label {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .tree-label-text {
      white-space: nowrap;
    }

    .tree-tag {
      font-size: var(--wa-font-size-xs);
    }

    .tree-item-error-text {
      font-size: var(--wa-font-size-s);
      line-height: var(--wa-line-height-normal);
      color: var(--wa-color-danger-text, #c62828);
      white-space: pre-wrap;
    }
  `}tag(e,t=`neutral`){return v`<wa-badge class="tree-tag" appearance="outlined" variant=${t}>${e}</wa-badge>`}renderMachine(e){let t=e.id,n=this.selection?.kind===`machine`&&this.selection.id===t,r=e.imageLabel;return v`
      <wa-tree-item
        data-kind="machine"
        data-id=${t}
        ?expanded=${this.expanded.has(t)}
        ?selected=${n}
        @wa-expand=${()=>this.expanded.add(t)}
        @wa-collapse=${()=>this.expanded.delete(t)}
        @dblclick=${this.nobubble(e=>{let t=Q(e.currentTarget);t&&(this.selection=t),this.attach()})}
      >
        <div class="tree-item-rows">
          <div class="tree-item-label-row">
            <span class="tree-label">
              <span class="tree-label-text">${e.name}</span>
              ${this.tag(r)}
              ${this.tag(be(e.state),xe(e.state))}
            </span>
          </div>
          ${e.error?v`<div class="tree-item-detail-row tree-item-error-text">${e.error}</div>`:y}
        </div>
        ${e.mounts.map(t=>this.renderMount(e,t))}
      </wa-tree-item>
    `}renderMount(e,t){let n=this.selection?.kind===`mount`&&this.selection.machineId===e.id&&this.selection.name===t,r=e.absentMounts.includes(t);return v`
      <wa-tree-item
        data-kind="mount"
        data-machine=${e.id}
        data-name=${t}
        ?selected=${n}
        @dblclick=${this.nobubble(()=>void 0)}
      >
        <div class="tree-item-rows">
          <div class="tree-item-label-row">
            <span class="tree-label">
              <span class="tree-label-text">${t}</span>
              ${r?this.tag(String(f.MISSING_FOLDER)):y}
            </span>
          </div>
        </div>
      </wa-tree-item>
    `}async load(){await g.ready(),await this.refreshMounts()}async refreshMounts(){await g.refreshMounts()}selectedMachine(){if(!this.selection)return;let e=this.selection.kind===`machine`?this.selection.id:this.selection.machineId;return g.machine(e)}onSelection(e){let t=e.detail?.selection?.[0];this.selection=t?Q(t):null}attachTreeContextMenuSync(){this.treeMenuAbort?.abort();let e=this.treeRef.value?.querySelector(`wa-tree`);e&&(this.treeMenuAbort=new AbortController,e.addEventListener(`contextmenu`,this.syncContextMenuTarget,{capture:!0,signal:this.treeMenuAbort.signal}))}async create(){let e=await _e();if(!e)return;let t=await g.create(e.name,e.image,e.hardware);this.selection={kind:`machine`,id:t.id}}async attach(){let e=this.selectedMachine();e&&await oe.createTerminal({profileId:X,name:e.name,env:{machineId:e.id}})}async start(){let e=this.selectedMachine();e&&e.state===`stopped`&&await g.start(e.id).catch(()=>void 0)}async stop(){let e=this.selectedMachine();e&&await g.stop(e.id)}async mountFilesystem(){let e=this.selectedMachine();e&&e.state===`running`&&(await(U(e.id)?W(e.id):ge(e.id)).catch(()=>void 0),this.requestUpdate())}async mount(){let e=this.selectedMachine();if(!e)return;let t=await ve((await l()).filter(t=>!e.mounts.includes(t)));t&&await g.mountFolder(e.id,t).catch(()=>void 0)}async unmount(){if(this.selection?.kind!==`mount`)return;let e=this.selection.machineId,t=this.selection.name;await g.unmountFolder(e,t).catch(()=>void 0);let n=g.machine(e);this.selection?.kind===`mount`&&n&&!n.mounts.includes(t)&&(this.selection={kind:`machine`,id:e})}async deleteSelected(){let e=this.selectedMachine();if(!e||e.state!==`stopped`||!await T(f.DELETE_CONFIRM({name:e.name})))return;let t=e.id;await g.delete(t),this.selection&&(this.selection.kind===`machine`?this.selection.id:this.selection.machineId)===t&&(this.selection=null)}};S([ne()],$.prototype,`selection`,void 0),$=S([ee(`docks-machines-view`)],$),u(),g.registerBootImage({name:`unkernel.image.alpine`,label:`Alpine`,url:m(`alpine`)}),g.registerBootImage({name:`unkernel.image.debian`,label:`Debian`,url:m(`debian`)}),E({id:X,label:f.PROFILE_LABEL,icon:`server`,hidden:!0,persist:!1,create:e=>Z(e)}),w.registerContribution(C,{name:`view.machines`,label:f.VIEW_MACHINES,icon:`server`,component:e=>v`<docks-machines-view id="${e}"></docks-machines-view>`}),window.addEventListener(`pagehide`,()=>g.stopAll());