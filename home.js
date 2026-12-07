/* Shared static and live homepage. */
(function(factory){if(typeof module==="object"&&module.exports)module.exports=factory;else window.thoughtsHomeHTML=factory})(function({pages,map,esc,url,indexURL,link,recent=[]}){
 const kind=k=>pages.filter(p=>p.kind===k),count=k=>kind(k).length,work=map.get("work"),parts=kind("part");
 const h=(id,label)=>map.has(id)?link(id,label):"";
 const facet=(k,label)=>'<a href="'+esc(indexURL("",k))+'">'+esc(label)+'</a>';
 const primary=work?'<nav class="home-paths" aria-label="탐색 시작"><a class="home-path" href="'+esc(url(map.has("preface")?"preface":work.id))+'"><strong>처음 읽기</strong><span>독해를 위한 서문</span><span class="path-arrow" aria-hidden="true">→</span></a><a class="home-path" href="#catalog"><strong>철학체계 목차</strong><span>'+parts.length+'부 '+count("chapter")+'장</span><span class="path-arrow" aria-hidden="true">↓</span></a><a class="home-path" href="'+esc(indexURL("","proposition"))+'"><strong>명제 탐색</strong><span>핵심 명제 '+count("proposition")+'개</span><span class="path-arrow" aria-hidden="true">→</span></a></nav>':"";
 const part=p=>'<details class="home-part"><summary><span class="part-num">'+esc(p.id.slice(-2))+'</span><span class="part-name">'+esc(p.title.replace(/^제\d+부\.\s*/,""))+'</span><span class="part-count">'+(p.children||[]).length+'장</span></summary><div class="part-children"><a class="part-overview" href="'+esc(url(p.id))+'">부 개요</a><ul>'+(p.children||[]).filter(id=>map.has(id)).map(id=>'<li>'+link(id)+'</li>').join("")+'</ul></div></details>';
 const half=Math.ceil(parts.length/2);
 const catalog=parts.length?'<section id="catalog" class="simple-catalog"><div class="home-section-head"><h2>철학체계 목차</h2>'+h("work","저작 개요")+'</div><div class="home-end-links">'+h("preface","서문")+' '+h("introduction","서론")+' '+h("conclusion","결론")+' '+facet("appendix","부록")+'</div><div class="catalog-controls"><button type="button" id="expand-parts" class="text-button" hidden>모두 펼치기</button><button type="button" id="collapse-parts" class="text-button" hidden>접기</button></div><div class="part-columns"><div>'+parts.slice(0,half).map(part).join("")+'</div><div>'+parts.slice(half).map(part).join("")+'</div></div></section>':"";
 const rr=recent.filter(x=>x&&map.has(x.id)).slice(0,3);
 const rec=rr.length?'<section class="simple-recent"><div class="home-section-head"><h2>최근 열람</h2><button type="button" id="clear-recent" class="text-button">지우기</button></div><ul class="home-links">'+rr.map(x=>'<li>'+link(x.id,null,x.at)+'</li>').join("")+'</ul></section>':"";
 const indexes='<aside class="simple-index" aria-label="명제와 개념"><section><div class="home-section-head"><h2>명제와 개념</h2><a href="'+esc(indexURL("",""))+'">전체 색인</a></div><ul class="home-links">'+[["proposition","핵심 명제"],["maxim","한문 명제"],["term","핵심 용어"],["motto","통합 모토"]].map(([k,t])=>'<li>'+facet(k,t)+'<small>'+count(k)+'개</small></li>').join("")+'</ul><p class="home-end-links">'+h("maxims","한문 명제집 전체")+'</p><details class="compact-details"><summary>핵심 용어 바로가기</summary><ul class="term-list">'+kind("term").map(t=>'<li>'+link(t.id)+'</li>').join("")+'</ul></details></section>'+rec+'</aside>';
 return '<div class="home-page simple-home"><section class="home-title simple-intro"><h1>'+esc(work?.title||"Thoughts")+'</h1><p class="home-subtitle">인간 존재와 옳음의 추구에 관한 통합적 개방철학</p><p class="home-abstract">존재와 유한성, 앎과 옳음, 가치와 사랑, 선택과 책임을 탐구하는 철학 문헌 아카이브.</p></section>'+primary+'<div class="simple-library">'+catalog+indexes+'</div></div>';
});
if(typeof window!=="undefined")window.renderThoughtsHome=function(ctx){
 let recent=[];try{recent=JSON.parse(localStorage.getItem("thoughts-recent")||"[]")}catch{}if(!Array.isArray(recent))recent=[];
 ctx.main.innerHTML=window.thoughtsHomeHTML({...ctx,recent});
 const e=document.getElementById("expand-parts"),c=document.getElementById("collapse-parts");
 if(e){e.hidden=false;e.addEventListener("click",()=>ctx.main.querySelectorAll(".home-part").forEach(d=>d.open=true))}
 if(c){c.hidden=false;c.addEventListener("click",()=>ctx.main.querySelectorAll(".home-part").forEach(d=>d.open=false))}
 document.getElementById("clear-recent")?.addEventListener("click",()=>{try{localStorage.removeItem("thoughts-recent")}catch{}ctx.main.querySelector(".simple-recent")?.remove();document.getElementById("query")?.focus()});
};
