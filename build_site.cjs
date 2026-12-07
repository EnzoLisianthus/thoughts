/* Node.js >=18, zero dependencies. Source: wiki-data.js. */
function generate(data,shell,home,site="https://enzolisianthus.github.io/thoughts/"){
 if(!/^https?:\/\/[^?#]+$/.test(site))throw Error("Invalid canonical root");if(!site.endsWith("/"))site+="/";
 const pages=data.pages||[],map=new Map(pages.map(p=>[p.id,p])),out={};
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const kinds={work:"저작",collection:"명제집",part:"부",group:"분류",chapter:"장",section:"서문·결론",appendix:"부록",maxim:"한문 명제",motto:"통합 모토",proposition:"핵심 명제",term:"용어"};
 const plain=s=>String(s||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/§\d+\.\d+/g,"").replace(/\s+/g," ").trim();
 const cut=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join("")+"…":s;
 const path=id=>!id?"":id==="index"||id==="about"?id+"/":"read/"+id+"/",canonical=id=>site+path(id);
 const ancestors=p=>{const a=[],seen=new Set();while(p?.parent&&map.has(p.parent)&&!seen.has(p.parent)){seen.add(p.parent);p=map.get(p.parent);a.unshift(p)}return a};
 const params=(q,k)=>[q?["q",q]:null,k?["kind",k]:null].filter(Boolean).map(([a,b])=>a+"="+encodeURIComponent(b)).join("&");
 for(const p of pages)if(!/^[a-z0-9-]+$/.test(p.id)||map.get(p.id)!==p)throw Error("Invalid or duplicate ID "+p.id);
 if(map.size!==pages.length)throw Error("Duplicate IDs");
 for(const id of ["","index","about",...pages.map(p=>p.id)]){
  const p=map.get(id),root=p?"../../":id?"../":"./",url=(x,at)=>root+path(x)+(at?"#"+encodeURIComponent(at):""),indexURL=(q="",k="")=>url("index")+(params(q,k)?"?"+params(q,k):"");
  const link=(x,label,at)=>'<a href="'+esc(url(x,at))+'">'+esc(label||map.get(x)?.title||x)+'</a>';
  const title=(p?(p.kind==="maxim"?p.title.replace(/^\d+\.\s*/,"")+(p.summary?" — "+p.summary:""):p.id==="work"?p.title+" — 인간 존재와 옳음의 추구에 관한 통합적 개방철학":p.title):id==="index"?"전체 문헌 색인":id==="about"?"아카이브 소개":"實·虛·知·愛 — 철학 아카이브")+" | Thoughts";
  let desc=p?plain(p.summary):"";
  if(p?.kind==="maxim")desc=[...String(p.html).matchAll(/<p>([\s\S]*?)<\/p>/g)].slice(0,2).map(x=>plain(x[1])).join(" — ");
  if(p?.id==="work")desc="인간 존재와 옳음의 추구에 관한 통합적 개방철학. 존재의 유한성, 인식세계의 확장, 가치의 발생과 독립성, 선택과 책임을 탐구합니다.";
  if(!desc&&p)desc=plain(p.html)||(p.children||[]).map(x=>map.get(x)?.title).filter(Boolean).join(" · ");
  if(!desc)desc=id==="index"?"實·虛·知·愛의 전체 문헌과 핵심 명제, 한문 명제, 용어 색인.":id==="about"?"Thoughts 철학 문헌 아카이브의 독해와 참조 방식.":"實·虛·知·愛: 인간 존재와 옳음의 추구에 관한 통합적 개방철학. 철학 저작과 명제를 읽고 탐색하는 문헌 아카이브.";
  desc=cut(desc,155);
  const rewrite=h=>String(h||"").replace(/href="#\/([^"?]*)(?:\?([^"]*))?"/g,(_,raw,qs)=>{const dest=decodeURIComponent(raw);if(!map.has(dest)&&dest!==""&&dest!=="index"&&dest!=="about")throw Error("Unknown link "+dest);const at=(qs||"").match(/(?:^|&)at=([^&]*)/);return 'href="'+esc(url(dest,at?decodeURIComponent(at[1]):""))+'"'});
  const list=ids=>'<ul class="section-list">'+ids.filter(x=>map.has(x)).map(x=>'<li>'+link(x)+'<small>'+esc(kinds[map.get(x).kind]||"")+'</small></li>').join("")+'</ul>';
  const refs=a=>'<ul class="ref-list">'+a.map(r=>'<li>'+link(r.id,null,r.anchor)+(r.label?'<small>'+esc(r.label)+(r.anchor?' · '+esc(r.anchor):"")+'</small>':"")+'</li>').join("")+'</ul>';
  let content,view;
  if(p){
   view="doc";const trail=ancestors(p),siblings=pages.filter(x=>x.parent===p.parent&&x.kind===p.kind),i=siblings.indexOf(p),prev=siblings[i-1],next=siblings[i+1];
   const toc=(p.toc||[]).map(t=>link(p.id,t.title,t.id)).join("");
   const rel=[["이 문헌의 참조",p.refs||[]],["이 문헌을 참조하는 문헌",p.backlinks||[]]].filter(([,a])=>a.length).map(([t,a])=>'<h2>'+t+'</h2>'+[["explicit","원문 명시 참조"],["mention","동일 문언·용어 출현"]].map(([type,label])=>{const b=a.filter(r=>r.type===type);return b.length?'<h3>'+label+'</h3>'+refs(b):""}).join("")).join("");
   content='<nav class="breadcrumb" aria-label="현재 위치">'+link("","홈")+trail.map(x=>'<span class="sep">/</span>'+link(x.id)).join("")+'</nav><header class="doc-head"><h1>'+esc(p.title)+'</h1><div class="doc-meta">'+esc(kinds[p.kind]||"문헌")+'</div></header>'+(toc?'<details class="compact-details"><summary>본문 목차</summary><nav class="static-toc">'+toc+'</nav></details>':"")+((p.children||[]).length?'<section><h2 class="section-heading">하위 문헌</h2>'+list(p.children)+'</section>':"")+'<article class="body" id="article">'+rewrite(p.html)+'</article>'+(rel?'<section class="links-block"><details><summary>관련 문헌 · 참조와 역링크</summary>'+rel+'</details></section>':"")+((prev||next)?'<nav class="prevnext" aria-label="이전 다음 문헌">'+(prev?link(prev.id,"← "+prev.title):"<span></span>")+(next?link(next.id,next.title+" →"):"")+'</nav>':"");
  }else if(id==="index"){view="index";content='<h1 class="index-title">전체 문헌 색인</h1><p class="lead">문헌 '+pages.length+'개</p><div class="static-directory">'+Object.entries(kinds).map(([k,t])=>{const items=pages.filter(p=>p.kind===k);return items.length?'<details><summary>'+esc(t)+' · '+items.length+'개</summary>'+list(items.map(p=>p.id))+'</details>':""}).join("")+'</div>'}
  else if(id==="about"){view="about";content='<h1 class="index-title">소개</h1><div class="body"><p>Thoughts는 철학 문헌과 명제를 보존하고 읽기 위한 아카이브입니다.</p><h2>참조의 구분</h2><p>원문에서 장·절·문단·명제 번호를 직접 언급한 경우와, 동일한 문언이나 용어가 나타나는 경우를 구분합니다. 용어 연결은 탐색을 돕기 위한 것이며 논리적 동치나 영향 관계를 의미하지 않습니다.</p><h2>열람</h2><p>문헌과 문단에는 고유 주소가 부여됩니다.</p><p>'+link("index","전체 색인")+'</p></div>'}
  else{view="home";content=home({pages,map,esc,url,indexURL,link})}
  const nodes=[{"@type":"WebSite","@id":site+"#website",url:site,name:"Thoughts",inLanguage:"ko"},{"@type":"WebPage","@id":canonical(id)+"#page",url:canonical(id),name:title,description:desc,inLanguage:"ko",isPartOf:{"@id":site+"#website"}}];
  if(p){nodes.push({"@type":"CreativeWork","@id":canonical(id)+"#work",name:p.title,url:canonical(id),description:desc,inLanguage:"ko",...(p.parent?{isPartOf:{"@id":canonical(p.parent)+"#work"}}:{})});nodes[1].mainEntity={"@id":canonical(id)+"#work"}}
  if(id){const crumbs=[{id:"",title:"홈"},...(p?ancestors(p):[]),{id,title:p?.title||(id==="index"?"전체 색인":"소개")}];nodes.push({"@type":"BreadcrumbList",itemListElement:crumbs.map((x,i)=>({"@type":"ListItem",position:i+1,name:x.title,item:canonical(x.id)}))})}
  const ld=JSON.stringify({"@context":"https://schema.org","@graph":nodes}).replace(/</g,"\\u003c");
  const meta='<title>'+esc(title)+'</title>\n<meta name="description" content="'+esc(desc)+'">\n<link rel="canonical" href="'+esc(canonical(id))+'">\n<meta name="robots" content="index,follow,max-image-preview:large">\n<meta property="og:type" content="'+(p?"article":"website")+'">\n<meta property="og:site_name" content="Thoughts">\n<meta property="og:title" content="'+esc(title)+'">\n<meta property="og:description" content="'+esc(desc)+'">\n<meta property="og:url" content="'+esc(canonical(id))+'">\n<meta property="og:image" content="'+esc(site+"icons/icon-512.png")+'">\n<meta property="og:image:alt" content="Thoughts 아이콘">\n<meta name="twitter:card" content="summary">\n<script type="application/ld+json">'+ld+'</script>';
  const html=shell.replace(/(href|src)="(favicon\.ico|favicon\.svg|icons\/[^"]+|manifest\.webmanifest|[^"/]+\.(?:css|js))"/g,(_,a,x)=>a+'="'+root+x+'"').replace(/href="#\/([^"]*)"/g,(_,x)=>'href="'+esc(url(x))+'"').replaceAll("@@ROOT@@",root).replace("@@ROUTE@@",esc(id)).replace("@@VIEW@@",view).replace("@@SEO_HEAD@@",()=>meta).replace("@@CONTENT@@",()=>content);
  if(/@@(?:ROOT|ROUTE|VIEW|SEO_HEAD|CONTENT)@@/.test(html))throw Error("Unresolved template");
  out[path(id)+"index.html"]=html;
 }
 out["sitemap.xml"]='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+["","index","about",...pages.map(p=>p.id)].map(id=>"  <url><loc>"+esc(canonical(id))+"</loc></url>").join("\n")+"\n</urlset>\n";
 return out;
}
function validate(out,site="https://enzolisianthus.github.io/thoughts/"){
 if(!site.endsWith("/"))site+="/";
 function resolve(file,href){if(/^[a-z][a-z0-9+.-]*:/i.test(href)||href.startsWith("//"))return null;let p=href.split(/[?#]/)[0],parts=file.split("/").slice(0,-1);if(p)for(const seg of p.split("/")){if(!seg||seg===".")continue;if(seg==="..")parts.pop();else parts.push(seg)}return parts.join("/")+(parts.length?"/":"")+"index.html"}
 let links=0,anchors=0,htmlPages=0;
 for(const [file,html] of Object.entries(out)){if(!file.endsWith("index.html"))continue;htmlPages++;const can=html.match(/rel="canonical" href="([^"]+)"/)?.[1];if(can!==site+file.slice(0,-10))throw Error("Canonical "+file);JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);for(const m of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)){let dest=resolve(file,m[1]);if(dest===null)continue;if(!out[dest])throw Error("Broken "+file+" -> "+m[1]);links++;const hash=m[1].split("#")[1];if(hash){const at=decodeURIComponent(hash);if(!out[dest].includes('id="'+at+'"'))throw Error("Broken anchor "+file+" "+m[1]);anchors++}}}
 return {htmlPages,links,anchors};
}
if(typeof module==="object"&&module.exports){module.exports={generate,validate};if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),path=require("node:path"),data=JSON.parse(fs.readFileSync("wiki-data.js","utf8").replace(/^window\.THOUGHTS_WIKI\s*=\s*/,"").replace(/;\s*$/,""));const site=process.argv.slice(2).find(a=>!a.startsWith("--"));const out=generate(data,fs.readFileSync("site-template.txt","utf8"),require("./home.js"),site);const stats=validate(out,site);const check=process.argv.includes("--check");for(const [file,html] of Object.entries(out)){if(check){if(!fs.existsSync(file)||fs.readFileSync(file,"utf8")!==html)throw Error("Stale generated file: "+file)}else{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html)}}console.log((check?"Checked ":"Generated ")+JSON.stringify(stats));}}
