/* Smart browser / PWA installation guidance. Web only; no gameplay or user data changes. */
(()=>{
'use strict';
const studio=document.currentScript?.dataset.mode==='studio';
const ua=navigator.userAgent||'';
const embedded=/Instagram|FBAN|FBAV|FB_IAB|FB4A|FBIOS|Messenger|TikTok|BytedanceWebview|musical_ly/i.test(ua);
const android=/Android/i.test(ua);
const ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!studio&&(window.AndroidBridge||standalone()))return;
const FLAG='studio-browser-guide';
const KEY='system-rpg:web-browser-guide:v1:'+location.pathname.replace(/index\.html$/,'');
const current=new URL(location.href);
const fromStudio=!studio&&current.searchParams.get(FLAG)==='1';
if(fromStudio){current.searchParams.delete(FLAG);try{history.replaceState(history.state,'',current.href)}catch(_){}}
let skipped=fromStudio;
try{skipped=skipped||sessionStorage.getItem(KEY)==='1';if(fromStudio)sessionStorage.setItem(KEY,'1')}catch(_){}
let pending=null,dialog=null,dismissed=false,installed=false,queued=false;
const copy={
 id:{title:'Buka di browser',embedded:'Kamu sedang menggunakan browser dalam aplikasi. Untuk memasang SYSTEM RPG dan menggunakan akses offline, buka di browser utama terlebih dahulu.',manual:'Ketuk menu titik tiga atau bagikan, lalu pilih Buka di browser jika tersedia. Jika tidak, salin tautan dan buka secara manual di browser.',chrome:'Coba buka Chrome',copy:'Salin tautan Web App',copied:'Tautan disalin.',failed:'Salin alamat di bawah secara manual.',go:'Lanjut di browser ini',later:'Nanti',iosTitle:'Tambahkan ke layar utama',ios:'Untuk memasang SYSTEM RPG di iPhone/iPad, buka di Safari, ketuk Bagikan, pilih Tambahkan ke Layar Utama, lalu Tambah. Jika memakai browser lain, buka tautan di Safari terlebih dahulu.',installTitle:'Instal SYSTEM RPG',install:'Pasang aplikasi agar lebih mudah diakses dari layar utama.',installButton:'Instal',installFailed:'Dialog instalasi tidak dapat dibuka. Coba menu browser untuk memasang aplikasi.',data:'Progres yang dibuat di browser ini belum tentu tersedia di browser lain.'},
 en:{title:'Open in your browser',embedded:'You are using an in-app browser. To install SYSTEM RPG and use offline access, open it in your main browser first.',manual:'Tap the three-dot menu or Share, then choose Open in browser if available. Otherwise, copy the link and open it manually in your browser.',chrome:'Try opening Chrome',copy:'Copy Web App link',copied:'Link copied.',failed:'Copy the address below manually.',go:'Continue in this browser',later:'Later',iosTitle:'Add to Home Screen',ios:'To install SYSTEM RPG on iPhone/iPad, open it in Safari, tap Share, choose Add to Home Screen, then Add. If you are using another browser, open the link in Safari first.',installTitle:'Install SYSTEM RPG',install:'Add the app to your home screen for quick access.',installButton:'Install',installFailed:'The install dialog could not open. Try the browser menu to install the app.',data:'Progress created in this browser may not be available in another browser.'},
 ja:{title:'ブラウザで開く',embedded:'アプリ内ブラウザを使用しています。SYSTEM RPGのインストールとオフライン利用には、通常のブラウザで開いてください。',manual:'メニュー（⋮）または共有から「ブラウザで開く」を選択してください。表示されない場合はリンクをコピーし、ブラウザで手動で開いてください。',chrome:'Chromeで開く',copy:'Webアプリのリンクをコピー',copied:'リンクをコピーしました。',failed:'下のアドレスを手動でコピーしてください。',go:'このブラウザで続ける',later:'後で',iosTitle:'ホーム画面に追加',ios:'iPhone/iPadではSafariで開き、共有から「ホーム画面に追加」を選び、「追加」をタップしてください。他のブラウザの場合はSafariで開き直してください。',installTitle:'SYSTEM RPGをインストール',install:'ホーム画面に追加してすぐに起動できます。',installButton:'インストール',installFailed:'インストール画面を開けませんでした。ブラウザのメニューからお試しください。',data:'このブラウザの進捗は別のブラウザに引き継がれない場合があります。'}
};
const words=()=>copy[document.documentElement.lang.toLowerCase().split('-')[0]]||copy.en;
const target=()=>new URL('./',location.href).href;
function remember(){try{sessionStorage.setItem(KEY,'1')}catch(_){}}
function close(){if(!dialog)return;const old=dialog;dialog=null;try{if(old.open&&old.close)old.close()}catch(_){}old.remove()}
function make(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
function show(kind,url,continueAction){
 if(!document.body||dialog||installed||(!studio&&standalone()))return false;
 if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return false;
 const w=words();const d=make('dialog');dialog=d;d.id='web-install-dialog';d.setAttribute('aria-labelledby','web-install-title');
 d.style.cssText='box-sizing:border-box;position:fixed;inset:0;width:min(calc(100% - 32px),380px);max-width:100%;max-height:calc(100% - 32px);overflow:auto;padding:18px;border:1px solid var(--r3-line,var(--line,#344352));border-radius:16px;background:var(--r3-panel,var(--panel,#17232f));color:var(--r3-ink,var(--text,#e8f1fb));margin:auto;z-index:2147483000;overflow-wrap:anywhere;text-align:start;';
 const h=make('h2',kind==='native'?w.installTitle:kind==='ios'?w.iosTitle:w.title);h.id='web-install-title';h.style.cssText='font-size:1.2em;line-height:1.35;margin:0 0 10px;';d.append(h);
 const paragraph=t=>{const p=make('p',t);p.style.cssText='font:inherit;line-height:1.5;margin:8px 0;';d.append(p);return p};
 paragraph(kind==='native'?w.install:kind==='ios'?w.ios:w.embedded);
 if(kind==='embedded'){paragraph(w.manual);const p=paragraph(w.data);p.style.opacity='.85'}
 const buttons=make('div');buttons.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin-top:14px;';d.append(buttons);
 const btn=(label,action,primary=false)=>{const b=make('button',label);b.type='button';b.style.cssText='box-sizing:border-box;width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;min-height:44px;padding:10px;border-radius:10px;border:1px solid var(--r3-line,var(--line,#344352));font:inherit;color:inherit;background:var(--r3-raised,var(--bg,#213142));cursor:pointer;';if(primary){b.style.borderColor='var(--r3-accent,var(--accent,#82b4da))';b.style.fontWeight='700'}b.addEventListener('click',action);buttons.append(b);return b};
 const status=make('p');status.setAttribute('role','status');status.style.cssText='margin:8px 0 0;line-height:1.4;overflow-wrap:anywhere;';
 const dismiss=()=>{if(kind==='embedded'&&!studio)remember();if(!studio)dismissed=true;close()};
 if(kind==='native'){
   btn(w.installButton,async()=>{const p=pending;pending=null;if(!p)return;dismissed=true;close();try{await p.prompt();await p.userChoice}catch(_){dismissed=false;show('manual',url)}},true);
 }else{
   if(kind==='embedded'&&android){btn(w.chrome,()=>{const dest=new URL(url);if(dest.protocol==='https:')location.href='intent://'+dest.host+dest.pathname+dest.search+'#Intent;scheme=https;package=com.android.chrome;end';else status.textContent=w.manual},true)}
   btn(w.copy,async()=>{try{await navigator.clipboard.writeText(url);status.textContent=w.copied}catch(_){const field=make('input');field.type='text';field.readOnly=true;field.value=url;field.setAttribute('aria-label',w.copy);field.style.cssText='box-sizing:border-box;width:100%;min-width:0;margin-top:8px;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;padding:8px;';status.replaceChildren(document.createTextNode(w.failed),field);field.focus();field.select();try{if(document.execCommand('copy'))status.textContent=w.copied}catch(_){}}});
   if(kind==='manual'){d.querySelector('h2').textContent=w.installTitle;d.querySelector('p').textContent=w.installFailed}
 }
 btn(kind==='embedded'?w.go:w.later,()=>{dismiss();if(continueAction)continueAction()});
 d.append(status);d.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 document.body.append(d);try{d.showModal();return true}catch(_){close();return false}
}
if(studio){
 if(!embedded)return;
 document.addEventListener('click',e=>{const a=e.target.closest?.('a.app-link');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;const url=a.href;const next=()=>{const u=new URL(url);u.searchParams.set(FLAG,'1');location.assign(u.href)};if(show('embedded',url,next))e.preventDefault()});
 return;
}
function offer(){
 if(dismissed||installed||standalone()||dialog||!document.body)return;
 const kind=pending?'native':embedded&&!skipped?'embedded':ios&&!embedded?'ios':null;
 if(!kind)return;
 if(document.querySelector('dialog[open]')){if(!queued){queued=true;setTimeout(()=>{queued=false;offer()},600)}return}
 show(kind,target());
}
window.addEventListener('beforeinstallprompt',e=>{if(installed||standalone())return;e.preventDefault();pending=e;offer()});
window.addEventListener('appinstalled',()=>{pending=null;installed=true;dismissed=true;close()});
if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',offer,{once:true});else offer();
})();
