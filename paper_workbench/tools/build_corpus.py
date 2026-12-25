from __future__ import annotations
import json, re, sys, time
from pathlib import Path
import requests
import fitz
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
PAPERS = DATA / 'papers'
PAPERS.mkdir(parents=True, exist_ok=True)
S = requests.Session()
S.headers.update({'User-Agent':'Stereo-XFactor-PaperWorkbench/0.1 (mailto:research@example.com)'})
QUERIES = [
 'all:"self-supervised" AND (all:depth OR all:stereo)',
 'all:"camera pose" AND (all:view OR all:geometry)',
 'all:"novel view synthesis" AND (all:stereo OR all:camera)',
 'all:"visual odometry" AND all:self-supervised',
 'all:"multi-view" AND all:representation AND all:geometry',
]

def clean(s): return re.sub(r'\s+', ' ', s or '').strip()
def slug(s,i): return f'{i:02d}-'+re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')[:70]
def split_sentences(text):
    text=text.replace('\u00ad','').replace('\ufb01','fi').replace('\ufb02','fl')
    text=re.sub(r'(?<=\w)\n(?=\w)',' ',text); text=re.sub(r'\s+',' ',text)
    # Sentence boundaries after punctuation followed by a capital or opening bracket.
    ps=re.split(r'(?<=[.!?])\s+(?=[A-Z\[])',text)
    out=[]
    for p in ps:
        p=clean(p)
        if len(p)<35 or len(p)>1200 or p.count(' ')<5: continue
        if re.match(r'^(figure|table|appendix|algorithm|equation)\s*\d',p,re.I): continue
        out.append(p)
    return out

def api_query(q,start=0,max_results=20):
    time.sleep(3)
    r=S.get('https://export.arxiv.org/api/query',params={'search_query':q,'start':start,'max_results':max_results,'sortBy':'relevance'},timeout=90)
    r.raise_for_status()
    soup=BeautifulSoup(r.content,'html.parser')
    out=[]
    for e in soup.find_all('entry'):
        aid=clean(e.id.text).rsplit('/abs/',1)[-1]
        title=clean(e.title.text)
        if not aid or not title: continue
        out.append({'id':aid,'title':title,'year':clean(e.published.text)[:4],'url':f'https://arxiv.org/abs/{aid}','pdf_url':f'https://export.arxiv.org/pdf/{aid}.pdf','authors':[clean(a.find('name').text) for a in e.find_all('author')[:8]],'abstract':clean(e.summary.text)})
    return out

def main():
    existing=[]
    existing_path=DATA/'corpus_full.json'
    if existing_path.exists():
        try:
            old=json.loads(existing_path.read_text())
            by_paper={}
            for p in old.get('papers',[]): by_paper[p['id']]=p
            for s in old.get('sentences',[]):
                pid=s.get('paper_id')
                if pid in by_paper: by_paper[pid].setdefault('sentences',[]).append(s)
            existing=list(by_paper.values())
            print('resume existing',len(existing),sum(len(p.get('sentences',[])) for p in existing))
        except Exception as e: print('resume failed',e,file=sys.stderr)
    papers=[]; seen=set()
    for q in QUERIES:
        try:
            for p in api_query(q,0,20):
                if p['id'] in seen: continue
                seen.add(p['id']); papers.append(p)
                if len(papers)>=60: break
        except Exception as e: print('query failed',q,e,file=sys.stderr)
        if len(papers)>=60: break
    print('candidates',len(papers))
    existing_ids={p.get('url','').rsplit('/abs/',1)[-1] for p in existing}
    records=list(existing); failed=[]
    for i,p in enumerate(papers,1):
        if p.get('id') in existing_ids or p.get('url','').rsplit('/abs/',1)[-1] in existing_ids: continue
        ident=slug(p['title'],i); pdf_path=PAPERS/(ident+'.pdf'); txt_path=PAPERS/(ident+'.txt')
        try:
            if not pdf_path.exists():
                r=S.get(p['pdf_url'],timeout=45)
                r.raise_for_status()
                if len(r.content)<50000: raise RuntimeError(f'small response {len(r.content)}')
                pdf_path.write_bytes(r.content)
            doc=fitz.open(pdf_path); text=clean('\n'.join(page.get_text('text') for page in doc))
            if len(text)<1000: raise RuntimeError('text extraction too short')
            txt_path.write_text(text,encoding='utf-8'); ss=split_sentences(text)
            rec={**p,'id':ident,'text_path':'papers/'+txt_path.name,'sentence_count':len(ss),'source_type':'arXiv open-access PDF','usage_label':'原论文逐字句，保留来源和位置；直接引用需按许可和引用规范处理','sentences':[]}
            for n,s in enumerate(ss,1): rec['sentences'].append({'id':f'{ident}-s{n:04d}','text':s,'paper_id':ident,'paper':p['title'],'year':p['year'],'url':p['url'],'topic':'待标注','usage':'原论文全文抽取','source_type':'原论文逐字句'})
            records.append(rec); print(f'[{i:02d}] ok {len(ss):4d} {p["title"][:78]}')
            flat=[s for pp in records for s in pp['sentences']]
            (DATA/'corpus_full.json').write_text(json.dumps({'version':'0.1-arxiv-fulltext','generated':'2026-12-25','paper_count':len(records),'sentence_count':len(flat),'papers':[{k:pp[k] for k in ('id','title','year','authors','url','pdf_url','text_path','sentence_count','source_type','usage_label')} for pp in records],'sentences':flat},ensure_ascii=False),encoding='utf-8')
        except Exception as e:
            # Keep going when one source is unavailable.
            failed.append({'title':p['title'],'url':p['url'],'error':str(e)}); print(f'[{i:02d}] FAIL {p["title"][:78]} :: {e}',file=sys.stderr)
    (DATA/'papers.json').write_text(json.dumps({'version':'0.1-arxiv-fulltext','generated':'2026-12-25','paper_count':len(records),'failed':failed,'papers':records},ensure_ascii=False),encoding='utf-8')
    flat=[s for p in records for s in p['sentences']]
    (DATA/'corpus_full.json').write_text(json.dumps({'version':'0.1-arxiv-fulltext','generated':'2026-12-25','paper_count':len(records),'sentence_count':len(flat),'papers':[{k:p[k] for k in ('id','title','year','authors','url','pdf_url','text_path','sentence_count','source_type','usage_label')} for p in records],'sentences':flat},ensure_ascii=False),encoding='utf-8')
    print('SUCCESS papers',len(records),'sentences',len(flat),'failed',len(failed))
if __name__=='__main__': main()
