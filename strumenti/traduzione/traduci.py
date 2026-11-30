#!/usr/bin/env python3
"""Costruisce la versione inglese del gioco.
Uso: python3 traduci.py ../vX.Y/index.html USCITA_DIR
- dizionario.json: {italiano: inglese} per i letterali JS (contenuto grezzo, cosi' com'e' nel sorgente)
- html.json: {italiano: inglese} per testo e attributi dell'HTML fisso
Stampa i letterali che sembrano testo e non hanno traduzione (da aggiungere a dizionario.json; "=" = lasciare uguale).
"""
import re,sys,json,os
from estrai import letterali
QUI=os.path.dirname(os.path.abspath(__file__))
D=json.load(open(os.path.join(QUI,"dizionario.json"),encoding="utf-8"))
H=json.load(open(os.path.join(QUI,"html.json"),encoding="utf-8"))
def proteggi(s,delim):
    out=[];i=0
    while i<len(s):
        c=s[i]
        if c=="\\": out.append(s[i:i+2]); i+=2; continue
        if c==delim or (delim=="`" and c=="$" and s[i+1:i+2]=="{"): out.append("\\"+c)
        else: out.append(c)
        i+=1
    return "".join(out)
def js(codice,mancanti):
    pezzi=[];ult=0
    for a,b,d,s in letterali(codice):
        if d=="`": ini,fin=a,b
        else: ini,fin=a+1,b-1
        if s in D:
            if D[s]!="=": pezzi.append(codice[ult:ini]); pezzi.append(proteggi(D[s],d)); ult=fin
        elif re.search(r"[a-zà-ÿ]{2}",s) and re.search(r"[ .,:!?'’«»]|^[A-ZÀ-Ý][a-zà-ÿ]+$",s) and not re.search(r"px |'Press Start|ui-monospace|^\.|^#|</?[a-z]+[ >]|[a-z-]+:[^ ;]+;|=>|https?:|\n|rgba?\(|^[a-z-]+ [0-9.]+",s): mancanti.add(s)
    pezzi.append(codice[ult:]); out="".join(pezzi)
    out=re.sub(r'art:"(il|la|lo|l\'|i|gli|le)"','art:"the"',out)
    return out
def costruisci(src):
    mancanti=set()
    parti=re.split(r"(<script(?![^>]*src)[^>]*>.*?</script>)",src,flags=re.S); out=[]
    for p in parti:
        m=re.match(r"(<script[^>]*>)(.*)(</script>)$",p,re.S)
        if m: out.append(m.group(1)+js(m.group(2),mancanti)+m.group(3))
        else:
            def testo(mm):
                t=mm.group(1); k=t.strip()
                return ">"+t.replace(k,H[k])+"<" if k in H else mm.group(0)
            seg=re.split(r"(<style.*?</style>)",p,flags=re.S)
            for i,x in enumerate(seg):
                if x.startswith("<style"): continue
                x=re.sub(r">([^<>]+)<",testo,x)
                x=re.sub(r'(placeholder|title|aria-label)="([^"]+)"',lambda mm: mm.group(1)+'="'+H.get(mm.group(2),mm.group(2))+'"',x)
                seg[i]=x
            out.append("".join(seg))
    t="".join(out)
    def rep(a,b,n=1):
        nonlocal t
        assert t.count(a)>=n,("manca",a[:60]); t=t.replace(a,b)
    rep('<html lang="it">','<html lang="en">')
    rep('href="icona-192.png"','href="../icona-192.png"')
    rep('navigator.serviceWorker.register("sw.js")','navigator.serviceWorker.register("../sw.js")')
    # lingua: il gioco italiano sta nella cartella sopra
    rep('id="bNovita"','id="bNovita"')
    rep('<a href="en/" id="bLingua" style="color:inherit;text-decoration:underline">english</a>','<a href="../" id="bLingua" style="color:inherit;text-decoration:underline">italiano</a>')
    # parole singole minuscole: solo nel loro contesto, perche' altrove sono chiavi
    for a_,b_ in [(',"monete"]',',"coins"]'),(',"materiali"]',',"materials"]'),(',"pozioni"]',',"potions"]'),(',"piume"]',',"feathers"]'),('?"ieri":','?"yesterday":'),('?"adesso":','?"now":'),('||"nessuno")))','||"none")))')]: rep(a_,b_)
    t=t.replace('const LINGUA="it"','const LINGUA="en"')
    return t,mancanti
if __name__=="__main__":
    src=open(sys.argv[1],encoding="utf-8").read(); t,man=costruisci(src)
    os.makedirs(sys.argv[2],exist_ok=True); open(os.path.join(sys.argv[2],os.path.basename(sys.argv[1])),"w",encoding="utf-8").write(t)
    print("scritto",len(t),"· senza traduzione:",len(man))
    for s in sorted(man): print("  ?",s[:110])
