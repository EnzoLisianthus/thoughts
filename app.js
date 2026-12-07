(() => {
"use strict";
const archive=window.THOUGHTS_ARCHIVE;
const categories=archive.categories, entries=archive.entries;
const main=document.querySelector("#main"), dialog=document.querySelector("#search-dialog");
const $=(id)=>document.getElementById(id);
const esc=(value)=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cat=(id)=>categories.find(c=>c.id===id);
const number=(n)=>String(n).padStart(2,"0");
const recordURL=(e)=>"#/record/"+encodeURIComponent(e.id);
const searchable=(e)=>[e.title,e.summary,e.date,e.version,cat(e.category)?.title,cat(e.category)?.english,...(e.tags||[]),...(e.body||[]).flatMap(b=>[b.text,...(b.items||[])])].join(" ").normalize("NFKC").toLocaleLowerCase();
const matches=(e,q)=>q.normalize("NFKC").trim().toLocaleLowerCase().split(/\s+/).every(t=>searchable(e).includes(t));
const byDate=(a,b)=>String(b.date||"").localeCompare(String(a.date||""));
const empty=(title,desc)=>'<div class="empty"><span class="empty-symbol" aria-hidden="true">◇</span><strong>'+esc(title)+'</strong><p>'+esc(desc)+'</p></div>';
const sectionHead=(en,ko,extra="")=>'<div class="section-heading"><div><p class="eyebrow">'+esc(en)+'</p><h2>'+esc(ko)+'</h2></div>'+extra+'</div>';
const pageHeader=(en,ko,desc)=>'<header class="page-header"><p class="eyebrow">'+esc(en)+'</p><h1>'+esc(ko)+'</h1><p>'+esc(desc)+'</p></header>';
function record(e){
 const c=cat(e.category);
 return '<a class="record" href="'+recordURL(e)+'"><span class="record-date">'+esc(e.date||"—")+'</span><div><h3>'+esc(e.title)+'</h3>'+(e.summary?'<p>'+esc(e.summary)+'</p>':'')+'<div class="record-meta">'+(c?'<span class="tag category">'+esc(c.title)+'</span>':'')+(e.version?'<span class="tag">'+esc(e.version)+'</span>':'')+(e.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'</div></div><span class="record-arrow" aria-hidden="true">↗</span></a>';
}
function overview(){
 main.innerHTML='<section class="hero"><div class="hero-text"><p class="eyebrow">An independent philosophical archive</p><h1>Thoughts<span>.</span></h1><p class="hero-sub">사유의 기록</p><p class="hero-desc">철학적 저작과 명제, 탐구의 과정과 아직 답하지 않은 의문을 한곳에 모으는 독립 아카이브입니다.</p><div class="hero-actions"><a class="primary" href="#/all">아카이브 탐색 <span aria-hidden="true">↗</span></a><a class="outline" href="#/about">아카이브 안내</a></div></div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="currentColor" stroke-width=".65"><circle cx="140" cy="140" r="118"/><circle cx="140" cy="140" r="93" stroke-dasharray="2 5"/><circle cx="140" cy="140" r="64"/><path d="M140 6V274M6 140H274M56 56L224 224M56 224L224 56" opacity=".55"/><path d="M140 22L258 140L140 258L22 140Z" opacity=".6"/><circle cx="140" cy="22" r="3" fill="currentColor"/><circle cx="258" cy="140" r="2" fill="currentColor"/><circle cx="140" cy="258" r="2" fill="currentColor"/><circle cx="22" cy="140" r="2" fill="currentColor"/></g><g fill="currentColor" font-size="8" font-family="monospace"><text x="148" y="17">01</text><text x="247" y="132">02</text><text x="148" y="271">03</text><text x="9" y="132">04</text></g></svg><span class="art-char">思</span><span class="art-label">FIG. 01 / THE ARCHIVE</span></div></section><section class="section">'+sectionHead("Collections","아카이브 구획",'<a class="text-link" href="#/all">전체 색인 ↗</a>')+'<div class="collections">'+categories.map((c,i)=>'<a class="collection" href="#/'+c.id+'"><div class="collection-top"><span>0'+(i+1)+' / COLLECTION</span><span class="collection-symbol" aria-hidden="true">'+esc(c.symbol)+'</span></div><h3>'+esc(c.title)+'<small>'+esc(c.english)+'</small></h3><p>'+esc(c.description)+'</p><div class="collection-bottom"><span>'+number(entries.filter(e=>e.category===c.id).length)+' RECORDS</span><b aria-hidden="true">↗</b></div></a>').join("")+'</div></section><div class="overview-lower"><section class="section">'+sectionHead("Recent records","최근 기록",'<a class="text-link" href="#/all">모든 기록 ↗</a>')+(entries.length?'<div class="records">'+[...entries].sort(byDate).slice(0,3).map(record).join("")+'</div>':empty("아직 등록된 기록이 없습니다","콘텐츠가 추가되면 이곳에 최신 기록이 표시됩니다."))+'</section><section class="section">'+sectionHead("Archive information","아카이브 정보")+'<div class="archive-meta"><div class="meta-row"><span>전체 기록</span><strong>'+number(entries.length)+'</strong></div><div class="meta-row"><span>구획</span><strong>'+number(categories.length)+'</strong></div><div class="meta-row"><span>시스템 버전</span><strong>'+esc(archive.version)+'</strong></div><div class="meta-row"><span>구축 상태</span><strong>FRAMEWORK</strong></div></div></section></div>';
}
function listing(id){
 const c=cat(id), pool=entries.filter(e=>!c||e.category===id);
 const tags=[...new Set(pool.flatMap(e=>e.tags||[]))].sort((a,b)=>a.localeCompare(b,"ko"));
 main.innerHTML=pageHeader(c?c.english:"Complete index",c?c.title:"전체 색인",c?c.description:"아카이브에 등록된 모든 기록을 검색하고 분류별로 탐색할 수 있습니다.")+'<div class="filterbar"><input id="filter-query" type="search" aria-label="기록 검색" placeholder="이 구획에서 검색…">'+(!c?'<select id="filter-category" aria-label="구획"><option value="">전체 구획</option>'+categories.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.title)+'</option>').join("")+'</select>':'')+'<select id="filter-tag" aria-label="태그"><option value="">모든 태그</option>'+tags.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join("")+'</select><select id="filter-sort" aria-label="정렬"><option value="new">최신순</option><option value="old">오래된순</option><option value="title">제목순</option></select><span id="record-count" class="count" aria-live="polite"></span></div><div id="records" class="records"></div>';
 function update(){
  const q=$("filter-query").value, category=$("filter-category")?.value||"", tag=$("filter-tag").value, sort=$("filter-sort").value;
  const found=pool.filter(e=>(!category||e.category===category)&&(!tag||(e.tags||[]).includes(tag))&&matches(e,q));
  found.sort(sort==="title"?(a,b)=>String(a.title).localeCompare(String(b.title),"ko"):sort==="old"?(a,b)=>byDate(b,a):byDate);
  $("record-count").textContent=number(found.length)+" RECORDS";
  $("records").innerHTML=found.length?found.map(record).join(""):empty(pool.length?"일치하는 기록이 없습니다":"아직 등록된 기록이 없습니다",pool.length?"검색어나 필터 조건을 변경해 주세요.":"이 구획의 기록은 이후 콘텐츠 등록 단계에서 추가됩니다.");
 }
 $("filter-query").addEventListener("input",update);
 ["filter-category","filter-tag","filter-sort"].forEach(x=>$(x)?.addEventListener("change",update));update();
}
function about(){
 main.innerHTML=pageHeader("About the archive","아카이브 안내","Thoughts의 구조와 이용 방법입니다.")+'<div class="about-layout"><h2>구획과 색인</h2><p>저작, 명제, 사유 기록, 미답의 네 구획으로 기록을 분류합니다. 전체 색인에서는 구획과 태그에 관계없이 모든 기록을 탐색할 수 있습니다.</p><h2>탐색과 열람</h2><p>검색창은 제목, 요약, 본문 및 태그를 대상으로 검색합니다. 각 기록은 고유 주소를 가지며, 개별 열람 페이지에서 링크를 복사할 수 있습니다.</p><h2>구축 단계</h2><p>현재는 정보 구조와 시각 체계를 구축한 초기 버전입니다. 철학 본문, 인용 및 실제 기록은 아직 등록되지 않았습니다.</p><div class="archive-meta"><div class="meta-row"><span>시스템 버전</span><strong>'+esc(archive.version)+'</strong></div><div class="meta-row"><span>소스 저장소</span><a class="text-link" href="https://github.com/EnzoLisianthus/thoughts" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div></div></div>';
}
function block(b){
 const t=esc(b.text);
 switch(b.type){
 case "heading":return "<h2>"+t+"</h2>";
 case "quote":return "<blockquote>"+t+"</blockquote>";
 case "list":return "<ul>"+(b.items||[]).map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>";
 default:return "<p>"+t+"</p>";
 }
}
let toastTimer;
function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2500)}
function reader(id){
 const e=entries.find(x=>x.id===id);
 if(!e){main.innerHTML=pageHeader("Not found","기록을 찾을 수 없습니다","기록이 아직 등록되지 않았거나 주소가 변경되었습니다.")+'<div class="section"><a class="outline" href="#/all">전체 색인으로 돌아가기</a></div>';return}
 const c=cat(e.category);
 main.innerHTML='<article class="reader"><a class="back" href="#/'+(c?.id||"all")+'">← '+esc(c?.title||"전체 색인")+'</a><p class="eyebrow">'+esc(c?.english||"Record")+'</p><h1>'+esc(e.title)+'</h1>'+(e.summary?'<p class="reader-summary">'+esc(e.summary)+'</p>':'')+'<div class="reader-meta"><time datetime="'+esc(e.date||"")+'">'+esc(e.date||"—")+'</time>'+(e.version?'<span class="tag">'+esc(e.version)+'</span>':'')+(e.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'<button class="outline" id="copy-link">링크 복사</button></div><div class="article-body">'+((e.body||[]).length?e.body.map(block).join(""):empty("본문이 아직 등록되지 않았습니다","기록의 메타데이터만 표시하고 있습니다."))+'</div></article>';
 $("copy-link").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);toast("링크를 복사했습니다.")}catch{window.prompt("링크를 복사해 주세요.",location.href)}});
}
function route(){
 let path=location.hash.slice(1)||"/";if(!path.startsWith("/"))path="/";
 const c=cat(path.slice(1));let crumb="Overview", active=path, title="사유의 기록";
 if(path.startsWith("/record/")){let id="";try{id=decodeURIComponent(path.slice(8))}catch{}const e=entries.find(x=>x.id===id);active=e?"/"+e.category:"/all";crumb=e?.title||"Record";title=crumb;reader(id)}
 else if(path==="/"){overview()}
 else if(c||path==="/all"){listing(c?.id||"all");crumb=c?.english||"Index";title=c?.title||"전체 색인"}
 else if(path==="/about"){about();crumb="About";title="아카이브 안내"}
 else{active="";crumb="Not found";title="페이지를 찾을 수 없습니다";main.innerHTML=pageHeader("Not found",title,"주소를 확인하거나 개요로 돌아가 주세요.")+'<div class="section"><a href="#/" class="outline">개요로 돌아가기</a></div>'}
 document.querySelectorAll("[data-route]").forEach(a=>{const yes=a.dataset.route===active;a.classList.toggle("active",yes);if(yes)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 $("breadcrumb").textContent=crumb;document.title="Thoughts — "+title;closeMenu();window.scrollTo({top:0,behavior:"instant"});
}
function updateSearch(){
 const q=$("search-input").value;
 const found=entries.filter(e=>matches(e,q)).sort(byDate).slice(0,30);
 $("search-results").innerHTML=found.length?found.map(e=>'<a class="search-result" href="'+recordURL(e)+'"><small>'+esc(cat(e.category)?.title||"기록")+' · '+esc(e.date||"")+'</small><strong>'+esc(e.title)+'</strong></a>').join(""):empty(entries.length?"검색 결과가 없습니다":"아직 검색할 기록이 없습니다",entries.length?"다른 검색어를 입력해 주세요.":"등록된 기록이 있으면 이곳에서 검색할 수 있습니다.");
}
function openSearch(){if(dialog.open)return;dialog.showModal();$("search-input").value="";updateSearch();$("search-input").focus()}
$("search-launch").addEventListener("click",openSearch);
$("search-close").addEventListener("click",()=>dialog.close());
$("search-input").addEventListener("input",updateSearch);
$("search-results").addEventListener("click",e=>{if(e.target.closest("a"))dialog.close()});
dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openSearch()}if(e.key==="Escape")closeMenu()});
function setTheme(theme){theme=theme==="dark"?"dark":"light";document.documentElement.dataset.theme=theme;$("theme-text").textContent=theme==="dark"?"라이트 모드":"다크 모드";$("theme-icon").textContent=theme==="dark"?"☼":"◐";$("theme").setAttribute("aria-label",theme==="dark"?"라이트 모드로 전환":"다크 모드로 전환");try{localStorage.setItem("thoughts-theme",theme)}catch{}}
$("theme").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
function closeMenu(){$("sidebar").classList.remove("open");$("overlay").hidden=true;$("menu").setAttribute("aria-expanded","false");$("menu").setAttribute("aria-label","메뉴 열기")}
$("menu").addEventListener("click",()=>{if($("sidebar").classList.contains("open"))closeMenu();else{$("sidebar").classList.add("open");$("overlay").hidden=false;$("menu").setAttribute("aria-expanded","true");$("menu").setAttribute("aria-label","메뉴 닫기")}});
$("overlay").addEventListener("click",closeMenu);
window.addEventListener("hashchange",route);
setTheme(document.documentElement.dataset.theme);route();
})();
