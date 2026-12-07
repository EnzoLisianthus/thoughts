#!/usr/bin/env python3
"""Build a read-only wiki index from the supplied Korean monograph. Python 3.10+."""
import argparse, json, re, html
from pathlib import Path
from markdown_it import MarkdownIt
from bs4 import BeautifulSoup, NavigableString

CHAPTER = re.compile(r'^## 제(\d+)장\.\s*(.*)$')
PART = re.compile(r'^# 제(\d+)부\.\s*(.*)$')
APPENDIX = re.compile(r'^# 부록 ([A-Z])\.\s*(.*)$')
MAXIM = re.compile(r'^## (\d{2})\.\s*(.*)$')
PID = re.compile(r'<span class="pid" id="(p\d+-\d+)">(§\d+\.\d+)</span>')

def build(text):
    pages=[]; current=None; part=None; maxims=False
    def start(id,title,kind,parent=None,source_heading='',line=1,generated=False):
        nonlocal current
        current=dict(id=id,title=title,kind=kind,parent=parent,sourceHeading=source_heading,sourceLine=line,generated=generated,lines=[])
        pages.append(current);return current
    start('work','實·虛·知·愛','work')
    for n,line in enumerate(text.splitlines(),1):
        if line.startswith('# 實·虛·知·愛 — 한문 명제집'):
            maxims=True;part=None;start('maxims','實·虛·知·愛 — 한문 명제집','collection',None,line,n);continue
        if m:=PART.match(line):
            num=int(m[1]);part=('maxim-part-' if maxims else 'part-')+f'{num:02d}';start(part,line[2:],'group' if maxims else 'part','maxims' if maxims else 'work',line,n);continue
        if not maxims and (m:=CHAPTER.match(line)):
            start(f'ch-{int(m[1]):02d}',line[3:],'chapter',part,line,n);continue
        if not maxims and (m:=APPENDIX.match(line)):
            start('appendix-'+m[1].lower(),line[2:],'appendix','work',line,n);continue
        if not maxims and line.startswith('# 독해를 위한 서문'):
            start('preface',line[2:],'section','work',line,n);continue
        if not maxims and line.startswith('# 서론.'):
            start('introduction',line[2:],'section','work',line,n);continue
        if not maxims and line.startswith('# 결론.'):
            start('conclusion',line[2:],'section','work',line,n);continue
        if maxims and (m:=MAXIM.match(line)):
            start('maxim-'+m[1],line[3:],'maxim',part,line,n);continue
        if maxims and line.startswith('## 철학적 모토'):
            start('motto-philosophy',line[3:],'motto',part,line,n);continue
        if maxims and line.startswith('## 인간적 모토'):
            start('motto-human',line[3:],'motto',part,line,n);continue
        if maxims and line=='## 맺음말':
            start('maxims-conclusion','맺음말','section','maxims',line,n);continue
        if n==1 and line.startswith('# '):
            current['sourceHeading']=line;continue
        current['lines'].append(line)
    # Derivative reference pages preserve the exact source row / definition, without adding doctrine.
    g=next(p for p in pages if p['id']=='appendix-g')
    for i,line in enumerate(g['lines'],g['sourceLine']+1):
        if m:=re.match(r'^\| (P\d{2}) \| (.*?) \| (.*?) \| (.*?) \|$',line):
            start(m[1].lower(),m[1]+' '+m[2],'proposition','appendix-g','',i,True)['lines']=[m[2],'','**지위:** '+m[3],'','**본문:** '+m[4]]
    pre=next(p for p in pages if p['id']=='preface')
    in_terms=False; term=0
    for i,line in enumerate(pre['lines'],pre['sourceLine']+1):
        if line=='## 독해의 기준과 용어': in_terms=True;continue
        if in_terms and line.startswith('## '): break
        if in_terms and (m:=re.match(r'^- \*\*(.*?)\*\*:\s*(.*)',line)):
            term+=1;start(f'term-{term:02d}',m[1],'term','preface','',i,True)['lines']=[m[2]]
    ids={p['id'] for p in pages}; byid={p['id']:p for p in pages}
    md=MarkdownIt('commonmark',{'html':False,'breaks':False,'linkify':False}).enable('table')
    anchors={}; pidowners={}
    for p in pages:
        raw='\n'.join(p.pop('lines')).strip('\n');p['markdown']=raw
        for m in PID.finditer(raw):
            if m[1] in pidowners: raise ValueError('Duplicate paragraph: '+m[1])
            pidowners[m[1]]=p['id']
        # Markdown HTML is disabled. Only known paragraph markers become HTML via a token placeholder.
        marked=PID.sub(lambda m:f'WIKIPIDSTART{m[1]}WIKIPIDEND',raw)
        soup=BeautifulSoup(md.render(marked),'html.parser')
        toc=[]; counts={}
        for h in soup.find_all(re.compile(r'^h[1-6]$')):
            title=h.get_text();key=re.sub(r'[^\w-]+','-',title,flags=re.U).strip('-').lower() or 'section';counts[key]=counts.get(key,0)+1
            num=re.match(r'^(\d+)\.\s',title);anchor=('s-'+num[1].zfill(2) if num else 'sec-'+key)+(('-'+str(counts[key])) if counts[key]>1 else '');h['id']=anchor;toc.append(dict(id=anchor,title=title,level=int(h.name[1])))
        for node in list(soup.find_all(string=re.compile('WIKIPIDSTART'))):
            chunks=re.split(r'(WIKIPIDSTARTp\d+-\d+WIKIPIDEND)',str(node));new=[]
            for chunk in chunks:
                if m:=re.fullmatch(r'WIKIPIDSTART(p(\d+)-(\d+))WIKIPIDEND',chunk):
                    a=soup.new_tag('a',id=m[1],href='#/'+p['id']+'?at='+m[1]);a['class']='paragraph-id';a.string='§'+m[2]+'.'+m[3];new.append(a)
                elif chunk:new.append(NavigableString(chunk))
            for x in new:node.insert_before(x)
            node.extract()
        p['toc']=toc; anchors[p['id']]={x['id'] for x in toc}|{k for k,v in pidowners.items() if v==p['id']};p['_soup']=soup
    # Exact title terms only: no automatic links to broad single-character concepts.
    aliases={}
    for p in pages:
        if p['kind']=='maxim':
            name=re.sub(r'^\d{2}\.\s*','',p['title']);
            for alias in name.split(' · '):
                if len(alias)>=4:aliases[alias]=p['id']
        if p['kind']=='term' and len(p['title'])>=4 and '(' not in p['title'] and ',' not in p['title']:aliases[p['title']]=p['id']
    aliases.update({'사유적 승리':'ch-27','가치의 독립성':'ch-61','선택·책임·감당':'ch-20','논리적 정합성과 사실적 진실':'ch-14','미답과 결함':'ch-64','인식세계의 확장':'ch-25'})
    aliases={k:v for k,v in aliases.items() if v in ids}
    alias_rx='|'.join(re.escape(x) for x in sorted(aliases,key=len,reverse=True))
    refs_rx=re.compile(r'§\d{2}\.\d{3}(?:[–~]\d{2}\.\d{3})?|제\d+(?:[·–~～-]\d+)*장(?:\s*\d+(?:[·–~～-]\d+)*절)?|부록\s*[A-J](?![A-Za-z])|(?<![\w])P\d{2}(?!\d)'+('|' +alias_rx if alias_rx else ''))
    def targets(s):
        if s.startswith('§'):
            out=[]
            for a,b in re.findall(r'(\d{2})\.(\d{3})',s):
                key=f'p{a}-{b}';
                if key in pidowners:out.append((pidowners[key],key))
            return out,'explicit'
        if s.startswith('제') and '장' in s:
            raw=s[1:s.index('장')]; nums=[]
            for bit in raw.split('·'):
                values=[int(x) for x in re.split('[–~～-]',bit)]
                nums.extend(range(values[0],values[-1]+1) if len(values)>1 else values)
            out=[]; sect=re.search(r'장\s*(\d+(?:[·–~～-]\d+)*)절',s)
            for n in nums:
                target=f'ch-{n:02d}'
                if target not in ids:continue
                if sect and len(nums)==1:
                    sn=[]
                    for bit in sect[1].split('·'):
                        vs=[int(x) for x in re.split('[–~～-]',bit)];sn.extend(range(vs[0],vs[-1]+1) if len(vs)>1 else vs)
                    for j in sn:
                        a=f's-{j:02d}';out.append((target,a if a in anchors[target] else None))
                else:out.append((target,None))
            return out,'explicit'
        if re.fullmatch(r'P\d{2}',s):return [(s.lower(),None)] if s.lower() in ids else [],'explicit'
        if s.startswith('부록'):
            return [('appendix-'+s[-1].lower(),None)],'explicit'
        return [(aliases[s],None)],'mention'
    for p in pages:
        soup=p.pop('_soup');refs={};seen_alias=set()
        def add_ref(target,anchor,typ,label,source_anchor=None):
            if target==p['id'] or target not in ids:return
            key=(target,anchor,typ,source_anchor);refs.setdefault(key,dict(id=target,anchor=anchor,type=typ,label=label,sourceAnchor=source_anchor))
        for node in list(soup.find_all(string=True)):
            if node.parent.name in ('a','code','pre','h1','h2','h3','h4','h5','h6'):continue
            s=str(node); pos=0; new=[]
            source_marker=node.find_previous(id=True)
            source_anchor=source_marker.get('id') if source_marker and source_marker.get('id') in anchors[p['id']] else None
            for m in refs_rx.finditer(s):
                label=m[0];ts,typ=targets(label);ts=[(t,a) for t,a in ts if t in ids and t!=p['id']]
                if not ts or (typ=='mention' and label in seen_alias):continue
                if typ=='mention':seen_alias.add(label)
                new.append(NavigableString(s[pos:m.start()]));t,a=ts[0];link=soup.new_tag('a',href='#/'+t+('?at='+a if a else ''));link['class']='wiki-ref '+typ;link.string=label;new.append(link);pos=m.end()
                for t,a in ts:add_ref(t,a,typ,label,source_anchor)
            if new:
                new.append(NavigableString(s[pos:]));
                for x in new:node.insert_before(x)
                node.extract()
        p['refs']=list(refs.values());p['html']=str(soup);p['children']=[x['id'] for x in pages if x['parent']==p['id']]
        p['summary']=next((x.get_text(' ',strip=True) for x in soup.find_all('p') if x.get_text(strip=True) and not x.get_text(strip=True).startswith('§')), '')[:220]
    # Same phrase appearing in the title of a chapter and in a maxim or term is a lexical connection.
    for m in pages:
        if m['kind'] not in ('maxim','term'):continue
        names=[re.sub(r'^\d{2}\.\s*','',m['title'])]
        if m['kind']=='maxim':
            bold=re.findall(r'^\*\*(.+?)\*\*$',m['markdown'],re.M)
            if len(bold)>1 and len(bold[1])>=8:names.append(bold[1].rstrip('。.!?'))
        for c in pages:
            if c['kind']!='chapter':continue
            for name in names:
                if len(name)>=4 and name in c['title']:
                    if not any(r['id']==c['id'] for r in m['refs']):m['refs'].append(dict(id=c['id'],anchor=None,type='mention',label=name))
                    if not any(r['id']==m['id'] for r in c['refs']):c['refs'].append(dict(id=m['id'],anchor=None,type='mention',label=name))
                    break
    for p in pages:p['backlinks']=[]
    for p in pages:
        for r in p['refs']:
            byid[r['id']]['backlinks'].append(dict(id=p['id'],type=r['type'],label=r['label'],anchor=r.get('sourceAnchor'),targetAnchor=r['anchor']))
    for p in pages:
        # Preserve source order. Markdown included for source-level inspection / exact regeneration.
        p['backlinks']=list({(r['id'],r['type'],r['anchor'],r.get('targetAnchor')):r for r in p['backlinks']}.values())
    return dict(schema=1,title='實·虛·知·愛',pages=pages,paragraphs=pidowners,stats=dict(chapters=sum(p['kind']=='chapter' for p in pages),parts=sum(p['kind']=='part' for p in pages),maxims=sum(p['kind']=='maxim' for p in pages),propositions=sum(p['kind']=='proposition' for p in pages),paragraphs=len(pidowners)))

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('source',type=Path);parser.add_argument('-o','--output',type=Path,default=Path('wiki-data.js'));args=parser.parse_args()
    data=build(args.source.read_text(encoding='utf-8-sig'));args.output.write_text('window.THOUGHTS_WIKI = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8');print(data['stats'], 'pages',len(data['pages']))
if __name__=='__main__':main()
