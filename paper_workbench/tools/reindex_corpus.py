import json, re
from pathlib import Path
import fitz

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data'; PAPERS=DATA/'papers'

def clean(s): return re.sub(r'\s+',' ',s or '').strip()
def split_sentences(text):
    text=text.replace('\u00ad','').replace('\ufb01','fi').replace('\ufb02','fl')
    text=re.sub(r'(?<=\w)\n(?=\w)',' ',text); text=re.sub(r'\s+',' ',text)
    parts=re.split(r'(?<=[.!?])\s+(?=[A-Z\[])',text)
    out=[]
    for p in parts:
        p=clean(p)
        if len(p)<35 or len(p)>1200 or p.count(' ')<5: continue
        if re.match(r'^(figure|table|appendix|algorithm|equation|index terms|contact email)\s*[:\-]?\s*\d?',p,re.I): continue
        if '@' in p and ' ' not in p[:40]: continue
        out.append(p)
    return out

def topic(title,text):
    s=(title+' '+text).lower()
    checks=[('尺度',['scale','metric']),('双目',['stereo','binocular','disparity']),('深度',['depth','depth estimation']),('位姿',['camera pose','ego-motion','odometry','pose']),('新视角合成',['novel view','view synthesis','nerf','gaussian splatting']),('自监督',['self-supervised','self supervised']),('多视图',['multi-view','multiview','multi view']),('几何',['geometry','geometric'])]
    for label,words in checks:
        if any(w in s for w in words): return label
    return '待标注'

d=json.loads((DATA/'corpus_full.json').read_text())
all_sent=[]; papers=[]
for p in d['papers']:
    pdf=PAPERS/(Path(p['text_path']).stem+'.pdf')
    if not pdf.exists():
        papers.append(p); continue
    doc=fitz.open(pdf); ss=[]; n=0
    for page_no,page in enumerate(doc,1):
        for text in split_sentences(page.get_text('text')):
            n+=1; s={'id':f"{p['id']}-s{n:04d}",'text':text,'paper_id':p['id'],'paper':p['title'],'year':p.get('year',''),'url':p['url'],'paper_url':p['url'],'pdf_url':p['pdf_url'],'source_url':f"{p['pdf_url']}#page={page_no}",'page':page_no,'topic':topic(p['title'],text),'usage':'原论文全文抽取','source_type':'原论文逐字句'}; ss.append(s); all_sent.append(s)
    meta={k:p[k] for k in ('id','title','year','authors','url','pdf_url','text_path','source_type','usage_label') if k in p}; meta['sentence_count']=len(ss); meta['sentences']=ss; papers.append(meta)
(DATA/'corpus_full.json').write_text(json.dumps({'version':'0.2-arxiv-fulltext-page-linked','generated':'2026-12-25','paper_count':len(papers),'sentence_count':len(all_sent),'papers':[{k:p[k] for k in ('id','title','year','authors','url','pdf_url','text_path','sentence_count','source_type','usage_label') if k in p} for p in papers],'sentences':all_sent},ensure_ascii=False),encoding='utf-8')
print('reindexed',len(papers),'papers',len(all_sent),'sentences')
