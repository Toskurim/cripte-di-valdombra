#!/usr/bin/env python3
"""Estrae dal gioco (index.html) le regole e le salva come modulo per l'arbitro: motore.js
Uso: python3 costruisci.py ../v3.11/index.html motore.js"""
import re,sys
src=open(sys.argv[1],encoding="utf-8").read()
a=src.index("/* =====================================================================\n   HOLLOWBELL"); b=src.index("/* =====================================================================\n   ARCHIVIO")
corpo=src[a:b]
# pezzi delle regole definiti piu' avanti nel file: si prendono per nome
def prendi(nome):
    m=re.search(r"^(?:async )?function "+re.escape(nome)+r"\(|^(?:const|let) "+re.escape(nome)+r"\b",src,re.M)
    if not m: raise SystemExit("manca "+nome)
    i=m.start(); # fino alla fine della dichiarazione: riga che chiude a livello 0
    righe=src[i:].split("\n"); out=[]; prof=0; ins=None
    for r in righe:
        out.append(r)
        j=0
        while j<len(r):
            c=r[j]
            if ins:
                if c=="\\": j+=1
                elif c==ins: ins=None
            elif c in "\"'`": ins=c
            elif c=="/" and r[j+1:j+2]=="/": break
            elif c in "([{": prof+=1
            elif c in ")]}": prof-=1
            j+=1
        if prof<=0 and not ins: break
    return "\n".join(out)
EXTRA=sys.argv[3].split(",") if len(sys.argv)>3 and sys.argv[3] else []
extra="\n".join(prendi(n) for n in EXTRA)
testa='''// GENERATO da costruisci.py a partire da index.html: non modificare a mano.
const document={getElementById(){ return null; },querySelectorAll(){ return []; },createElement(){ return {getContext(){ return null; },style:{}}; }}, window={scrollTo(){}}, localStorage={getItem(){ return null; },setItem(){},removeItem(){}};
const navigator={}, location={search:"",pathname:"/",href:""}, performance={now:()=>Date.now()};
'''
coda='''
export { Motore, VERSIONE, clona, mappaDi, MAPPE, BIOMI, MOSTRI, CLASSI, effetti, vitaMax, camminabile, DIR, Arena };
'''
open(sys.argv[2],"w",encoding="utf-8").write(testa+corpo+"\n"+extra+coda)
print("scritto",len(testa+corpo+extra+coda))
