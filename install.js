(()=>{"use strict";
const $=id=>document.getElementById(id),root=document.documentElement,button=$("install-app"),dialog=$("install-dialog"),back=$("app-back");
const mode=matchMedia("(display-mode: standalone)"),full=matchMedia("(display-mode: fullscreen)"),minimal=matchMedia("(display-mode: minimal-ui)");
const standalone=()=>mode.matches||full.matches||minimal.matches||navigator.standalone===true;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const android=/Android/i.test(navigator.userAgent);
const mac=/Mac/i.test(navigator.platform)&&!ios;
let deferred=null,depth=0,installedThisVisit=false;
const siteRoot=new URL(document.querySelector('meta[name="thoughts-root"]').content,location.href);
function priorInApp(){try{const ref=new URL(document.referrer);return ref.origin===siteRoot.origin&&ref.pathname.startsWith(siteRoot.pathname)&&history.length>1}catch{return false}}
const stateKey="thoughtsAppDepth";
try{const existing=history.state?.[stateKey];depth=Number.isSafeInteger(existing)&&existing>=0?existing:priorInApp()?1:0;history.replaceState({...history.state,[stateKey]:depth},"")}catch{}
function sync(){const isApp=standalone();root.dataset.app=String(isApp);button.hidden=isApp||installedThisVisit;back.hidden=!isApp||depth===0}
function track(){try{const state=history.state?.[stateKey];if(Number.isSafeInteger(state)&&state>=0)depth=state;else{depth++;history.replaceState({...history.state,[stateKey]:depth},"")}}catch{}sync()}
window.addEventListener("hashchange",track);
window.addEventListener("popstate",()=>{const state=history.state?.[stateKey];if(Number.isSafeInteger(state)&&state>=0){depth=state;sync()}});
back.addEventListener("click",()=>{if(depth>0)history.back()});
for(const m of [mode,full,minimal]){if(m.addEventListener)m.addEventListener("change",sync);else m.addListener?.(sync)}
const theme=()=>{$("theme-color").content=root.dataset.theme==="dark"?"#191a1b":"#ffffff"};
new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:["data-theme"]});theme();
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;sync()});
window.addEventListener("appinstalled",()=>{deferred=null;installedThisVisit=true;if(dialog.open)dialog.close();sync()});
function guide(){let help;if(ios)help="<ol><li>Safari에서 Thoughts를 엽니다.</li><li>공유 메뉴에서 ‘홈 화면에 추가’를 선택합니다.</li><li>‘웹 앱으로 열기’가 표시되면 켠 뒤 ‘추가’를 누릅니다.</li></ol><p>홈 화면에 생성된 아이콘으로 실행할 수 있습니다.</p>";
else if(android)help="<ol><li>Chrome의 ⋮ 메뉴를 엽니다.</li><li>‘홈 화면에 추가’ 또는 ‘앱 설치’를 선택합니다.</li><li>설치를 확인합니다.</li></ol>";
else if(mac)help="<ol><li>Safari에서는 파일 메뉴의 ‘Dock에 추가’를 선택합니다.</li><li>Chrome에서는 주소창의 설치 아이콘 또는 메뉴의 앱 설치 항목을 사용합니다.</li></ol>";
else help="<ol><li>Chrome 또는 Edge에서 주소창의 설치 아이콘을 확인합니다.</li><li>아이콘이 없으면 브라우저 메뉴의 앱 설치 또는 ‘페이지를 앱으로 설치’ 항목을 선택합니다.</li><li>바탕 화면 바로가기는 설치 확인 창이나 앱 관리 메뉴에서 추가할 수 있습니다.</li></ol>";
$("install-help").innerHTML=help+"<p>메뉴 이름과 설치 지원 여부는 브라우저 버전에 따라 달라질 수 있습니다.</p>";
if(typeof dialog.showModal==="function"){if(!dialog.open)dialog.showModal()}else alert($("install-help").textContent)}
button.addEventListener("click",async()=>{if(deferred){const prompt=deferred;deferred=null;try{await prompt.prompt();const choice=await prompt.userChoice;if(choice?.outcome==="accepted"){installedThisVisit=true;sync()}}catch{guide()}}else guide()});
$("install-close").addEventListener("click",()=>dialog.close());
sync();
})();
