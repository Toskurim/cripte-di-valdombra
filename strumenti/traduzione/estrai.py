# Estrae i testi (letterali JS e testo HTML) da index.html. Uso: python3 estrai.py ../v3.9.1/index.html
import re,sys,json
src=open(sys.argv[1],encoding="utf-8").read() if __name__=="__main__" else ""
def letterali(js):
    """restituisce [(inizio,fine,delim,contenuto_grezzo)] dei letterali stringa; salta commenti e regex semplici"""
    out=[]; i=0; n=len(js); prev=""
    while i<n:
        c=js[i]
        if c=="/" and js[i+1:i+2]=="/": 
            j=js.find("\n",i); i=n if j<0 else j; continue
        if c=="/" and js[i+1:i+2]=="*":
            j=js.find("*/",i+2); i=n if j<0 else j+2; continue
        if c=="/" and prev in "(,=:[!&|?{};\n" :
            j=i+1; cls=False
            while j<n and (js[j]!="/" or cls) and js[j]!="\n":
                if js[j]=="\\": j+=1
                elif js[j]=="[": cls=True
                elif js[j]=="]": cls=False
                j+=1
            if j<n and js[j]=="/": i=j+1; prev="/"; continue
        if c in "\"'":
            j=i+1
            while j<n and js[j]!=c:
                if js[j]=="\\": j+=1
                j+=1
            out.append((i,j+1,c,js[i+1:j])); i=j+1; prev=c; continue
        if c=="`":
            # template: spezza in parti statiche; gestisce ${ } annidati semplici
            j=i+1; start=j
            while j<n and js[j]!="`":
                if js[j]=="\\": j+=2; continue
                if js[j]=="$" and js[j+1:j+2]=="{":
                    if j>start: out.append((start,j,"`",js[start:j]))
                    d=1; j+=2
                    while j<n and d:
                        if js[j]=="{": d+=1
                        elif js[j]=="}": d-=1
                        j+=1
                    start=j; continue
                j+=1
            if j>start: out.append((start,j,"`",js[start:j]))
            i=j+1; prev="`"; continue
        if not c.isspace(): prev=c
        i+=1
    return out
if __name__=="__main__":
    tot=[]; 
    for m in re.finditer(r"<script(?![^>]*src)[^>]*>(.*?)</script>",src,re.S):
        for a,b,d,s in letterali(m.group(1)): tot.append(s)
    import collections
    c=collections.Counter(tot)
    def testo(s): return re.search(r"[A-Za-zÀ-ÿ]{2}",s) and not re.fullmatch(r"#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)?|[a-z0-9_\-]+|[0-9. ,%pxa-z()\-]+|[a-zA-Z]+[0-9][a-zA-Z0-9]*",s)
    cand=[s for s in c if testo(s)]
    print(len(tot),len(c),len(cand),sum(len(s) for s in cand))
    json.dump(cand,open("candidati.json","w"),ensure_ascii=False,indent=0)
    low=[s for s in c if re.fullmatch(r"[a-zàèéìòù]+",s)]
    print(len(low))
