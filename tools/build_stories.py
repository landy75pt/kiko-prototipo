import re,json,sys
W='/home/claude/work/'
# scene plans: (fundo, pose, kiko position) ; paragraphs split evenly
P={
1:[('quarto','a-acenar'),('quarto','com-luz-nas-maos'),('nuvens','a-voar'),('caminho','lanterna'),('nuvens','cara-a-consolar'),('caminho','coracao'),('quarto','a-dormir')],
2:[('lanternas','mocho'),('lanternas','cara-curiosa'),('espaco','mocho'),('caminho','lanterna'),('lanternas','cara-orgulhosa'),('quarto','a-dormir')],
3:[('quarto','cara-curiosa'),('quarto','gato'),('quarto','cara-surpreendida'),('caminho','gato'),('quarto','cara-feliz'),('quarto','a-dormir')],
4:[('quarto','cara-surpreendida'),('quarto','urso'),('nuvens','urso'),('quarto','ampulheta'),('nuvens','cara-a-consolar'),('quarto','a-dormir')],
5:[('caminho','cara-surpreendida'),('quarto','coelho'),('nuvens','coelho'),('caminho','coracao'),('quarto','cara-feliz'),('quarto','a-dormir')],
6:[('farol','pinguim'),('nuvens','cara-com-sono'),('farol','pinguim'),('espaco','coracao'),('farol','cara-a-consolar'),('quarto','a-dormir')],
7:[('lanternas','raposa'),('lanternas','cara-a-consolar'),('caminho','raposa'),('lanternas','cara-feliz'),('lanternas','cara-orgulhosa'),('quarto','a-dormir')],
8:[('nuvens','leao'),('nuvens','cara-a-consolar'),('espaco','leao'),('nuvens','coracao'),('caminho','cara-feliz'),('quarto','a-dormir')],
9:[('quarto','panda'),('neve','cara-curiosa'),('neve','panda'),('praca','cara-surpreendida'),('neve','cara-feliz'),('quarto','a-dormir')],
10:[('quarto','cara-surpreendida'),('quarto','lanterna'),('neve','com-luz-nas-maos'),('quarto','coracao'),('caminho','cara-feliz'),('quarto','a-dormir')],
91:[('sala','a-acenar'),('sala','natal-arvore'),('quarto','com-luz-nas-maos'),('quarto','beijinho'),('sala','natal-arvore'),('sala','natal-familia'),('sala','a-dormir')],
92:[('nuvens','cara-com-sono'),('nuvens','natal-cachecol'),('espaco','natal-cachecol'),('neve','a-voar'),('neve','cara-feliz'),('neve','natal-cachecol'),('quarto','a-dormir')],
93:[('neve','cara-a-consolar'),('quarto','natal-presente'),('quarto','presente'),('neve','coracao'),('sala','natal-presente'),('sala','beijinho'),('quarto','a-dormir')],
94:[('farol','cara-curiosa'),('farol','natal-gorro'),('farol','lanterna'),('praca','natal-gorro'),('praca','natal-familia'),('quarto','a-dormir')],
95:[('igreja','cara-curiosa'),('quarto','natal-samichlaus'),('quarto','microfone'),('igreja','natal-samichlaus'),('igreja','cara-orgulhosa'),('quarto','a-dormir')],
96:[('sala','ampulheta'),('sala','natal-velas'),('sala','cara-curiosa'),('sala','natal-velas'),('sala','coracao'),('sala','a-dormir')],
97:[('sala','natal-gritti'),('neve','gato'),('neve','natal-gritti'),('igreja','gato'),('sala','coracao'),('quarto','a-dormir')],
98:[('lanternas','natal-christkind'),('lanternas','cao'),('caminho','lanterna'),('lanternas','natal-christkind'),('neve','natal-treno'),('quarto','a-dormir')],
99:[('quarto','cara-a-consolar'),('sala','rato'),('sala','com-luz-nas-maos'),('praca','rato'),('sala','natal-familia'),('quarto','a-dormir')],
100:[('sala','natal-familia'),('espaco','a-voar'),('nuvens','natal-treno'),('espaco','com-luz-nas-maos'),('praca','coracao'),('quarto','a-dormir')],
}
COL={'u4YHsS.md':('c1','Medo do escuro e sentimentos'),'yir6Vj.md':('natal','Natal com o Kiko')}
out=[]
def clean(s):
    s=s.replace('\\\n','\n').strip()
    s=re.sub(r'\*([^*\n]+)\*',r'\1',s)  # remove italics markers
    return s.replace('*','')
for fn,(cid,cname) in COL.items():
    t=open(W+fn).read()
    for part in re.split(r'\n## ',t)[1:]:
        head,_,body=part.partition('\n')
        num,title=head.split('. ',1); num=int(num)
        blocks=[b.strip() for b in body.split('\n\n') if b.strip()]
        meta=blocks.pop(0); m=re.match(r'\*Kiko: (.*?) · Cenário: (.*?) · Lição: (.*?)\*',meta)
        kform,cen,lic=m.groups()
        paras=[]
        for b in blocks:
            if b.startswith('*Versão'): continue
            if b.startswith('*Dorme'): break
            if b.startswith('---'): break
            paras.append(clean(b))
        plan=P[num]; n=len(plan)
        # split by cumulative words evenly
        wc=[len(p.split()) for p in paras]; tot=sum(wc); acc=0; scenes=[[] for _ in plan]
        for i,p in enumerate(paras):
            k=min(n-1,int(acc/tot*n)); scenes[k].append(i); acc+=wc[i]
        # last paragraphs -> sleeping scene: force final 2 paragraphs into last scene
        sc=[]
        for (bg,pose),idx in zip(plan,scenes):
            if idx: sc.append({'fundo':bg,'kiko':pose,'de':idx[0]})
        out.append({'id':num,'col':cid,'titulo':title,'kikoEm':kform,'cenario':cen,'licao':lic,
          'palavras':tot,'paragrafos':paras,'cenas':sc,'audio':None})
js='// Gerado por tools/build_stories.py a partir dos textos aprovados. Não editar à mão.\nwindow.KIKO_HISTORIAS='+json.dumps(out,ensure_ascii=False,indent=0)+';\n'
open(sys.argv[1],'w').write(js)
print(len(out),[ (o['id'],len(o['cenas'])) for o in out])
