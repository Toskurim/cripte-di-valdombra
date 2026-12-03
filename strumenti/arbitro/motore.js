// GENERATO da costruisci.py a partire da index.html: non modificare a mano.
const document={getElementById(){ return null; },querySelectorAll(){ return []; },createElement(){ return {getContext(){ return null; },style:{}}; }}, window={scrollTo(){}}, localStorage={getItem(){ return null; },setItem(){},removeItem(){}};
const navigator={}, location={search:"",pathname:"/",href:""}, performance={now:()=>Date.now()};
/* =====================================================================
   HOLLOWBELL · LE CRIPTE DI VALDOMBRA — v3.13
   La partita è un documento salvato in un archivio condiviso: resta lì
   finché qualcuno non fa la sua mossa, anche per giorni.
   ===================================================================== */
const VERSIONE = "3.16";

/* >>> ARCHIVIO ONLINE <<<
   Incolla qui l'indirizzo del database (Firebase Realtime Database), ad esempio
   "https://valdombra-xxxx-default-rtdb.europe-west1.firebasedatabase.app"
   Finché resta vuoto il gioco funziona solo su questo dispositivo (modalità prova). */
const DB_URL = "https://cripte-di-valdombra-default-rtdb.europe-west1.firebasedatabase.app";

const T=16, VW=11, VH=13;
const QS=new URLSearchParams(location.search);

/* ---------- dati ---------- */
const CLASSI=[
  {id:"guerriero",   nome:"Brando",  titolo:"Guerriero",    base:{vita:8,att:3,dif:2,mov:0,mag:0}},
  {id:"nano",        nome:"Durgan",  titolo:"Nano",         base:{vita:7,att:2,dif:3,mov:0,mag:0}},
  {id:"esploratrice",nome:"Lia",     titolo:"Esploratrice", base:{vita:6,att:2,dif:2,mov:1,mag:0}},
  {id:"stregone",    nome:"Merovio", titolo:"Stregone",     base:{vita:4,att:1,dif:2,mov:0,mag:3}},
];
const POTENZIAMENTI={
  guerriero:[{n:"Lama affilata",d:"+1 Attacco",s:{att:1}},{n:"Scudo di quercia",d:"+1 Difesa",s:{dif:1}},{n:"Cuore di leone",d:"+2 Vita",s:{vita:2}},{n:"Passo del veterano",d:"+1 Movimento",s:{mov:1}},{n:"Furia doppia",d:"Abilità speciale usabile una volta in più per capitolo",s:{},x:"ab"},{n:"Maestro d'armi",d:"+1 Attacco e +1 Difesa",s:{att:1,dif:1},min:10},{n:"Sangue di drago",d:"+3 Vita e +1 Movimento",s:{vita:3,mov:1},min:10},{n:"Ira fredda",d:"+2 Attacco",s:{att:2},min:19}],
  nano:[{n:"Stivali chiodati",d:"+1 Movimento",s:{mov:1}},{n:"Pelle di roccia",d:"+1 Difesa",s:{dif:1}},{n:"Ascia runica",d:"+1 Attacco",s:{att:1}},{n:"Birra dei padri",d:"+2 Vita",s:{vita:2}},{n:"Turbine instancabile",d:"Abilità speciale usabile una volta in più per capitolo",s:{},x:"ab"},{n:"Barba d'acciaio",d:"+2 Difesa",s:{dif:2},min:10},{n:"Passo del minatore",d:"+2 Movimento e +1 Vita",s:{mov:2,vita:1},min:10},{n:"Maglio dei re",d:"+2 Attacco",s:{att:2},min:19}],
  esploratrice:[{n:"Passo di vento",d:"+2 Movimento",s:{mov:2}},{n:"Frecce d'argento",d:"+1 Attacco",s:{att:1}},{n:"Mantello di foglie",d:"+1 Difesa",s:{dif:1}},{n:"Tempra dei boschi",d:"+2 Vita",s:{vita:2}},{n:"Faretra doppia",d:"Abilità speciale usabile una volta in più per capitolo",s:{},x:"ab"},{n:"Occhio di lince",d:"+1 Attacco e +1 Movimento",s:{att:1,mov:1},min:10},{n:"Pelle di serpe",d:"+1 Difesa e +2 Vita",s:{dif:1,vita:2},min:10},{n:"Freccia del destino",d:"+2 Attacco",s:{att:2},min:19}],
  stregone:[{n:"Tomo delle stelle",d:"+1 Magia",s:{mag:1}},{n:"Amuleto lunare",d:"+2 Vita",s:{vita:2}},{n:"Passo etereo",d:"+1 Movimento",s:{mov:1}},{n:"Scudo arcano",d:"+1 Difesa",s:{dif:1}},{n:"Mente profonda",d:"Abilità speciale usabile una volta in più per capitolo",s:{},x:"ab"},{n:"Grimorio proibito",d:"+2 Magia",s:{mag:2},min:10},{n:"Mantello di stelle",d:"+1 Difesa e +2 Vita",s:{dif:1,vita:2},min:10},{n:"Sapienza antica",d:"+1 Magia e un uso in più dell'abilità speciale",s:{mag:1},x:"ab",min:19}],
};
function offerte(s,i){ const r=casuale(s.seme+s.livello*13+i*7+3), U=POTENZIAMENTI[CLASSI[i].id], l=U.map((u,k)=>k).filter(k=>!(U[k].min>s.livello)); for(let k=l.length-1;k>0;k--){ const j=Math.floor(r()*(k+1)); [l[k],l[j]]=[l[j],l[k]]; } return l.slice(0,3).sort(); }
/* I luoghi: ogni bioma ha un modo suo di generare la mappa, i suoi colori e il suo tempo */
const BIOMI={
  cripta:{org:0,porte:1,lant:1,stili:1,buio:.36,meteo:null},
  villaggio:{org:0,porte:1,lant:1,stili:1,buio:.26,meteo:"lucciole",tipi:[0,3,5,6,3,7,2,5]},
  bosco:{org:1,porte:0,lant:0,buio:.30,meteo:"lucciole",tipi:[2,2,1,4,8,9,10,11]},
  grotta:{org:1,porte:0,lant:0,buio:.46,meteo:null,tipi:[1,4,7,11,11,12,4]},
  miniera:{org:1,porte:0,lant:0,buio:.40,meteo:null,tipi:[7,7,11,12,7,4,1]},
  palude:{org:1,porte:0,lant:0,buio:.32,meteo:"nebbia",tipi:[1,1,13,4,10,13,1]},
  neve:{org:1,porte:0,lant:0,buio:.12,meteo:"neve",tipi:[11,10,1,9,8,10,2]},
  deserto:{org:1,porte:0,lant:0,buio:.10,meteo:"sabbia",tipi:[11,14,9,12,15,10,14,10]},
  autunno:{org:1,porte:0,lant:0,buio:.20,meteo:"foglie",tipi:[2,10,4,8,9,10,11,2]},
  sommersa:{sassi:1,org:1,porte:0,lant:0,buio:.34,meteo:"bolle",tipi:[1,1,9,7,13,1,14,15]},
  vulcano:{sassi:1,org:1,porte:0,lant:0,buio:.38,meteo:"braci",tipi:[1,11,11,12,7,1,9]},
  biblioteca:{org:0,porte:1,lant:1,stili:1,buio:.30,meteo:"spore",tipi:[3,3,5,0,3,7,6]},
  funghi:{org:1,porte:0,lant:0,buio:.42,meteo:"spore",tipi:[4,10,4,1,11,10,13]},
  nuvole:{sassi:1,org:1,porte:0,lant:0,buio:.05,meteo:"neve",tipi:[9,11,14,15,9,1]},
  fortezza:{org:0,porte:1,lant:1,stili:1,buio:.44,meteo:"spore"},
};
const LIVELLI=[
  {titolo:"L'Atrio delle Lanterne", bioma:"cripta", tema:0, ob:"frammenti", mostri:[0,0,0,1,3],
   storia:["La campana di Valdombra non suona da cento notti. Da quando tace, le lanterne della valle si spengono una dopo l'altra.",
           "Il vecchio archivista Aldebrando vi ha consegnato una chiave d'argento: «Sotto la città dormono sette Sigilli. Il primo si è spezzato e i suoi frammenti sono sparsi nelle cripte. Trovateli, prima che lo faccia qualcun altro.»"],
   pergamene:["«Registro dell'archivio, pagina strappata: i Sigilli non tengono chiuso qualcosa. Tengono addormentato qualcuno.»","«Chi scende con la chiave d'argento risale senza ricordare perché era sceso.» — graffito di un minatore"]},
  {titolo:"La Sala delle Colonne", bioma:"cripta", tema:1, ob:"chiave", mostri:[0,1,2,3,4,2],
   storia:["Più in basso l'aria sa di pioggia. Il pavimento è coperto di impronte fresche: qualcuno è passato di qui poco prima di voi, e non era solo.",
           "In fondo a queste sale c'è la Porta di Radici. È chiusa, e chi l'ha chiusa ha nascosto la chiave in un forziere. Su una parete, inciso di fretta: «Non fidatevi di chi vi ha dato la chiave.»"],
   pergamene:["«Aldebrando è venuto di notte. Contava i passi fino alla Porta di Radici e sorrideva.» — diario di una guardia","«Selene aveva sette anni quando la campana suonò per lei. Da allora suo padre non ha più dormito.»"]},
  {titolo:"Il Giardino Sepolto", bioma:"cripta", tema:2, ob:"boss", capo:5, scorta:2, bottino:"cuorePietra", mostri:[0,2,2,4,3,1],
   storia:["Oltre la Porta di Radici si apre un giardino che non ha mai visto il sole. I fiori qui fanno luce da soli, e l'acqua canta sottovoce.",
           "Nella sala più lontana veglia il Guardiano di Pietra. Stringe in pugno il primo Sigillo, quasi ricomposto, e non lo cederà a parole."],
   pergamene:["«Il Guardiano di Pietra non odia nessuno. Fa solo ciò per cui fu scolpito: non lasciar passare.»","«Se leggi queste righe, torna indietro. Il primo Sigillo non si è spezzato da solo.»"]},
  {titolo:"Il Bosco delle Lucciole", bioma:"bosco", tema:3, ob:"frammenti", mostri:[6,6,0,3,10],
   storia:["Il cunicolo dietro il trono del Guardiano sale, sale, e sbuca tra le radici di una quercia. È notte, e il bosco sopra Valdombra brilla di lucciole.",
           "Aldebrando è passato di qui. I folletti che lo seguivano hanno perso per strada i frammenti del secondo Sigillo, e i lupi li hanno già fiutati."],
   pergamene:["«Seguite la lanterna, non le lucciole. Le lucciole portano dove vogliono loro.» — inciso su un cippo","«L'archivista paga in monete vecchie di trecento anni. Dove le prende?» — biglietto di un bandito"]},
  {titolo:"Le Grotte del Sussurro", bioma:"grotta", tema:4, ob:"chiave", mostri:[7,7,3,1,2],
   storia:["Dietro la cascata si apre una grotta dove ogni parola torna indietro cambiata. I ragni hanno teso le loro tele tra le stalagmiti.",
           "In fondo c'è il Cancello del Sussurro, e una sola chiave lo apre. Qualcuno l'ha chiusa in un forziere e ha lasciato i ragni a fare la guardia."],
   pergamene:["«Ho gridato il mio nome nella grotta. Mi ha risposto quello di mia figlia.» — A.","«Sette Sigilli, sette guardiani. Il primo era di pietra. Il secondo ha le ali.»"]},
  {titolo:"La Palude dei Fuochi Fatui", bioma:"palude", tema:5, ob:"caccia", preda:8, mostri:[1,7,6,1,3],
   storia:["Oltre il cancello la terra si fa molle. Sull'acqua nera danzano piccole fiamme azzurre che sembrano lanterne, e non lo sono.",
           "I fuochi fatui hanno già portato fuori strada Aldebrando una volta. Finché ne resta uno acceso, nessun sentiero porta dall'altra parte."],
   pergamene:["«I fuochi fatui sono lanterne di chi non ha trovato la strada di casa. Spegneteli con gentilezza.»","«Selene veniva qui a contare le rane. Diceva che cantavano il suo nome.»"]},
  {titolo:"Il Villaggio Abbandonato", bioma:"villaggio", tema:6, ob:"fuga", mostri:[10,10,2,4,3],
   storia:["Il sentiero finisce tra case dai tetti rossi, con le porte spalancate e i piatti ancora in tavola. Qui è nata Selene. Qui nessuno vive più da cento notti.",
           "I banditi si sono presi il villaggio, e non vale la pena di contarli. Raggiungete il vecchio campanile, in fondo alla via, e non fermatevi."],
   pergamene:["«La campana di Valdombra ha una gemella. Le fusero insieme, dallo stesso bronzo. Una chiude, l'altra apre.» — registro del fonditore","«Quando la bambina si ammalò, la campana suonò tre giorni. Il quarto giorno tacque, e lei dormiva.»"]},
  {titolo:"Le Miniere di Luce", bioma:"miniera", tema:8, ob:"frammenti", mostri:[7,2,4,1,10],
   storia:["Sotto il campanile una scala scende nelle vecchie miniere. I cristalli qui trattengono la luce, e con la luce i ricordi di chi è passato.",
           "Tra le vene di cristallo brillano i frammenti del secondo Sigillo. Raccoglierli significa anche vedere ciò che Aldebrando ha visto."],
   pergamene:["«In un cristallo ho visto un uomo inginocchiato davanti a un trono vuoto. Gli somigliava. Era più giovane.»","«Durgan, se leggi: la campana gemella l'ha portata sul Passo del Corvo. Non seguirlo da solo.» — tuo fratello"]},
  {titolo:"Il Passo del Corvo", bioma:"neve", tema:7, ob:"boss", capo:11, scorta:6, bottino:"zanna", mostri:[6,6,9,3,10],
   storia:["Le miniere sbucano in alta montagna. Nevica, il vento taglia la faccia e sul sentiero ci sono orme di lupo grandi come scudi.",
           "Il branco non lascia passare nessuno. Finché il Capobranco è in piedi, il passo resta chiuso."],
   pergamene:["«I lupi del passo non mangiano i viandanti. Li riportano indietro. Qualcuno glielo ha chiesto.»","«Ho lasciato la mia lanterna qui. Lassù non serve: la campana fa luce da sola.» — A."]},
  {titolo:"La Vetta della Campana Gemella", bioma:"neve", tema:7, ob:"boss", capo:12, scorta:9, bottino:"scagliaDrago", mostri:[9,6,8,4,9],
   storia:["In cima alla montagna, tra i resti di un campanile senza chiesa, è appesa la campana gemella. Sotto di lei dorme qualcosa di bianco, grande, con le ali ripiegate.",
           "È il secondo guardiano. Aldebrando è già qui, e ha già in mano il battaglio."],
   pergamene:["«Il Drago di Brina fu messo qui per una cosa sola: che nessuno suonasse la gemella.»","«Papà, se la suoni mi sveglio. Ma non sarò più io.» — scritto con un dito nella neve"]},
  /* ---------- ATTO II: la strada del sud ---------- */
  {titolo:"Le Rovine nella Sabbia", bioma:"deserto", tema:9, ob:"frammenti", mostri:[13,13,10,14,0],
   storia:["Selene non parla. Cammina dietro di voi con la lanterna di Aldebrando in mano, e ogni tanto indica il sud. Laggiù la neve finisce di colpo, come tagliata con un coltello, e comincia la sabbia.","Tra le dune affiorano colonne e obelischi. Il terzo Sigillo è andato in pezzi qui, molto prima che nasceste. Durgan si toglie uno stivale e lo svuota: «Io la odio, la sabbia.»"],
   pergamene:["Diario di un mercante: «Giorno 12. I cammelli si rifiutano di proseguire. Hanno più giudizio di me.»","Inciso su un obelisco: «Sette Sigilli tengono chiusa una sola porta. Dietro la porta non c'è un tesoro. C'è qualcuno che aspetta.»"]},
  {titolo:"L'Oasi dei Miraggi", bioma:"deserto", tema:9, ob:"caccia", preda:13, mostri:[13,10,14,6,13],
   storia:["L'acqua c'è davvero, ed è l'unica cosa vera di tutta l'oasi. Le palme che vedete da lontano, da vicino sono cactus. E gli scorpioni sono grandi come cani.","Lia conta i nidi: finché ne resta uno, da qui non si passa. «Cinque. Forse sei. Facciamo che li contiamo dopo.»"],
   pergamene:["Cartello mezzo sepolto: «Benvenuti all'Oasi. Si prega di non dare da mangiare agli scorpioni.» Sotto, a mano: «Troppo tardi.»","«Chi beve dall'oasi sogna una bambina che non ricorda il proprio nome. Chi non beve muore di sete. Scegliete voi.»"]},
  {titolo:"La Tomba del Re Scorpione", bioma:"cripta", tema:10, ob:"boss", capo:18, scorta:14, bottino:"pungiglione", mostri:[14,14,13,2,13],
   storia:["Sotto l'oasi, una scala. In fondo alla scala, un re che ha preferito diventare un mostro piuttosto che cedere il suo Sigillo.","Le mummie lungo il corridoio si voltano tutte insieme al vostro passaggio. Merovio sussurra: «Non correte. Odiano chi corre.» Brando: «E chi cammina?» «Anche.»"],
   pergamene:["Geroglifici: «Qui riposa il Re. Non svegliatelo. Dico sul serio. C'è anche scritto fuori.»","«Il Re custodisce il terzo Sigillo. Lo porta dove nessuno oserebbe prenderlo: sulla punta della coda.»"]},
  {titolo:"Il Bosco che Non Cade", bioma:"autunno", tema:11, ob:"fuga", mostri:[6,6,10,0,7],
   storia:["Oltre il deserto c'è un bosco fermo all'ultimo giorno d'autunno. Le foglie cadono da trecento anni e gli alberi ne hanno ancora.","Qualcuno vi segue tra i tronchi. Non attacca: aspetta. Selene vi tira per la manica e indica l'altra parte del bosco. Per la prima volta ha paura."],
   pergamene:["«Regola del bosco: chi raccoglie una foglia deve rimetterla a posto.» Nessuno sa quale fosse il posto.","Appunto di Aldebrando, con la sua calligrafia ordinata: «Non mi seguite per fermarmi. Mi seguite perché vi ho lasciato la lanterna. Riflettete su questo.»"]},
  {titolo:"La Città Sommersa", bioma:"sommersa", tema:12, ob:"chiave", mostri:[1,1,15,7,2],
   storia:["Il bosco finisce su una riva, e la strada continua sott'acqua. O meglio: l'acqua qui è così stanca che si lascia attraversare.","La città sul fondo ha ancora le porte chiuse a chiave. Una sola chiave, dicono le iscrizioni, per una sola porta. Durgan: «Almeno qui la sabbia è bagnata.»"],
   pergamene:["Avviso del Comune: «Si ricorda ai cittadini che l'alta marea è prevista per sempre.»","«Il quarto Sigillo fu gettato nel vulcano oltre la città, perché nessuno potesse usarlo. Funzionò per duecentonovantanove anni.»"]},
  {titolo:"Le Fucine Spente", bioma:"vulcano", tema:13, ob:"frammenti", mostri:[16,16,7,2,10],
   storia:["Dentro il vulcano i nani antichi avevano costruito le loro fucine. Sono spente da secoli, ma la lava no. Durgan cammina zitto, col cappello in mano.","Il quarto Sigillo è stato fuso e rifuso. I pezzi sono sparsi tra le incudini, caldi come pane appena sfornato."],
   pergamene:["Regolamento della fucina: «1. Non toccare. 2. Se è rosso, non toccare. 3. Se non è rosso, potrebbe esserlo stato poco fa.»","Runa dei padri di Durgan: «Fondemmo il Sigillo per distruggerlo. Il Sigillo fuse noi. Lasciamo qui un custode che non possa bruciare.»"]},
  {titolo:"Il Cuore del Vulcano", bioma:"vulcano", tema:13, ob:"boss", capo:19, scorta:16, bottino:"nucleo", mostri:[16,16,16,7,17],
   storia:["Al centro della montagna la roccia respira. Il custode che non può bruciare vi aspetta in piedi nella lava, paziente come una pentola sul fuoco.","«È grosso» dice Brando. «È lento» dice Lia. «È fatto di lava» dice Merovio. «È un collega» dice Durgan, e sputa per terra. Evapora prima di toccarla."],
   pergamene:["«Il Golem non odia. Il Golem non ama. Il Golem ha un solo compito, ed è il motivo per cui siete nei guai.»","Graffito recente, ancora tiepido: «A. è passato di qui. Non ha combattuto. Gli ha parlato, e il Golem lo ha lasciato andare.»"]},
  {titolo:"Il Mercato delle Ombre", bioma:"villaggio", tema:14, ob:"caccia", preda:10, mostri:[10,10,15,0,10],
   storia:["Ai piedi del vulcano c'è un mercato che apre solo di notte. Si vende di tutto: ricordi, giorni di pioggia, nomi usati. Selene si ferma davanti a un banco di nomi e resta lì.","Una banda di tagliaborse vi ha alleggerito della mappa. Riprendetevela: sono in cinque, forse di più, e conoscono ogni vicolo."],
   pergamene:["Listino: «Nome di battesimo, usato poco: 3 monete. Cognome nobile, un po' ammaccato: 10 monete. Soprannome: gratis, ma non lo scegli tu.»","«Quello che cercate non vende nulla. Compra. Ha comprato sette silenzi e una voce di bambina, e ha pagato con la propria ombra.»"]},
  {titolo:"La Biblioteca Capovolta", bioma:"biblioteca", tema:15, ob:"chiave", mostri:[15,2,17,0,15],
   storia:["La torre in fondo al mercato è una biblioteca costruita al contrario: si entra dal tetto e i libri si leggono dall'ultima pagina. Merovio è felice come un bambino.","La porta dell'ultimo piano, cioè del primo, ha una serratura sola. La chiave è nascosta in un forziere, in mezzo ai fantasmi di chi non ha restituito i libri in tempo."],
   pergamene:["Avviso: «I libri in ritardo di oltre cento anni verranno ritirati insieme al lettore.»","Indice di un libro senza titolo: «Capitolo ultimo: come finisce. Capitolo primo: perché. Aldebrando non voleva aprire la porta. Voleva riprendersi ciò che ci aveva chiuso dentro.»"]},
  {titolo:"La Torre dell'Orologio", bioma:"biblioteca", tema:15, ob:"boss", capo:20, scorta:17, bottino:"lancetta", mostri:[17,17,15,2,17],
   storia:["In cima alla biblioteca, cioè in fondo, c'è un orologio grande come una piazza. Il suo Custode tiene il quinto Sigillo al posto del pendolo.","Tic. Il Custode alza l'alabarda. Tac. «Siete in ritardo di trecento anni» dice. «Ma vi stavo aspettando lo stesso.»"],
   pergamene:["«Il Custode delle Ore non dorme, non mangia e non accetta scuse. Sarebbe stato un ottimo bibliotecario.»","Biglietto infilato in un ingranaggio: «Selene è mia figlia. Il prezzo per chiudere la porta fu la sua voce. Io ero tra quelli che pagarono con la roba d'altri. — A.»"]},
  /* ---------- ATTO III: la campana senza voce ---------- */
  {titolo:"Il Ghiacciaio che Canta", bioma:"neve", tema:16, ob:"frammenti", mostri:[9,6,15,9,8],
   storia:["Adesso sapete chi è la bambina. Lei no: senza voce non si ha nemmeno un nome da dire. Il sesto Sigillo è a nord, dove il ghiaccio canta con la voce di lei.","Il ghiacciaio ripete una ninna nanna, sempre la stessa, un po' stonata. Selene la riconosce e si mette a correre. Dovete starle dietro."],
   pergamene:["Inciso nel ghiaccio da un esploratore: «Fa freddo. Aggiungo che fa freddo. In conclusione: freddo.»","«La voce non fu distrutta. Fu divisa in sette parti e chiusa in sette Sigilli. Chi li rompe tutti la libera. E libera anche l'altra cosa.»"]},
  {titolo:"Le Radici del Mondo", bioma:"funghi", tema:17, ob:"caccia", preda:7, mostri:[7,7,1,7,8],
   storia:["Sotto il ghiacciaio ci sono funghi alti come case, e tra i funghi ragnatele spesse come vele. I ragni qui non hanno mai visto la luce e non hanno intenzione di cominciare.","«Sono solo ragni» dice Brando. Poi ne vede uno. «Sono solo ragni molto grossi» corregge."],
   pergamene:["Nota di un naturalista: «Il fungo viola è commestibile. Il fungo rosa è commestibile una volta sola.»","«Le radici del mondo reggono la porta. Sotto la porta dorme il Senza Nome. Ha preso il nome di una bambina, perché suo non ne aveva.»"]},
  {titolo:"Il Giardino di Cristallo", bioma:"miniera", tema:18, ob:"chiave", mostri:[8,15,2,7,8],
   storia:["Più giù i funghi diventano cristalli, e i cristalli fiori. È il posto più bello che abbiate mai visto, e ha un cancello chiuso a chiave.","Nei cristalli rosa vi vedete come sarete da vecchi. Durgan si guarda a lungo. «Ho più barba» dice, soddisfatto."],
   pergamene:["Targhetta: «Giardino di Cristallo. Vietato calpestare le aiuole. Tagliano.»","Aldebrando, di fretta, la calligrafia non più ordinata: «La mia ombra non mi obbedisce più. Se la incontrate, non credete a nulla di ciò che dice. Soprattutto se ha ragione.»"]},
  {titolo:"Il Ponte delle Nuvole", bioma:"nuvole", tema:19, ob:"fuga", mostri:[15,8,9,15,8],
   storia:["Il cancello si apre sul cielo. Tra questa montagna e l'ultima c'è un ponte di nuvole, e sulle nuvole si cammina solo finché non ci si pensa troppo.","Qualcosa di nero vi insegue sul ponte, e non fa ombra perché è un'ombra. Non combattete: correte. Basta che uno di voi arrivi dall'altra parte."],
   pergamene:["Cartello: «Ponte delle Nuvole. Portata massima: dipende dall'umore.»","«L'ombra di un uomo sa tutto quello che l'uomo ha fatto. Per questo non bisognerebbe mai venderla.»"]},
  {titolo:"La Fortezza Capovolta", bioma:"fortezza", tema:20, ob:"boss", capo:21, scorta:15, bottino:"velo", mostri:[15,15,17,2,15],
   storia:["Dall'altra parte del ponte c'è una fortezza appesa al cielo come un pipistrello. Dentro, una corte di spettri balla da trecento anni la stessa danza.","La loro Regina porta il sesto Sigillo come un fermaglio. «Ospiti!» esclama. «Che bello. Resterete per sempre, naturalmente.»"],
   pergamene:["Invito: «Sua Maestà la Regina degli Spettri è lieta di invitarvi al Ballo. Abito scuro. Corpo facoltativo.»","«La Regina era la prima custode. Rimase così a lungo da dimenticare di essere morta. Non glielo dite: si offende.»"]},
  {titolo:"La Palude Nera", bioma:"palude", tema:21, ob:"caccia", preda:8, mostri:[8,8,1,15,7],
   storia:["Sei Sigilli. Selene ora canticchia, senza parole. Il settimo è in fondo alla Palude Nera, dove i fuochi fatui sono le voci di chi si è perso.","Spegneteli tutti, o vi chiameranno per nome finché non risponderete. Lia si tappa le orecchie. «Uno ha la voce di mio fratello.»"],
   pergamene:["«Se sentite qualcuno che vi chiama dalla palude, non è per voi. Se è per voi, peggio.»","«L'ombra è arrivata prima. Ha detto ai fuochi i vostri nomi.»"]},
  {titolo:"Il Deserto di Vetro", bioma:"deserto", tema:22, ob:"frammenti", mostri:[13,16,15,17,13],
   storia:["Oltre la palude, un deserto dove la sabbia è diventata vetro il giorno in cui chiusero la porta. Camminate sul vostro riflesso.","Il settimo Sigillo non è custodito da nessuno: è in frantumi, mescolato a un milione di schegge uguali. Selene li distingue al tatto, a occhi chiusi."],
   pergamene:["«Chi rompe uno specchio ha sette anni di guai. Qui hanno rotto un deserto. Fate voi il conto.»","Aldebrando, quasi illeggibile: «Non sono io il nemico. Lo ero. È diverso. Aspettatemi alle cripte profonde.»"]},
  {titolo:"Le Cripte Profonde", bioma:"cripta", tema:23, ob:"chiave", mostri:[2,17,14,15,17],
   storia:["Siete tornati a Valdombra, ma da sotto. Queste sono le cripte sotto le cripte, rosse come l'interno di una bocca.","Aldebrando vi aspetta seduto su un gradino, senza lanterna e senza ombra. «L'ultima porta si apre con una chiave che ho perso. La mia ombra sa dov'è. Io no.»"],
   pergamene:["Scritta consumata: «Livello -7. Si prega di non scendere oltre. La direzione non risponde di ciò che risponde.»","«Un uomo senza ombra non può mentire, perché non ha più dove nascondere le cose.»"]},
  {titolo:"L'Anticamera del Settimo Sigillo", bioma:"fortezza", tema:23, ob:"boss", capo:22, scorta:17, bottino:"lanternaA", mostri:[17,15,2,17,15],
   storia:["Davanti all'ultima porta c'è Aldebrando. No: c'è la sua ombra, in piedi da sola, con la sua faccia e la sua voce.","«Lui vuole riprendersi la voce della bambina e richiudere» dice l'ombra. «Io voglio aprire e basta. Sono trecento anni che faccio quello che fa lui. Lasciatemi fare una cosa mia.»"],
   pergamene:["«L'ombra di un mago conosce tutti i suoi incantesimi, e nessuno dei suoi rimorsi.»","Selene ha scritto col dito nella polvere, in stampatello storto: «NON HO PAURA». Poi, più piccolo: «UN PO' SÌ»."]},
  {titolo:"La Campana Senza Voce", bioma:"cripta", tema:24, ob:"boss", capo:23, scorta:15, bottino:"campanaMuta", mostri:[15,17,2,15,17],
   storia:["La porta è aperta. Dietro c'è una sala rotonda, una campana senza battaglio, e sotto la campana qualcosa che si è messo addosso il nome di una bambina come un cappotto rubato.","«Selene» dice il Senza Nome, con la voce di lei. La bambina fa un passo avanti. Brando le mette una mano sulla spalla: «Quello è tuo. Andiamo a riprenderlo.»"],
   pergamene:["Sulla campana, in lettere d'oro: «Suonerà una volta sola, quando chi non ha voce dirà il proprio nome.»","L'ultima pergamena è bianca. Qualcuno deve ancora scriverla."]},
];

/* ---------- EQUIPAGGIAMENTO: armi, incantesimi, armature, accessori. Ogni oggetto ha pregi e difetti. ---------- */
const SLOT=["arma","corpo","acc","acc2"];
const OGG={
  spada:{n:"Spada lunga",slot:"arma",cl:["guerriero"],m:{},base:1},
  asciaG:{n:"Ascia da guerra",slot:"arma",cl:["guerriero"],m:{att:2,dif:-1},pr:18},
  lancia:{n:"Lancia",slot:"arma",cl:["guerriero"],m:{att:1,git:2,mov:-1},pr:16},
  scudoT:{n:"Spada e scudo torre",slot:"arma",cl:["guerriero"],m:{att:-1,dif:2},pr:16},
  asciaN:{n:"Ascia runica",slot:"arma",cl:["nano"],m:{},base:1},
  martello:{n:"Martello pesante",slot:"arma",cl:["nano"],m:{att:2,mov:-2},pr:18},
  accette:{n:"Doppie accette",slot:"arma",cl:["nano"],m:{att:1,dif:-1,mov:1},pr:16},
  piccone:{n:"Piccone del minatore",slot:"arma",cl:["nano"],m:{att:-1,mov:2,vita:1},pr:14},
  arcoC:{n:"Arco corto",slot:"arma",cl:["esploratrice"],m:{},base:1},
  arcoL:{n:"Arco lungo",slot:"arma",cl:["esploratrice"],m:{git:2,mov:-1},pr:18},
  balestra:{n:"Balestra",slot:"arma",cl:["esploratrice"],m:{att:2,mov:-2},pr:18},
  pugnali:{n:"Pugnali gemelli",slot:"arma",cl:["esploratrice"],m:{att:1,git:-3,mov:2,dif:1},pr:14},
  dardo:{n:"Dardo arcano",slot:"arma",cl:["stregone"],m:{},c:"#5ef8e4",base:1},
  fulmine:{n:"Fulmine",slot:"arma",cl:["stregone"],m:{mag:2,git:-1},c:"#ffe040",pr:18},
  brina:{n:"Soffio di brina",slot:"arma",cl:["stregone"],m:{mag:-1,git:2,dif:1},c:"#d8f8ff",pr:16},
  ombra:{n:"Tocco d'ombra",slot:"arma",cl:["stregone"],m:{mag:1,git:-2,vita:2},c:"#c070ff",pr:16},
  cuoio:{n:"Abiti da viaggio",slot:"corpo",cl:null,m:{},base:1},
  maglia:{n:"Cotta di maglia",slot:"corpo",cl:["guerriero","nano","esploratrice"],m:{dif:1,mov:-1},c:"#c8d4f0",pr:14},
  piastre:{n:"Corazza di piastre",slot:"corpo",cl:["guerriero","nano"],m:{dif:2,mov:-2},c:"#f0f6ff",pr:22},
  mantello:{n:"Mantello d'ombra",slot:"corpo",cl:["esploratrice","stregone"],m:{mov:1,dif:1,vita:-1},c:"#3a2a7a",pr:16},
  veste:{n:"Veste stellata",slot:"corpo",cl:["stregone"],m:{mag:1,vita:-1},c:"#2f6af0",pr:18},
  nessuno:{n:"Nessun accessorio",slot:"acc",cl:null,m:{},base:1},
  anelloV:{n:"Anello della vita",slot:"acc",cl:null,m:{vita:2},pr:14},
  stivali:{n:"Stivali del vento",slot:"acc",cl:null,m:{mov:2,dif:-1},pr:14},
  amuleto:{n:"Amuleto di ferro",slot:"acc",cl:null,m:{dif:1,mov:-1},pr:12},
  guanti:{n:"Guanti del furore",slot:"acc",cl:null,m:{att:1,mag:1,vita:-1},pr:16},
  spadaFuoco:{n:"Spada fiammeggiante",slot:"arma",cl:["guerriero"],m:{att:2,vita:-1},f:"spada",lc:"#ff7a2a",pr:24},
  alabarda:{n:"Alabarda dorata",slot:"arma",cl:["guerriero"],m:{att:2,git:2,mov:-2},f:"lancia",lc:"#ffd84a",pr:24},
  asciaGelo:{n:"Ascia del gelo",slot:"arma",cl:["nano"],m:{att:1,dif:1,mov:-1},f:"asciaN",lc:"#7ad8ff",pr:22},
  martelloTuono:{n:"Martello del tuono",slot:"arma",cl:["nano"],m:{att:3,mov:-2,dif:-1},f:"martello",lc:"#ffd84a",pr:26},
  arcoElfico:{n:"Arco elfico",slot:"arma",cl:["esploratrice"],m:{att:1,git:1},f:"arcoL",lc:"#fff4d6",pr:26},
  arcoFuoco:{n:"Arco di brace",slot:"arma",cl:["esploratrice"],m:{att:2,dif:-1},f:"arcoC",lc:"#ff5a3a",pr:22},
  meteora:{n:"Meteora",slot:"arma",cl:["stregone"],m:{mag:3,git:-1,mov:-1},c:"#ff5a2a",pr:26},
  stella:{n:"Luce di stella",slot:"arma",cl:["stregone"],m:{mag:1,git:1,dif:-1},c:"#ffffff",pr:22},
  pelliccia:{n:"Pelliccia del nord",slot:"corpo",cl:null,m:{vita:2,mov:-1},c:"#c8a070",pr:16},
  runica:{n:"Armatura runica",slot:"corpo",cl:["guerriero","nano"],m:{dif:3,mov:-2,att:-1},c:"#5ad8c8",pr:28},
  eremita:{n:"Veste dell'eremita",slot:"corpo",cl:["stregone"],m:{mag:2,dif:-1},c:"#3fb86a",pr:22},
  giaco:{n:"Giaco del ladro",slot:"corpo",cl:["esploratrice"],m:{mov:2,dif:-1},c:"#6a5a7a",pr:18},
  viandante:{n:"Fibbia del viandante",slot:"acc",cl:null,m:{mov:1},pr:14},
  lupo:{n:"Talismano del lupo",slot:"acc",cl:null,m:{att:1,dif:-1},pr:14},
  ciondolo:{n:"Ciondolo di Selene",slot:"acc",cl:["stregone"],m:{mag:2,vita:-1},pr:18},
  cintura:{n:"Cintura del gigante",slot:"acc",cl:null,m:{vita:3,mov:-1},pr:18},
  falco:{n:"Occhio di falco",slot:"acc",cl:["esploratrice","stregone"],m:{git:1},pr:20},
  ladro:{n:"Scarpe del ladro",slot:"acc",cl:null,m:{mov:3,dif:-1,vita:-1},pr:18},
  scaglia:{n:"Scaglia di drago",slot:"acc",cl:null,m:{dif:2,mov:-1},pr:22},
  mazza:{n:"Mazza chiodata",slot:"arma",cl:["guerriero"],m:{att:1},st:"sto",f:"spada",lc:"#c8cce0",pr:22},
  spadone:{n:"Spadone a due mani",slot:"arma",cl:["guerriero"],m:{att:3,dif:-1,mov:-1},f:"spada",lc:"#dfe8ff",pr:26},
  spadaGelo:{n:"Lama d'inverno",slot:"arma",cl:["guerriero"],m:{att:1},st:"gel",f:"spada",lc:"#7ad8ff",pr:24},
  tridente:{n:"Tridente delle maree",slot:"arma",cl:["guerriero"],m:{att:1,git:2,dif:1,mov:-1},f:"lancia",lc:"#5ef8e4",pr:26},
  asciaLava:{n:"Ascia vulcanica",slot:"arma",cl:["nano"],m:{att:2,dif:-1},st:"fuo",f:"asciaN",lc:"#ff7a2a",pr:26},
  maglio:{n:"Maglio di cristallo",slot:"arma",cl:["nano"],m:{att:2,dif:1,mov:-2},f:"martello",lc:"#c890ff",pr:28},
  asciaLancio:{n:"Accette da lancio",slot:"arma",cl:["nano"],m:{att:1,git:2},f:"asciaN",lc:"#fff4d6",pr:24},
  arcoGelo:{n:"Arco della tormenta",slot:"arma",cl:["esploratrice"],m:{att:1},st:"gel",f:"arcoL",lc:"#7ad8ff",pr:26},
  arcoVeleno:{n:"Arco del serpente",slot:"arma",cl:["esploratrice"],m:{mov:1},st:"vel",f:"arcoC",lc:"#6aff8a",pr:22},
  arcoStelle:{n:"Arco delle stelle",slot:"arma",cl:["esploratrice"],m:{att:2,git:2,dif:-1,mov:-1},f:"arcoL",lc:"#c890ff",pr:30},
  saetta:{n:"Saetta velenosa",slot:"arma",cl:["stregone"],m:{mag:1},st:"vel",c:"#6aff8a",pr:22},
  lava:{n:"Sfera di lava",slot:"arma",cl:["stregone"],m:{mag:2,git:-1},st:"fuo",c:"#ff7a1a",pr:26},
  tormenta:{n:"Tormenta di ghiaccio",slot:"arma",cl:["stregone"],m:{mag:2,mov:-1},st:"gel",c:"#8ad8ff",pr:28},
  luna:{n:"Raggio lunare",slot:"arma",cl:["stregone"],m:{mag:1,git:2,vita:-1},c:"#e8e0ff",pr:24},
  tuono:{n:"Voce del tuono",slot:"arma",cl:["stregone"],m:{mag:2,dif:-1},st:"sto",c:"#ffe040",pr:30},
  leone:{n:"Corazza del leone",slot:"corpo",cl:["guerriero"],m:{dif:2,att:1,mov:-2},c:"#f0b020",pr:28},
  nanica:{n:"Cotta dei re nani",slot:"corpo",cl:["nano"],m:{dif:3,vita:1,mov:-2},c:"#c8a070",pr:30},
  vento:{n:"Tunica del vento",slot:"corpo",cl:["esploratrice","stregone"],m:{mov:2,git:1,dif:-1},c:"#8af0d8",pr:24},
  salamandra:{n:"Scaglie di salamandra",slot:"corpo",cl:null,m:{dif:2,vita:1,mov:-1},c:"#ff5a3a",pr:26},
  anelloMago:{n:"Anello del mago",slot:"acc",cl:["stregone"],m:{mag:1,git:1},pr:22},
  bracciali:{n:"Bracciali di forza",slot:"acc",cl:null,m:{att:2,mov:-1},pr:22},
  portafortuna:{n:"Quadrifoglio d'argento",slot:"acc",cl:null,m:{vita:1,dif:1},pr:18},
  corno:{n:"Corno da guerra",slot:"acc",cl:["guerriero","nano"],m:{att:1,vita:2,mov:-1},pr:20},
  t0:{n:"Colori di sempre",slot:"tinta",cl:null,m:{},base:1},
  tRosso:{n:"Rosso",slot:"tinta",cl:null,m:{},c:"#ff3b4a",base:1}, tBlu:{n:"Blu",slot:"tinta",cl:null,m:{},c:"#2f7af0",base:1}, tVerde:{n:"Verde",slot:"tinta",cl:null,m:{},c:"#28c070",base:1},
  tViola:{n:"Viola",slot:"tinta",cl:null,m:{},c:"#a040f8",base:1}, tOro:{n:"Oro",slot:"tinta",cl:null,m:{},c:"#f0b020",base:1}, tArancio:{n:"Arancio",slot:"tinta",cl:null,m:{},c:"#ff8a1a",base:1},
  tRosa:{n:"Rosa",slot:"tinta",cl:null,m:{},c:"#ff7ac0",base:1}, tBianco:{n:"Bianco",slot:"tinta",cl:null,m:{},c:"#f0f0ff",base:1}, tNero:{n:"Nero",slot:"tinta",cl:null,m:{},c:"#3a3a52",base:1}, tAzzurro:{n:"Azzurro",slot:"tinta",cl:null,m:{},c:"#5ad8f0",base:1},
  cuorePietra:{n:"Cuore di Pietra",slot:"acc",cl:null,leg:1,m:{dif:1,vita:2},pr:0},
  zanna:{n:"Zanna del Capobranco",slot:"acc",cl:null,leg:1,m:{att:1,mov:1},pr:0},
  scagliaDrago:{n:"Corazza di Brina",slot:"corpo",cl:null,leg:1,c:"#9fe0ff",m:{dif:2,vita:2},pr:0},
  pungiglione:{n:"Pungiglione Reale",slot:"acc",cl:null,leg:1,m:{att:2,vita:-1},pr:0},
  nucleo:{n:"Nucleo Ardente",slot:"acc",cl:null,leg:1,m:{att:1,mag:2},pr:0},
  lancetta:{n:"Lancetta del Tempo",slot:"acc",cl:null,leg:1,m:{mov:2,dif:1},pr:0},
  velo:{n:"Velo della Regina",slot:"corpo",cl:null,leg:1,c:"#c8a0ff",m:{dif:3,mov:1},pr:0},
  lanternaA:{n:"Lanterna di Aldebrando",slot:"acc",cl:null,leg:1,m:{att:1,mag:1,dif:1,vita:2},pr:0},
  campanaMuta:{n:"Campana Muta",slot:"acc",cl:null,leg:1,m:{att:1,mag:1,dif:1,mov:1,vita:1},pr:0},
};
const ARMA_BASE={guerriero:"spada",nano:"asciaN",esploratrice:"arcoC",stregone:"dardo"};
const NOME_STAT={att:"Attacco",dif:"Difesa",mov:"Movimento",mag:"Magia",vita:"Vita",git:"Gittata"};
function effetti(h){ const b=h.stat, e={att:b.att,dif:b.dif,mov:b.mov,mag:b.mag,vita:b.vita,git:0};
  if(h.eq) for(const k of SLOT){ const o=OGG[h.eq[k]]; if(o) for(const q in o.m) e[q]+=o.m[q]; }
  { const sp=h.sp&&SPECK[h.sp]; if(sp) for(const k in sp.m) e[k]=(e[k]||0)+sp.m[k]; }
  if(h.prov) e.dif+=2; if(h.scudo) e.dif+=3; if(h.ba){ e.att+=h.ba; e.mag+=h.ba; }
  if(h.fg&&h.eq) for(const k of SLOT){ const l=h.fg[k], o=OGG[h.eq[k]]; if(l&&o){ const m=o.m||{}, q=o.slot==="arma"?((m.mag||0)>(m.att||0)?"mag":"att"):o.slot==="corpo"?"dif":(Object.keys(m).find(z=>m[z]>0)||"vita"); e[q]+=l; } }
  e.att=Math.max(1,e.att); e.mag=Math.max(0,e.mag); e.dif=Math.max(0,e.dif); e.vita=Math.max(1,e.vita); return e; }
function vitaMax(h){ return effetti(h).vita; }
function modsTesto(m,o){ if(o&&o.slot==="tinta") return "solo estetica: cambia il colore dell'abito"; const p=[]; if(o&&o.st){ const d=({gel:"rallenta i nemici",fuo:"incendia i nemici",sto:"può stordire",vel:"avvelena i nemici"})[o.st]; if(d) p.push(d); } for(const k in m) p.push((m[k]>0?"+":"−")+Math.abs(m[k])+" "+NOME_STAT[k]); return p.join(", ")||"nessun bonus, nessun malus"; }
function posseduti(s){ const l=(s.zaino.ogg||[]).slice(); for(const h of s.eroi) if(h.eq) for(const k of SLOT) l.push(h.eq[k]); return l; }
function bottega(s){ const r=casuale(s.seme+s.livello*31+7), tutti=Object.keys(OGG).filter(k=>!OGG[k].base&&!OGG[k].leg).sort(), ha=posseduti(s);
  for(let i=tutti.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [tutti[i],tutti[j]]=[tutti[j],tutti[i]]; } return tutti.filter(k=>!ha.includes(k)).slice(0,4); }
const ABIL={ guerriero:{nome:"Colpo possente",d:"Un attacco con 3 dadi in più"}, nano:{nome:"Turbine d'ascia",d:"Colpisce tutti i nemici attorno a Durgan"},
  esploratrice:{nome:"Doppio tiro",d:"Due frecce sullo stesso bersaglio"}, stregone:{nome:"Globo di fuoco",d:"Colpisce il bersaglio e i nemici che gli stanno accanto"} };
const ABILS={
  guerriero:[{k:"possente",nome:"Colpo possente",d:"Un attacco con 3 dadi in più"},{k:"provoca",self:1,nome:"Provocazione",d:"Per due turni i nemici se la prendono con Brando, che guadagna 2 scudi"},{k:"spazzata",nome:"Spazzata",d:"Colpisce tutti i nemici attorno a Brando"},{k:"grido",self:1,nome:"Grido di guerra",d:"Per due turni tutti gli eroi attaccano con 1 dado in più"},{k:"esecuzione",nome:"Esecuzione",d:"1 dado in più; 5 se il nemico è già sotto metà vita"},
    {k:"carica",nuova:1,tipo:"nemico",lv:1,nome:"Carica",d:"Corre in linea retta fino a 4 caselle, colpisce con 1 dado in più e spinge indietro il nemico"},{k:"calcio",nuova:1,tipo:"nemico",lv:5,nome:"Calcio",d:"Nessun danno: spinge di due caselle un nemico o un barile vicino. Nel fuoco, contro un muro o un altro nemico fa male"},{k:"scudo",nuova:1,tipo:"self",lv:10,nome:"Scudo levato",d:"Per due turni i colpi a distanza diretti ai compagni accanto a Brando li prende lui, dimezzati"}],
  nano:[{k:"turbine",nome:"Turbine d'ascia",d:"Colpisce tutti i nemici attorno a Durgan, con 1 dado in più"},{k:"pietra",self:1,nome:"Pelle di pietra",d:"3 scudi in più per due turni"},{k:"stordente",nome:"Colpo stordente",d:"1 dado in più; se ferisce, il nemico salta il turno"},{k:"terremoto",nome:"Terremoto",d:"Colpisce e rallenta tutti i nemici entro 2 caselle da Durgan"},{k:"baluardo",self:1,nome:"Baluardo",d:"Durgan e i compagni entro 2 caselle guadagnano 3 scudi per due turni"},
    {k:"spallata",nuova:1,tipo:"nemico",lv:1,nome:"Spallata",d:"Scambia posto con un nemico vicino e lo stordisce"},{k:"barile",nuova:1,tipo:"nemico",lv:5,nome:"Lancio del barile",d:"Con un barile accanto: lo scaglia su un nemico fino a 5 caselle, dove esplode"},{k:"piantato",nuova:1,tipo:"self",lv:10,nome:"Piedi piantati",d:"Per due turni Durgan non scivola, non si impiglia e il fuoco non lo scotta"}],
  esploratrice:[{k:"doppio",nome:"Doppio tiro",d:"Due frecce sullo stesso bersaglio"},{k:"veleno",nome:"Freccia avvelenata",d:"Il bersaglio perde 1 vita a turno per 3 turni"},{k:"ombra",self:1,nome:"Passo d'ombra",d:"I nemici non possono prendere di mira Lia fino al suo prossimo turno"},{k:"pioggia",nome:"Pioggia di frecce",d:"Colpisce il bersaglio e tutti i nemici che gli stanno accanto"},{k:"mirato",nome:"Colpo mirato",d:"2 dadi in più, e il nemico non può difendersi"},
    {k:"fune",nuova:1,tipo:"compagno",lv:1,nome:"Freccia con la fune",d:"Aggancia un compagno entro 5 caselle e lo tira di due verso Lia, fuori dai guai"},{k:"fiasca",nuova:1,tipo:"casella",lv:5,nome:"Fiasca d'olio",d:"Versa una chiazza d'olio di tre caselle entro 5 caselle, anche sotto i piedi dei nemici"},{k:"colpovia",nuova:1,tipo:"nemico",lv:10,nome:"Colpo e via",d:"Tira una freccia e arretra di due caselle senza usare i passi"}],
  stregone:[{k:"globo",nome:"Globo di fuoco",d:"Colpisce il bersaglio e i nemici che gli stanno accanto"},{k:"cura",self:1,nome:"Luce che risana",d:"Tutti i compagni in piedi recuperano 3 vite"},{k:"gelo",nome:"Catena di gelo",d:"Colpisce il bersaglio e i vicini e li rallenta per 2 turni"},{k:"catena",nome:"Fulmine a catena",d:"Colpisce il bersaglio e salta su altri tre nemici entro 3 caselle"},{k:"meteora",nome:"Meteora",d:"Colpisce e incendia tutto ciò che è entro 2 caselle dal bersaglio"},{k:"risucchio",nome:"Risucchio vitale",d:"1 dado in più; le vite tolte tornano al compagno più ferito"},
    {k:"folata",nuova:1,tipo:"nemico",lv:1,nome:"Folata",d:"Spinge di una casella il bersaglio e i nemici che gli stanno accanto, e allarga il fuoco in quella direzione"},{k:"muro",nuova:1,tipo:"casella",lv:5,nome:"Muro di ghiaccio",d:"Alza tre caselle di ghiaccio per due giri: nessuno passa. Il fuoco lo scioglie"},{k:"scambio",nuova:1,tipo:"compagni2",lv:10,nome:"Scambio",d:"Scambia di posto due eroi qualsiasi, Merovio compreso: tocca il primo, poi il secondo"}] };
const SBLOCCO=[0,3,8,13,19,24];   // la seconda abilità arriva al capitolo 4, la terza al 9
function capAb(k,cl){ const A=cl&&ABILS[cl]&&ABILS[cl][k]; return A&&A.lv!=null?A.lv:SBLOCCO[k]; }
function abSbloccata(s,k,cl){ const lv=capAb(k,cl); return k>=0&&lv!=null&&s.livello>=lv; }
function abil(i,h){ const l=ABILS[CLASSI[i].id]; return l[Math.min(h.abSel||0,l.length-1)]; }
const ST={nom:{n:"Senza nome",c:"#ff5a8a"},vel:{n:"Avvelenato",c:"#6aff8a"},fuo:{n:"In fiamme",c:"#ff8a3a"},gel:{n:"Rallentato",c:"#9fe0ff"},sto:{n:"Stordito",c:"#ffd84a"}};
function restanti(st){ const L=LIV(st); return st.mostri.filter(m=>m.t===L.preda).length; }
function testoObiettivo(st){ const ob=st.obiettivo||"frammenti", L=LIV(st); if(ob==="arena") return "Missione: mandate a terra tutta la squadra avversaria.";
  return ob==="frammenti"?"◆"+(st.totale-st.frammenti.length)+"/"+st.totale:ob==="chiave"?(st.zaino.chiave?"Chiave ✓":"Chiave ✗"):ob==="fuga"?"Al portale":ob==="caccia"?MOSTRI[L.preda].nome.split(" ")[0]+" ×"+restanti(st):MOSTRI[L.capo].nome.split(" ")[0]; }
function missione(st){ const ob=st.obiettivo||"frammenti", L=LIV(st);
  return "Missione: "+(ob==="frammenti"?"esplorate e raccogliete i "+st.totale+" frammenti del Sigillo.":ob==="chiave"?"trovate la chiave nascosta in un forziere e portatela al portale.":ob==="fuga"?"attraversate tutto il luogo e raggiungete il portale: basta che ci arrivi un eroe.":ob==="caccia"?"trovate e sconfiggete tutti i nemici di tipo «"+MOSTRI[L.preda].nome+"».":"trovate e sconfiggete "+MOSTRI[L.capo].art+(MOSTRI[L.capo].art.endsWith("'")?"":" ")+MOSTRI[L.capo].nome+".")+" "+(st.q?" Missione secondaria: "+testoMissione2(st.q)+" (premio: 15 monete e 2 materiali).":"")+" Aprite i forzieri, parlate con chi incontrate, cercate i nascondigli negli angoli. Ricordate di cambiare equipaggiamento: tocca il tuo eroe in basso."; }

/* ---------- utilità ---------- */
const $=id=>document.getElementById(id);
const rnd=n=>Math.floor(Math.random()*n);
const clona=o=>JSON.parse(JSON.stringify(o));
const chiave=(x,y)=>x+","+y;
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
function memoria(k,v){ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v);}catch(e){} return null; }
function casuale(seme){ let s=seme>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function impronta(str,seme){ let h1=0xdeadbeef^seme,h2=0x41c6ce57^seme; for(let i=0;i<str.length;i++){ const c=str.charCodeAt(i); h1=Math.imul(h1^c,2654435761); h2=Math.imul(h2^c,1597334677); }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909); h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36); }
function idParty(nome,pass){ const k=nome.trim().toLowerCase().replace(/\s+/g," ")+"\n"+pass; return "p"+impronta(k,1)+impronta(k,2)+impronta(k,3); }
const uguale=(a,b)=>!!a&&!!b&&a.trim().toLowerCase()===b.trim().toLowerCase();
let avvisoT=0;
function avviso(t){ const a=$("avviso"); a.textContent=t; a.style.display="block"; clearTimeout(avvisoT); avvisoT=setTimeout(()=>a.style.display="none",Math.max(5000,2500+t.length*70)); }
function mostra(id){ for(const s of document.querySelectorAll(".schermo")) s.classList.toggle("on",s.id===id); window.scrollTo(0,0); }
function tempoFa(ms){ const d=Date.now()-ms; if(d<90e3) return "poco fa"; if(d<3600e3) return Math.round(d/60e3)+" min fa"; if(d<86400e3) return Math.round(d/3600e3)+" ore fa"; const g=Math.round(d/86400e3); return g===1?"ieri":g+" giorni fa"; }

/* =====================================================================
   GENERATORE DI DUNGEON: stanze, corridoi e porte (uguale per tutti i giocatori)
   Legenda: # muro  L muro con lanterna  . stanza  , corridoio  D porta
            P colonna  B botte  A acqua  F fiori  M funghi luminosi
   ===================================================================== */
const MAPPE={};
function storia(s){ return !s.sfida&&s.livello<LIVELLI.length; }
function mappaDi(s){ const via=(s.vie&&s.vie[s.livello])||"a", k=s.livello+":"+s.seme+":"+via; if(!MAPPE[k]) MAPPE[k]=generaLivello(s.livello,s.seme,LIV(s)); const M=MAPPE[k]; M.chiusi=null; if(s.chiusi&&s.chiusiK===k) for(const b of s.chiusi) if(!b.on){ (M.chiusi=M.chiusi||{})[b.y*M.W+b.x]=1; }
  M.ing=null; if(s.terra) for(const o of s.terra) if(o.k==="braciere"||o.k==="muroG"){ (M.ing=M.ing||{})[o.y*M.W+o.x]=1; } return M; }
/* ---------- l'ambiente: olio, foglie secche, bracieri e fuoco ---------- */
function ardente(s,x,y){ return !!(s.pozze&&s.pozze.some(p=>p.x===x&&p.y===y&&p.g>(s.giri||0))); }
function terraIn(s,x,y,k){ return s.terra?s.terra.find(o=>o.x===x&&o.y===y&&(!k||o.k===k)):undefined; }
const BRUCIA={olio:3,foglie:2,ragna:1};                                 // quanto dura il fuoco su ciò che brucia
function ferma(s,x,y){ const o=terraIn(s,x,y); return !!o&&(o.k==="olio"||o.k==="ghiaccio"||o.k==="ragna"||o.k==="spore"); }   // la via automatica ci arriva ma non ci passa
function camminabile(M,x,y){ if(x<0||y<0||x>=M.W||y>=M.H) return false; if(M.chiusi&&M.chiusi[y*M.W+x]) return false; if(M.ing&&M.ing[y*M.W+x]) return false; const t=M.g[y][x]; return t==="."||t===","||t==="D"||t==="F"||t==="M"||t==="N"; }
function muro(M,x,y){ if(x<0||y<0||x>=M.W||y>=M.H) return true; const t=M.g[y][x]; return t==="#"||t==="L"; }
function generaLivello(n,seme,Lx){
  const r=casuale((seme>>>0)+n*7919+1), ri=(a,b)=>a+Math.floor(r()*(b-a+1)), L=Lx||LIVELLI[n%LIVELLI.length], bio=BIOMI[L.bioma];
  const W=Math.min(46,30+n*5), H=W, g=[]; for(let y=0;y<H;y++) g.push(new Array(W).fill("#"));
  const stanze=[{x:(W>>1)-3,y:H-7,w:7,h:5}], volute=8+n*2;
  for(let t=0;t<500&&stanze.length<volute;t++){ const w=ri(5,9),h=ri(4,7),x=ri(2,W-w-2),y=ri(2,H-h-2);
    if(stanze.some(s=>x<s.x+s.w+3&&x+w+3>s.x&&y<s.y+s.h+3&&y+h+3>s.y)) continue; stanze.push({x,y,w,h}); }
  const stanzaDi=new Int16Array(W*H).fill(-1);
  stanze.forEach((s,i)=>{ for(let y=s.y;y<s.y+s.h;y++) for(let x=s.x;x<s.x+s.w;x++){ g[y][x]="."; stanzaDi[y*W+x]=i; } s.cx=s.x+(s.w>>1); s.cy=s.y+(s.h>>1); });
  const dentro=[0], coll=[];
  while(dentro.length<stanze.length){ let best=null;
    for(const a of dentro) for(let b=0;b<stanze.length;b++){ if(dentro.includes(b)) continue; const d=Math.abs(stanze[a].cx-stanze[b].cx)+Math.abs(stanze[a].cy-stanze[b].cy); if(!best||d<best.d) best={a,b,d}; }
    coll.push([best.a,best.b]); dentro.push(best.b); }
  for(let k=0;k<2;k++){ const a=ri(0,stanze.length-1), b=ri(0,stanze.length-1); if(a!==b) coll.push([a,b]); }
  const scava=(x,y)=>{ if(g[y][x]==="#") g[y][x]=","; };
  for(const [a,b] of coll){ const A=stanze[a],B=stanze[b]; let x=A.cx,y=A.cy;
    const vx=()=>{ while(x!==B.cx){ x+=Math.sign(B.cx-x); scava(x,y); } }, vy=()=>{ while(y!==B.cy){ y+=Math.sign(B.cy-y); scava(x,y); } };
    if(r()<.5){ vx(); vy(); } else { vy(); vx(); } }
  const M={n,seme,W,H,g,stanze,stanzaDi,tema:L.tema,bio,L};
  // porte: dove un corridoio attraversa il muro di una stanza
  for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ if(!bio.porte||g[y][x]!==",") continue;
    if(!stanze.some(s=>x>=s.x-1&&x<=s.x+s.w&&y>=s.y-1&&y<=s.y+s.h)) continue;
    const o=muro(M,x-1,y)&&muro(M,x+1,y)&&!muro(M,x,y-1)&&!muro(M,x,y+1), v=muro(M,x,y-1)&&muro(M,x,y+1)&&!muro(M,x-1,y)&&!muro(M,x+1,y);
    if((o||v)&&g[y-1][x]!=="D"&&g[y][x-1]!=="D") g[y][x]="D"; }
  // luoghi all'aperto e grotte: sentieri più larghi e radure dai bordi irregolari, niente porte
  if(bio.org){ const agg=[]; for(let y=2;y<H-2;y++) for(let x=2;x<W-2;x++){
      if(g[y][x]===","){ if(r()<.6){ const d=r()<.5?[1,0]:[0,1]; if(g[y+d[1]][x+d[0]]==="#") agg.push([x+d[0],y+d[1],","]); } }
      else if(g[y][x]==="#"&&r()<.38&&stanze.some(s=>x>=s.x-1&&x<=s.x+s.w&&y>=s.y-1&&y<=s.y+s.h)&&[[1,0],[-1,0],[0,1],[0,-1]].some(d=>g[y+d[1]][x+d[0]]===".")) agg.push([x,y,"."]); }
    for(const [x,y,t] of agg) g[y][x]=t; }
  // arredi: quelli che bloccano il passo vengono tolti se chiudono una strada
  const conta=()=>{ let tot=0; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(camminabile(M,x,y)) tot++;
    const visti=new Uint8Array(W*H), coda=[[stanze[0].cx,stanze[0].cy]]; visti[stanze[0].cy*W+stanze[0].cx]=1; let c=1;
    while(coda.length){ const [x,y]=coda.pop(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx,ny=y+dy; if(camminabile(M,nx,ny)&&!visti[ny*W+nx]){ visti[ny*W+nx]=1; c++; coda.push([nx,ny]); } } }
    return c===tot; };
  const blocca=(x,y,t)=>{ if(g[y][x]!==".") return; if([[1,0],[-1,0],[0,1],[0,-1]].some(d=>{ const q=g[y+d[1]]&&g[y+d[1]][x+d[0]]; return q===","||q==="D"; })) return; if(x===stanze[0].cx&&Math.abs(y-stanze[0].cy)<2) return; g[y][x]=t; if(!conta()) g[y][x]="."; };
  stanze.forEach((s,i)=>{ const tipo=i===0?(bio.org?-1:0):(bio.tipi?bio.tipi[ri(0,bio.tipi.length-1)]:ri(0,7)); s.tipo=tipo; const sparsi=(t,n)=>{ for(let k=0;k<n;k++) blocca(ri(s.x,s.x+s.w-1),ri(s.y,s.y+s.h-1),t); };
    if(tipo===0){ for(const [a,b] of [[s.x+1,s.y+1],[s.x+s.w-2,s.y+1],[s.x+1,s.y+s.h-2],[s.x+s.w-2,s.y+s.h-2]]) if(a!==s.cx&&b!==s.cy) blocca(a,b,"P"); }
    else if(tipo===1){ const px=r()<.5?s.x+1:s.x+s.w-3, py=r()<.5?s.y+1:s.y+s.h-3; for(let b=py;b<py+2;b++) for(let a=px;a<px+2;a++) blocca(a,b,"A"); if(r()<.6) blocca(px+(px===s.x+1?2:-1),py,"A"); }
    else if(tipo===3){ for(const [a,b] of [[s.x,s.y],[s.x+s.w-1,s.y],[s.x,s.y+s.h-1],[s.x+s.w-1,s.y+s.h-1]]) if(r()<.75) blocca(a,b,"B"); if(r()<.5) blocca(s.x+1,s.y,"B"); }
    else if(tipo===5){ for(let a=s.x;a<s.x+s.w;a++) if(a!==s.cx&&(a-s.x)%3!==2) blocca(a,s.y,"S"); if(s.w>=6&&s.h>=5) blocca(s.cx+2,s.cy+1,"V"); }
    else if(tipo===6){ for(const [a,b] of [[s.x+1,s.y+1],[s.x+s.w-2,s.y+1],[s.x+1,s.y+s.h-2],[s.x+s.w-2,s.y+s.h-2]]) if(a!==s.cx&&b!==s.cy) blocca(a,b,"C"); }
    else if(tipo===7){ if(bio.org) sparsi("X",ri(3,5)); else { blocca(s.x+1,s.y,"Z"); blocca(s.x+s.w-2,s.y,"Z"); blocca(s.x,s.y+s.h-1,"X"); blocca(s.x+s.w-1,s.y+s.h-1,"X"); } }
    else if(tipo===8){ blocca(s.x+1,s.y,"T"); blocca(s.cx+1,s.cy+1,"E"); }
    else if(tipo===9){ for(const [a,b] of [[s.x+1,s.y+1],[s.x+s.w-2,s.y+1],[s.x+1,s.y+s.h-2],[s.x+s.w-2,s.y+s.h-2]]) if(a!==s.cx&&b!==s.cy) blocca(a,b,"I"); }
    else if(tipo===10) sparsi("Y",ri(3,6));
    else if(tipo===11) sparsi("Q",ri(3,5));
    if(tipo===14){ for(const [a,b] of [[s.x+1,s.y+1],[s.x+s.w-2,s.y+s.h-2],[s.x+s.w-2,s.y+1]]) if(a!==s.cx&&b!==s.cy) blocca(a,b,"O"); }
    if(tipo===15) blocca(s.cx+1,s.cy-1,"W");
    if(tipo===13){ for(let k=0;k<ri(5,8);k++){ const a=ri(s.x,s.x+s.w-1), b=ri(s.y,s.y+s.h-1); if(g[b][a]===".") g[b][a]="N"; } }
    if(bio.org&&tipo!==-1&&r()<.5) sparsi(bio.sassi||bio===BIOMI.grotta||bio===BIOMI.miniera?"Q":"Y",1);
    const nf=tipo===2?ri(4,7):tipo===4?ri(2,4):tipo>=5?0:ri(0,2);
    for(let k=0;k<nf;k++){ const a=ri(s.x,s.x+s.w-1), b=ri(s.y,s.y+s.h-1); if(g[b][a]===".") g[b][a]=tipo===4?"M":"F"; }
    if(bio.lant){ for(const a of [s.x+1,s.x+s.w-2]) if(g[s.y-1][a]==="#") g[s.y-1][a]="L";
      if(s.w>=8&&g[s.y-1][s.cx]==="#") g[s.y-1][s.cx]="L"; }
  });
  // frammenti del Sigillo sparsi nelle stanze lontane
  M.framm=[]; const quanti=L.ob==="frammenti"?6+Math.min(4,n):4; let giro=0;
  while(M.framm.length<quanti&&giro<400){ const s=stanze[1+(giro%(stanze.length-1))]; giro++; const a=ri(s.x,s.x+s.w-1), b=ri(s.y,s.y+s.h-1);
    if(g[b][a]==="."&&!M.framm.some(f=>f.x===a&&f.y===b)) M.framm.push({x:a,y:b,c:ri(0,2)}); }
  M.mostri=[]; M.pozioni=[]; M.trappole=[];
  const preso=(a,b)=>[M.framm,M.mostri,M.pozioni,M.trappole].some(l=>l.some(f=>f.x===a&&f.y===b));
  const pesi=[[70,30],[40,20],[25,20]][Math.min(n,2)], altre=()=>stanze[1+ri(0,stanze.length-2)];
  giro=0; while(M.mostri.length<Math.min(15,8+n)&&giro<600){ giro++; const s=altre(), a=ri(s.x,s.x+s.w-1), b=ri(s.y,s.y+s.h-1); if(g[b][a]!=="."||preso(a,b)) continue;
    const tipi=L.mostri; M.mostri.push({id:M.mostri.length+1,t:tipi[ri(0,tipi.length-1)],x:a,y:b}); }
  giro=0; while(M.pozioni.length<Math.min(3,1+(n>>1))&&giro<300){ giro++; const s=altre(), a=ri(s.x,s.x+s.w-1), b=ri(s.y,s.y+s.h-1); if(g[b][a]==="."&&!preso(a,b)) M.pozioni.push({x:a,y:b}); }
  giro=0; while(M.trappole.length<Math.min(9,3+n)&&giro<900){ giro++; const a=ri(1,W-2), b=ri(1,H-2), t=g[b][a]; if((t!==","&&t!==".")||preso(a,b)) continue;
    if(Math.abs(a-stanze[0].cx)+Math.abs(b-stanze[0].cy)<8) continue; if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>g[b+dy][a+dx]==="D")) continue; M.trappole.push({x:a,y:b}); }
  const dist=new Int16Array(W*H).fill(-1), cd=[[stanze[0].cx,stanze[0].cy]]; dist[stanze[0].cy*W+stanze[0].cx]=0;
  while(cd.length){ const [x,y]=cd.shift(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx,ny=y+dy; if(camminabile(M,nx,ny)&&dist[ny*W+nx]<0){ dist[ny*W+nx]=dist[y*W+x]+1; cd.push([nx,ny]); } } }
  M.cose=M.pozioni.map(f=>({x:f.x,y:f.y,k:"poz"})); M.uscita=null;
  const preso2=(a,b)=>preso(a,b)||M.cose.some(f=>f.x===a&&f.y===b)||(M.uscita&&M.uscita.x===a&&M.uscita.y===b);
  const libero=s=>{ let best=[s.cx,s.cy], bd=99; for(let b=s.y;b<s.y+s.h;b++) for(let a=s.x;a<s.x+s.w;a++){ if(g[b][a]!=="."||preso2(a,b)||dist[b*W+a]<0) continue; const d=Math.abs(a-s.cx)+Math.abs(b-s.cy); if(d<bd){ bd=d; best=[a,b]; } } return best; };
  const lontane=stanze.slice(1).map(s=>{ const c=libero(s); return {s,d:dist[c[1]*W+c[0]]}; }).sort((a,b)=>b.d-a.d).map(q=>q.s);
  M.obiettivo=L.ob;
  const u0=libero(lontane[0]); M.uscita={x:u0[0],y:u0[1]};
  if(M.obiettivo==="chiave"){ const c=libero(lontane[1]); M.cose.push({x:c[0],y:c[1],k:"forz",c:"chiave"}); }
  if(M.obiettivo==="boss"){ M.mostri=M.mostri.filter(m=>!(m.x===u0[0]&&m.y===u0[1])); M.mostri.push({id:99,t:L.capo,x:u0[0],y:u0[1]}); for(let k=0;k<1;k++){ const c=libero(lontane[0]); if(!M.mostri.some(m=>m.x===c[0]&&m.y===c[1])) M.mostri.push({id:100+k,t:L.scorta,x:c[0],y:c[1]}); } }
  const sparge=(o,quanti)=>{ let fatti=0, gg=0; while(fatti<quanti&&gg<400){ gg++; const s=altre(), a=ri(s.x,s.x+s.w-1), b=ri(s.y,s.y+s.h-1);
    if(g[b][a]==="."&&!preso2(a,b)&&dist[b*W+a]>=0){ M.cose.push(Object.assign({x:a,y:b},o,o.k==="perg"?{n:fatti}:{})); fatti++; } } };
  sparge({k:"forz",c:"oro"},2+Math.min(3,n));
  if(M.obiettivo==="caccia"){ let k=0, gg=0; while(k<5&&gg<400){ gg++; const s=altre(), a=ri(s.x,s.x+s.w-1), b=ri(s.y,s.y+s.h-1); if(g[b][a]==="."&&!preso2(a,b)&&dist[b*W+a]>=0){ M.mostri.push({id:200+k,t:L.preda,x:a,y:b}); k++; } } } sparge({k:"forz",c:"poz"},1); sparge({k:"perg"},2); sparge({k:"font",u:1},1); sparge({k:"forz",c:"ogg"},2);
  const p=stanze[0]; M.partenze=[[p.cx-1,p.cy],[p.cx+1,p.cy],[p.cx,p.cy-1],[p.cx,p.cy+1]];
  if(n>=3){ const c=M.mostri.filter(m=>m.id<99&&m.t!==L.preda); if(c.length>4) c[c.length-1].t=24; if(n>=14&&c.length>8) c[c.length-2].t=24; }
  { const rb=casuale((seme>>>0)+n*313+7), occ=(a,b)=>M.mostri.some(m=>m.x===a&&m.y===b)||M.cose.some(o=>o.x===a&&o.y===b)||M.framm.some(f=>f.x===a&&f.y===b)||M.trappole.some(t=>t.x===a&&t.y===b)||(M.uscita&&M.uscita.x===a&&M.uscita.y===b)||M.partenze.some(p=>Math.abs(p[0]-a)+Math.abs(p[1]-b)<3);
    let kb=0, gb=0; while(kb<Math.min(4,1+(n>>2))&&gb<300){ gb++; const q=stanze[1+Math.floor(rb()*(stanze.length-1))], a=q.x+1+Math.floor(rb()*Math.max(1,q.w-2)), b=q.y+1+Math.floor(rb()*Math.max(1,q.h-2)); let aperto=true;
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) if(!g[b+dy]||g[b+dy][a+dx]!=="."||(M.gallina&&M.gallina.x===a+dx&&M.gallina.y===b+dy)) aperto=false;
      if(aperto&&!occ(a,b)&&!M.mostri.some(m=>m.t===25&&Math.abs(m.x-a)+Math.abs(m.y-b)<3)){ M.mostri.push({id:300+kb,t:25,x:a,y:b}); kb++; } }
    if(n>=2){ const fz=M.cose.filter(o=>o.k==="forz"&&o.c==="oro"); if(fz.length>2&&rb()<.5) fz[Math.floor(rb()*fz.length)].c="mimo"; }
    const libero=(a,b)=>g[b]&&g[b][a]==="."&&!occ(a,b)&&!(M.gallina&&M.gallina.x===a&&M.gallina.y===b);
    if(n>=1){ for(let t=0;t<120;t++){ const q=stanze[1+Math.floor(rb()*(stanze.length-1))], a=q.x+Math.floor(rb()*q.w), b=q.y+Math.floor(rb()*q.h); if(libero(a,b)){ M.cose.push({x:a,y:b,k:"png",i:Math.floor(rb()*INCONTRI.length),q:Math.floor(rb()*97)}); break; } } }
    let ks=0; for(let t=0;t<400&&ks<1+(n>3?1:0);t++){ const q=stanze[1+Math.floor(rb()*(stanze.length-1))], a=rb()<.5?q.x:q.x+q.w-1, b=rb()<.5?q.y:q.y+q.h-1; if(libero(a,b)&&[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>g[b+d[1]][a+d[0]]==="#").length>=2&&!M.cose.some(o=>o.k==="segr"&&Math.abs(o.x-a)+Math.abs(o.y-b)<6)){ M.cose.push({x:a,y:b,k:"segr"}); ks++; } } }
  { const rg=casuale((seme>>>0)+n*977+13); if(rg()<.34&&stanze.length>2){ const q=stanze[1+Math.floor(rg()*(stanze.length-1))], a=q.cx+1, b=q.cy+1; if(g[b]&&g[b][a]==="."&&!M.cose.some(o=>o.x===a&&o.y===b)&&!(M.uscita&&M.uscita.x===a&&M.uscita.y===b)) M.gallina={x:a,y:b}; } }
  sgombra(M);
  return M;
}
function sgombra(M){ const g=M.g, W=M.W, H=M.H, OST="ABCEIOPQSTVWXYZ", cam=(x,y)=>camminabile(M,x,y), tolti=[];
  for(let giro=0;giro<3;giro++){ let n=0;
    for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ if(OST.indexOf(g[y][x])<0) continue; let via=false;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy; if(!cam(nx,ny)) continue;
        if(!cam(nx+dy,ny+dx)&&!cam(nx-dy,ny-dx)) via=true;                       // la casella accanto è un passaggio stretto
        if(cam(x-dx,y-dy)&&!cam(x+dy,y+dx)&&!cam(x-dy,y-dx)) via=true; }          // l'ostacolo stesso tappa un corridoio
      if(via){ g[y][x]="."; tolti.push(x+","+y); n++; } }
    if(!n) break; }
  if(tolti.length){ const via=new Set(tolti), f=l=>Array.isArray(l)?l.filter(q=>!via.has((q.x!==undefined?q.x:q[0])+","+(q.y!==undefined?q.y:q[1]))):l; for(const k of ["acque","fuochi","luci","lanterne"]) if(M[k]) M[k]=f(M[k]); }
  M.sgombrati=tolti.length; }
/* Che cosa si scopre stando su una casella: la stanza intera, oppure un tratto di corridoio */
function rivelaDa(M,v,x,y){
  let nuovi=0; const W=M.W;
  const segna=(a,b)=>{ if(a<0||b<0||a>=W||b>=M.H) return; const i=b*W+a; if(!v[i]){ v[i]=1; if(camminabile(M,a,b)) nuovi++; } };
  const tutta=s=>{ for(let b=s.y-1;b<=s.y+s.h;b++) for(let a=s.x-1;a<=s.x+s.w;a++) segna(a,b); };
  const si=M.stanzaDi[y*W+x]; if(si>=0) tutta(M.stanze[si]);
  if(M.g[y][x]==="D") for(const s of M.stanze) if(x>=s.x-1&&x<=s.x+s.w&&y>=s.y-1&&y<=s.y+s.h) tutta(s);
  const d={}, coda=[[x,y]]; d[chiave(x,y)]=0;
  while(coda.length){ const [cx,cy]=coda.shift(), dd=d[chiave(cx,cy)];
    for(let b=-1;b<=1;b++) for(let a=-1;a<=1;a++) segna(cx+a,cy+b);
    if(dd>=4||(M.g[cy][cx]==="D"&&dd>0)) continue;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=cx+dx,ny=cy+dy,k=chiave(nx,ny); if(d[k]===undefined&&camminabile(M,nx,ny)){ d[k]=dd+1; coda.push([nx,ny]); } } }
  return nuovi;
}
function raggiungibili(M,v,s,eroe,passi){
  const h=s.eroi[eroe], da={}, coda=[[h.x,h.y]]; da[chiave(h.x,h.y)]={d:0,prev:null};
  while(coda.length){ const [x,y]=coda.shift(), d=da[chiave(x,y)].d; if(d>=passi) continue;
    for(const [dx,dy] of DIR){ const nx=x+dx,ny=y+dy,k=chiave(nx,ny);
      if(da[k]||!camminabile(M,nx,ny)||!v[ny*M.W+nx]) continue; if(s.mostri&&s.mostri.some(m=>m.x===nx&&m.y===ny)) continue;
      da[k]={d:d+1,prev:[x,y]};
      // una trappola in vista si può raggiungere ma non attraversare (tranne il nano, che la disinnesca)
      if(!(eroe!==1&&s.trappole&&s.trappole.some(t=>t.v&&t.x===nx&&t.y===ny))&&!ardente(s,nx,ny)&&!ferma(s,nx,ny)) coda.push([nx,ny]); } }
  return da;
}
function occupata(s,x,y,tranne){ return s.eroi.some((h,i)=>i!==tranne&&h.pv>0&&h.x===x&&h.y===y); }   // un eroe a terra non blocca il passo
function percorso(da,x,y){ const p=[]; let c=[x,y]; while(c){ p.unshift(c); c=da[chiave(c[0],c[1])].prev; } return p; }
const DIR=[[1,0],[-1,0],[0,1],[0,-1]];
const PVMOSTRO=n=>Math.floor((n+1)/2)+(n>=2?1:0)+Math.floor(n/5), PVCAPO=n=>Math.floor(n*1.2)+3, ATTMOSTRO=n=>n<3?0:1+Math.floor(n/5)+(n>=12?1:0), ATTCAPO=n=>Math.floor(n/5)+(n>=2?1:0)+(n>=9?1:0);
const MOSTRI=[{nome:"Folletto",art:"il",pv:2,att:2,dif:1,mov:6},{nome:"Melma",art:"la",pv:4,att:2,dif:0,mov:3},{nome:"Scheletro",art:"lo",pv:3,att:3,dif:2,mov:5},
  {nome:"Pipistrello",art:"il",pv:1,att:2,dif:0,mov:9},{nome:"Arciere d'ossa",art:"l'",pv:2,att:3,dif:1,mov:4,git:4},{nome:"Guardiano di Pietra",art:"il",pv:22,att:5,dif:3,mov:4,grande:1,capo:1},
  {nome:"Lupo",art:"il",pv:3,att:3,dif:1,mov:8},{nome:"Ragno delle grotte",art:"il",pv:3,att:2,dif:1,mov:6},{nome:"Fuoco fatuo",art:"il",pv:2,att:3,dif:2,mov:5,git:3},
  {nome:"Troll delle nevi",art:"il",pv:7,att:4,dif:2,mov:4},{nome:"Bandito",art:"il",pv:4,att:3,dif:2,mov:5},
  {nome:"Capobranco",art:"il",pv:20,att:5,dif:2,mov:7,grande:1,capo:1},{nome:"Drago di Brina",art:"il",pv:30,att:6,dif:3,mov:5,git:3,grande:1,capo:1},
  {nome:"Scorpione",art:"lo",pv:4,att:3,dif:2,mov:6},{nome:"Mummia",art:"la",pv:6,att:3,dif:2,mov:3},{nome:"Spettro",art:"lo",pv:4,att:4,dif:1,mov:6,git:3},{nome:"Tizzone",art:"il",pv:5,att:4,dif:1,mov:5},{nome:"Cavaliere nero",art:"il",pv:8,att:4,dif:3,mov:4},
  {nome:"Re Scorpione",art:"il",pv:26,att:6,dif:3,mov:6,grande:1,capo:1},{nome:"Golem di Lava",art:"il",pv:32,att:6,dif:3,mov:4,grande:1,capo:1},{nome:"Custode delle Ore",art:"il",pv:30,att:6,dif:4,mov:5,grande:1,capo:1},
  {nome:"Regina degli Spettri",art:"la",pv:32,att:7,dif:2,mov:6,git:3,grande:1,capo:1},{nome:"Ombra di Aldebrando",art:"l'",pv:34,att:7,dif:3,mov:5,git:4,grande:1,capo:1},{nome:"Senza Nome",art:"il",pv:44,att:7,dif:3,mov:5,git:3,grande:1,capo:1}];
const GITTATA={guerriero:0,nano:0,esploratrice:3,stregone:3};
const mioTurno=s=>s.turno<4&&uguale(s.posti[s.turno].g,MIO);
function lineaLibera(M,x0,y0,x1,y1){ let dx=Math.abs(x1-x0), dy=Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1, e=dx-dy, x=x0, y=y0;
  for(let k=0;k<40;k++){ if(x===x1&&y===y1) return true; if(!(x===x0&&y===y0)){ const t=M.g[y][x]; if(t==="#"||t==="L"||t==="P"||t==="B"||t==="S"||t==="Z"||t==="X"||t==="Y"||t==="I"||t==="T"||t==="O") return false; }
    const e2=2*e; if(e2>-dy){ e-=dy; x+=sx; } if(e2<dx){ e+=dx; y+=sy; } } return false; }
function bersagli(M,v,s,i){ const h=s.eroi[i]; if(!h||h.pv<=0) return []; const r=Math.max(0,GITTATA[CLASSI[i].id]+effetti(h).git);
  return s.mostri.filter(m=>{ if(!v[m.y*M.W+m.x]) return false; const dx=Math.abs(m.x-h.x), dy=Math.abs(m.y-h.y); if(dx+dy===1) return true; return r>0&&Math.max(dx,dy)<=r&&lineaLibera(M,h.x,h.y,m.x,m.y); }); }
MOSTRI.push({nome:"Sciamano",art:"lo",pv:4,att:2,dif:1,mov:4,ia:"sciamano"},{nome:"Barile esplosivo",art:"il",pv:1,att:0,dif:0,mov:0,fermo:1});
for(const [t,o] of Object.entries({0:{ia:"codardo"},10:{ia:"codardo"},6:{ia:"branco"},11:{ia:"branco"},7:{st:"vel"},13:{st:"vel"},18:{st:"vel"},9:{st:"gel"},12:{st:"gel"},8:{st:"fuo"},16:{st:"fuo"},19:{st:"fuo"},14:{st:"sto"},20:{st:"sto"}})) Object.assign(MOSTRI[t],o);
for(const [k,q] of Object.entries({asciaGelo:"gel",spadaFuoco:"fuo",arcoFuoco:"fuo",meteora:"fuo",martelloTuono:"sto"})) if(OGG[k]) OGG[k].st=q;
const INCONTRI=[
  {n:"Mercante ambulante",c:"#ffb040",t:"«Psst! Pozioni, piume, e nessuna domanda. Prezzi da cripta.»",s:[{t:"Compra una pozione (8 monete)",a:"poz",oro:8},{t:"Compra una piuma di fenice (22 monete)",a:"piuma",oro:22},{t:"Saluta e prosegui",a:"niente"}]},
  {n:"Prigioniero",c:"#c8c8d8",t:"Dietro le sbarre, un tipo magro vi fa cenno. «Tiratemi fuori e vi dico tutto quello che so di questo posto.»",s:[{t:"Apri la gabbia",a:"libera"},{t:"Perquisisci prima le sue tasche",a:"tasche"},{t:"Lascialo dov'è",a:"niente"}]},
  {n:"Viandante degli enigmi",c:"#8a6ad8",enigma:1,t:"«Fermi lì. Un indovinello, e se sbagliate rido io.»",s:[]},
  {n:"Statua che piange",c:"#9fe0ff",t:"Una statua di pietra piange lacrime vere. Negli occhi ha due gemme grandi come noci.",s:[{t:"Asciugale le lacrime",a:"cura"},{t:"Prendi le gemme",a:"gemme"},{t:"Meglio non toccare",a:"niente"}]},
  {n:"Gatto nero",c:"#3a3a52",t:"Un gatto nero vi guarda dall'alto di una cassa, con l'aria di chi è il padrone del posto. Probabilmente lo è.",s:[{t:"Accarezzalo",a:"gatto"},{t:"Offrigli una pozione",a:"gattoPoz"},{t:"Ignoralo (si offende)",a:"niente"}]},
  {n:"Fabbro errante",c:"#ff7a3a",t:"«Lame smussate? Dieci monete e tagliano anche il buio.»",s:[{t:"Fai affilare le armi (10 monete)",a:"affila",oro:10},{t:"No, grazie",a:"niente"}]},
  {n:"Spirito del luogo",c:"#6aff8a",t:"Una luce verde vi gira attorno. Sembra aspettare qualcosa. Un'offerta, forse.",s:[{t:"Offri 5 monete",a:"trappole",oro:5},{t:"Chiedile un consiglio",a:"consiglio"},{t:"Prosegui",a:"niente"}]},
  {n:"Bardo stonato",c:"#ff7ac0",t:"«Volete sentire la ballata dei Quattro Eroi? Ha solo quarantadue strofe.»",s:[{t:"Ascolta (tutta)",a:"ballata"},{t:"Tiragli una moneta perché smetta",a:"smetti",oro:1},{t:"Scappa",a:"niente"}]} ];
const ENIGMI=[["Più ne togli, più diventa grande. Cos'è?",["Un buco","Una torta","Il nano"],0],["Ha i denti ma non morde. Cos'è?",["Un lupo educato","Un pettine","Una spada"],1],["Va sempre avanti e non torna mai indietro. Cos'è?",["Brando","Un gambero","Il tempo"],2],["Più è nera, più è pulita. Cos'è?",["La notte","La lavagna","La coscienza di Aldebrando"],1]];
const MISSIONI={illesi:"nessun eroe deve finire a terra",rapidi:"finite il capitolo entro {n} giri",forzieri:"aprite tutti i forzieri",trappole:"non fate scattare nessuna trappola"};
function testoMissione2(q){ return q?MISSIONI[q.k].replace("{n}",q.n):""; }
const CHIACCHIERE=["«Dicono che il nano russi così forte da svegliare i sigilli.»","«Se vedete una gallina d'oro, non fatele domande.»","«Lo sciamano cura gli altri. Menatelo per primo, date retta.»","«I barili rossi? Mai starci accanto. Chiedete a mio cugino. Anzi no.»","«Il fabbro lavora meglio se gli portate materiali. E monete. Soprattutto monete.»","«Un eroe a terra si rialza con una pozione, se gli state vicino.»","«I lupi puntano sempre il più debole. Tenetelo dietro.»","«Ho visto un forziere mordere un uomo. Non scherzo.»"];
MOSTRI.push({nome:"Forziere affamato",art:"il",pv:6,att:4,dif:2,mov:5});
/* ---------- bivi della storia: capitoli alternativi ---------- */
const ALT={
  5:{titolo:"Le Colline dei Mulini", bioma:"villaggio", tema:6, ob:"fuga", mostri:[10,10,6,0,3],
     bivio:"Dalle grotte escono due sentieri: uno scende nella palude, tra le luci dei fuochi fatui; l'altro sale sulle colline, dove i mulini girano anche senza vento.",
     storia:["Avete scelto le colline. I mulini girano piano, senza un filo di vento, e a ogni giro si sente un rintocco lontano.","Tra i mulini si nasconde una banda di banditi che non ama i forestieri. Non serve batterli tutti: basta arrivare dall'altra parte."],
     pergamene:["Registro del mugnaio: «Oggi il mulino ha macinato da solo. Di nuovo. Ho smesso di chiedermi cosa.»","«Le pale non le muove il vento. Le muove la campana, quando qualcuno la cerca.»"]},
  13:{titolo:"Le Catacombe dei Mercanti", bioma:"cripta", tema:10, ob:"chiave", mostri:[14,2,10,15,2],
     bivio:"Oltre il deserto ci sono due strade: il bosco fermo all'ultimo giorno d'autunno, oppure la vecchia via dei mercanti, che passa sotto terra tra le loro tombe.",
     storia:["Avete scelto la via sotterranea. I mercanti di un tempo si facevano seppellire con la merce, per continuare a vendere anche dopo.","L'uscita è chiusa da una grata, e la chiave è in uno dei loro forzieri. Qualche mercante è ancora di guardia, e non fa sconti."],
     pergamene:["Epitaffio: «Qui giace Ottone, mercante. Comprava a uno, vendeva a tre. Ora non compra più.»","«Un uomo con una lanterna è passato di qui. Ha pagato il pedaggio a tutti i morti, uno per uno. Con la sua ombra.»"]},
  23:{titolo:"Il Passaggio sotto il Ghiaccio", bioma:"neve", tema:16, ob:"caccia", preda:9, mostri:[9,6,8,9,15],
     bivio:"Il cancello di cristallo si apre sul cielo: davanti a voi un ponte di nuvole. Ma Durgan ha trovato anche una galleria scavata nel ghiaccio, che passa sotto la montagna.",
     storia:["Avete scelto la galleria. È fredda, stretta e buia, ma ha un pavimento vero, e Brando ne è molto contento.","I troll delle nevi hanno fatto della galleria la loro tana. Finché ce n'è uno in piedi, non si passa."],
     pergamene:["Inciso nel ghiaccio: «Troll delle nevi: non svegliare. Se svegli: non correre. Se corri: più veloce.»","«Sopra le vostre teste, sul ponte, cammina qualcosa di nero. Vi segue da sopra, passo dopo passo.»"]},
};
function LIVN(s,n){ return (s&&s.vie&&s.vie[n]==="b"&&ALT[n])||LIVELLI[n%LIVELLI.length]; }
function LIV(s){ return LIVN(s,s.livello); }
const SPEC={
  guerriero:[{k:"paladino",n:"Paladino",d:"+1 scudo. Ogni nemico che abbatte gli ridà 1 vita",m:{dif:1}},{k:"berserker",n:"Berserker",d:"+2 dadi d'attacco, ma 1 scudo in meno",m:{att:2,dif:-1}}],
  nano:[{k:"guardiano",n:"Guardiano",d:"+2 scudi e +1 vita",m:{dif:2,vita:1}},{k:"geniere",n:"Geniere",d:"Le sue bombe fanno 1 danno in più, e ne riceve una a ogni capitolo",m:{}}],
  esploratrice:[{k:"cacciatrice",n:"Cacciatrice",d:"+1 gittata e +1 dado d'attacco",m:{git:1,att:1}},{k:"ombra",n:"Ombra",d:"+2 movimento; se il nemico è preso tra lei e un compagno, 2 dadi in più invece di 1",m:{mov:2}}],
  stregone:[{k:"chierico",n:"Chierico",d:"+1 vita. A ogni suo turno ridà 1 vita al compagno più ferito entro 3 caselle",m:{vita:1}},{k:"piromante",n:"Piromante",d:"+1 magia; ogni incantesimo che ferisce incendia il bersaglio",m:{mag:1}}] };
const SPECK={}; for(const c in SPEC) for(const q of SPEC[c]) SPECK[q.k]=q;
const MALE={veloci:["Nemici svelti","si muovono di 2 caselle in più"],feroci:["Nemici feroci","attaccano con 1 dado in più"],coriacei:["Nemici coriacei","hanno 2 vite in più"],arido:["Gola secca","niente pozioni per curarsi durante il capitolo"]};
const TATTICI={bomba:["Bomba","3 danni a un nemico entro 4 caselle e 2 a chi gli sta accanto",15],fumo:["Fumogeno","tu e i compagni entro 2 caselle non potete essere presi di mira fino al vostro prossimo turno",12],richiamo:["Pergamena del richiamo","tutti i compagni in piedi compaiono accanto a te",18]};
function riparo(M,o){ return DIR.some(([dx,dy])=>{ const t=M.g[o.y+dy]&&M.g[o.y+dy][o.x+dx]; return !!t&&"PBSCZXVYQTIOW".includes(t); }); }
function settimana(){ return Math.floor((Date.now()/86400000+3)/7); }
const vistoDa=s=>{ const v=new Uint8Array(s.visto.length); for(let i=0;i<v.length;i++) v[i]=s.visto.charCodeAt(i)-48; return v; };

/* =====================================================================
   MOTORE: le regole. Ogni azione modifica lo stato e viene salvata nell'archivio.
   ===================================================================== */
/* ---------- arena: due squadre di quattro eroi. Chi ha il turno vede gli avversari come «mostri»; a fine turno le parti si scambiano ---------- */
MOSTRI.push({nome:"Guerriero rivale",art:"il",pv:12,att:5,dif:3,mov:0,rivale:0},{nome:"Nano rivale",art:"il",pv:8,att:5,dif:3,mov:0,rivale:1},{nome:"Esploratrice rivale",art:"l'",pv:6,att:5,dif:2,mov:0,rivale:2},{nome:"Stregone rivale",art:"lo",pv:8,att:4,dif:1,mov:0,rivale:3});
const ARENA0=MOSTRI.length-4;
const Arena={
  vista(h,j){ return {id:100+j,t:ARENA0+j,er:j,x:h.x,y:h.y,pv:h.pv,pm:vitaMax(h),st:Object.assign({},h.st||{},{nom:0})}; },
  viste(eroi){ return eroi.map((h,j)=>h.pv>0?this.vista(h,j):null).filter(Boolean); },
  riporta(mostri,eroi){ eroi.forEach((h,j)=>{ if(h.pv<=0) return; const m=mostri.find(q=>q.er===j); if(!m||m.pv<=0){ h.pv=0; return; } h.x=m.x; h.y=m.y; h.pv=Math.min(m.pv,vitaMax(h)); const a=m.st||{}, b=h.st=h.st||{}; for(const k of ["vel","fuo","sto","gel"]) b[k]=a[k]||0; }); },
  finita(s){ return !s.mostri.some(m=>m.er!=null)?s.sq:(!s.eroi.some(h=>h.pv>0)?1-s.sq:null); },
  scambia(s){ for(let giro=0;giro<4;giro++){ const R=s.riv, A=s.eroi; this.riporta(s.mostri,R.eroi);
      s.riv={eroi:A,zaino:s.zaino,posti:s.posti,log:s.log,seq:s.seq,st:s.st,stT:s.stT}; s.eroi=R.eroi; s.zaino=R.zaino; s.posti=R.posti; s.log=R.log; s.seq=R.seq; s.st=R.st; s.stT=R.stT;
      s.mostri=this.viste(A); s.sq=1-s.sq; if(s.sq===0) s.giri=(s.giri||0)+1; s.agito=false; s.dadi=null; s.marcia=0; s.uscire=null; s.turno=-1; Motore.prossimo(s); if(s.turno!==4||this.finita(s)!=null) return; } },
  /* cosa vede ciascuna squadra: chi ha il turno vede lo stato cosi' com'e', l'altra lo vede rovesciato e in attesa */
  per(s,sq){ let v; if(sq===s.sq) v=Object.assign({},s); else { const R=s.riv, miei=clona(R.eroi); this.riporta(s.mostri,miei); v=Object.assign({},s,{eroi:miei,zaino:R.zaino,posti:R.posti,log:R.log,seq:R.seq,st:R.st,stT:R.stT,mostri:this.viste(s.eroi),turno:4,passo:"mostri",dadi:null,agito:false}); }
    v.riv=null; v.arena=Object.assign({},s.arena,{io:sq}); return v; } };
const Motore={
  nuovo(nomeParty,capo){ return { v:3, nome:nomeParty, capo, seme:1+rnd(2e9), fase:"sala", livello:0, turno:0, passo:"tiro", agito:false, dadi:null, seq:0, log:[],
    posti:CLASSI.map(()=>({g:null})), eroi:CLASSI.map(c=>({x:0,y:0,framm:0,uccisi:0,ab:0,eq:{arma:ARMA_BASE[c.id],corpo:"cuoio",acc:"nessuno",acc2:"nessuno",tinta:"t0"},pv:c.base.vita,stat:clona(c.base),pot:[]})),
    frammenti:[], mostri:[], trappole:[], cose:[], zaino:{oro:0,pozioni:1,piume:1,tat:{bomba:1},chiave:0,ogg:["lancia","accette","pugnali","brina","amuleto"]}, obiettivo:"frammenti", totale:0, visto:"", scelte:[null,null,null,null] }; },
  conta(s,o){ try{ const z=()=>[0,1,2,3].map(()=>({d:0,u:0,s:0,c:0,f:0,t:0,p:0,v:0,r:0,x:0})); if(o.t==="liv"){ s.st=z(); return; } if(!s.st) s.st=z(); if(!s.stT) s.stT=z();
      const piu=(e,k,n)=>{ if(e>=0&&e<4&&n>0){ s.st[e][k]+=n; s.stT[e][k]+=n; } };
      if(o.t==="att"){ piu(o.e,"d",o.danno||0); piu(o.e,"u",o.morto?1:0); if(!o.danno) piu(o.e,"v",1); }
      else if(o.t==="matt"){ piu(o.e,"s",o.danno||0); piu(o.e,"c",o.ko?1:0); }
      else if(o.t==="muovi"){ piu(o.e,"p",(o.via||[]).length-1); piu(o.e,"t",o.tr?1:0); piu(o.e,"c",o.ko?1:0); piu(o.e,"f",(o.racc||[]).filter(r=>r.k==="oro"||r.k==="ogg"||r.k==="chiave"||r.k==="mimo").length); }
      else if(o.t==="bevi") piu(o.e,"x",1); else if(o.t==="ria") piu(o.e,"r",1);
      else if(o.t==="usa"&&o.col) piu(o.e,"d",o.col.reduce((a,c)=>a+(c.m!==undefined?c.danno||0:0),0)); }catch(e){} },
  ev(s,o){ this.conta(s,o); o.q=++s.seq; o.o=Date.now(); s.log.push(o); if(s.log.length>70) s.log.splice(0,s.log.length-70); },
  chi(s,i){ return s.posti[i].g||"Computer"; },
  prendi(s,i,nome){ const p=s.posti[i]; if(!p||p.g) return false; p.g=nome; this.ev(s,{t:"posto",e:i,chi:nome,su:1}); },
  lascia(s,i,nome){ const p=s.posti[i]; if(!p||!p.g||!(uguale(p.g,nome)||uguale(s.capo,nome))) return false; this.ev(s,{t:"posto",e:i,chi:p.g,su:0}); p.g=null; },
  inizia(s){ if(s.fase!=="sala"||!s.posti.some(p=>p.g)) return false; this.livello(s,0); },
  autoEq(s){ if(s.livello>=4) s.eroi.forEach((h,i)=>{ if(!s.posti[i].g&&!h.sp) h.sp=SPEC[CLASSI[i].id][0].k; });
    const val=(o,cl)=>{ const m=o.m||{}; return (cl==="stregone"?(m.mag||0)*3+(m.att||0)*.2:(m.att||0)*3)+(m.dif||0)*2.6+(m.vita||0)*1.2+(m.mov||0)*.6+(m.git||0)*1.5; };
    s.eroi.forEach((h,i)=>{ if(s.posti[i].g) return; const cl=CLASSI[i].id; for(const slot of SLOT){ const tipo=slot==="acc2"?"acc":slot; let best=null, bv=val(OGG[h.eq[slot]]||{},cl)+.01;
      for(const k of s.zaino.ogg){ const o=OGG[k]; if(o.slot!==tipo||(o.cl&&!o.cl.includes(cl))) continue; const q=val(o,cl); if(q>bv){ bv=q; best=k; } }
      if(best){ s.zaino.ogg.splice(s.zaino.ogg.indexOf(best),1); const vecchio=h.eq[slot]; if(OGG[vecchio]&&!OGG[vecchio].base) s.zaino.ogg.push(vecchio); h.eq[slot]=best; } } }); },
  livello(s,n){ if(n<LIVELLI.length&&s.infinito) s.infinito=0; s.uscire=null; s.pronti=null; this.autoEq(s); this.allinea(s); s.mal=s.male||[]; s.male=[]; s.record=Math.max(s.record||0,n+1); s.q={k:Object.keys(MISSIONI)[((s.seme>>>0)+n*7)%4],n:16+n}; if(s.eroi.some(h=>h.sp==="geniere")){ s.zaino.tat=s.zaino.tat||{}; s.zaino.tat.bomba=(s.zaino.tat.bomba||0)+1; } s.giri=0; s.caduti=0; s.scattate=0; s.incontro=null; s.quiete=0; s.livello=n; s.fase="gioco"; s.turno=0; s.passo="tiro"; s.agito=false; s.dadi=null; s.scelte=[null,null,null,null];
    const M=mappaDi(s), v=new Uint8Array(M.W*M.H);
    s.eroi.forEach((h,i)=>{ h.x=M.partenze[i][0]; h.y=M.partenze[i][1]; h.st=null; h.gr=0; h.prov=0; h.scudo=0; h.nasc=0; h.lento=0; h.ba=s.elisir?1:0; h.pv=vitaMax(h); h.ab=0; h.guardia=0; h.saldo=0; if(!abSbloccata(s,h.abSel||0,CLASSI[i].id)) h.abSel=0; rivelaDa(M,v,h.x,h.y); });
    s.frammenti=clona(M.framm); s.totale=s.frammenti.length; s.cose=clona(M.cose); s.obiettivo=M.obiettivo; s.zaino.chiave=0; if(s.oro0===undefined||s.liv0!==n){ s.oro0=s.zaino.oro; s.poz0=s.zaino.pozioni; s.liv0=n; s.tent=0; } else { s.tent=(s.tent||0)+1; s.zaino.oro=s.oro0; s.zaino.pozioni=Math.max(1,s.poz0)+Math.min(3,s.tent); }
    s.mostri=M.mostri.map(m=>{ const pv=MOSTRI[m.t].fermo?1:(MOSTRI[m.t].capo?MOSTRI[m.t].pv+PVCAPO(n):MOSTRI[m.t].pv+PVMOSTRO(n))+(s.mal.includes("coriacei")?2:0); return {id:m.id,t:m.t,x:m.x,y:m.y,pv,pm:pv}; }); s.trappole=M.trappole.map(t=>({x:t.x,y:t.y,v:0}));
    s.pozze=null; s.scotta=null; if(storia(s)){ const D=s.dec||{};
      if((n===28||n===29)&&D.ald==="no") s.zaino.pozioni+=2;
      if(n===29){ if(D.ombra==="rendi"){ const b=s.mostri.find(q=>MOSTRI[q.t].capo); if(b) b.pv=Math.max(1,b.pv-8); } if(D.ombra==="distruggi") s.eroi.forEach(h=>{ h.ba=(h.ba||0)+1; }); }
      const e=({15:1,18:3,23:0,25:2})[n]; if(e!==undefined&&!(s.ric||{})[n]){ const st=M.stanze, occ=(x,y)=>s.cose.some(o=>o.x===x&&o.y===y)||s.frammenti.some(f=>f.x===x&&f.y===y)||s.mostri.some(q=>q.x===x&&q.y===y)||s.trappole.some(t=>t.x===x&&t.y===y)||(M.uscita&&M.uscita.x===x&&M.uscita.y===y); let ok=0;
        for(let k=0;k<st.length-1&&!ok;k++){ const r=st[1+((s.seme>>>0)+k)%(st.length-1)]; for(let y=r.y+1;y<r.y+r.h-1&&!ok;y++) for(let x=r.x+1;x<r.x+r.w-1&&!ok;x++) if(M.g[y][x]==="."&&!occ(x,y)){ s.cose.push({k:"ric",e,x,y}); ok=1; } } } }
    s.mec=null; if(n>0&&M.stanze&&M.stanze.length>=3){ const st=M.stanze, L=st.length-1, sm=(s.seme>>>0)%100000+n*7, occ=(x,y)=>s.cose.some(o=>o.x===x&&o.y===y)||s.frammenti.some(f=>f.x===x&&f.y===y)||s.mostri.some(q=>q.x===x&&q.y===y)||s.trappole.some(t=>t.x===x&&t.y===y)||s.eroi.some(h=>h.x===x&&h.y===y)||(M.uscita&&M.uscita.x===x&&M.uscita.y===y)||(M.gallina&&M.gallina.x===x&&M.gallina.y===y);
      const liberi=r=>{ const o=[]; for(let y=r.y+1;y<r.y+r.h-1;y++) for(let x=r.x+1;x<r.x+r.w-1;x++) if(M.g[y]&&M.g[y][x]==="."&&!occ(x,y)) o.push([x,y]); return o; };
      const a=st[1+sm%L], b=st[1+(sm+Math.max(1,L>>1))%L], la=liberi(a), lb=liberi(b), tipo=sm%3, mezzo=l=>l[l.length>>1];
      if(tipo===1&&la.length>=5){ [0,la.length>>1,la.length-1].forEach(j=>s.cose.push({k:"runa",x:la[j][0],y:la[j][1]})); s.mec="rune"; }
      else if(a!==b&&la.length&&lb.length){ const p=mezzo(la), q=mezzo(lb); if(tipo===0){ s.cose.push({k:"leva",x:p[0],y:p[1]},{k:"sig",x:q[0],y:q[1]}); s.mec="leva"; } else { s.cose.push({k:"port",x:p[0],y:p[1]},{k:"port",x:q[0],y:q[1]}); s.mec="port"; } } }
    s.chiusi=null; s.chiusiK=null; M.chiusi=null;
    if(n>0&&M.stanze&&M.stanze.length>=3){ const st=M.stanze, L=st.length-1, sm=(s.seme>>>0)%100000+n*11, occ=(x,y)=>s.cose.some(o=>o.x===x&&o.y===y)||s.frammenti.some(f=>f.x===x&&f.y===y)||s.mostri.some(q=>q.x===x&&q.y===y)||s.trappole.some(t=>t.x===x&&t.y===y)||s.eroi.some(h=>h.x===x&&h.y===y)||(M.uscita&&M.uscita.x===x&&M.uscita.y===y)||(M.gallina&&M.gallina.x===x&&M.gallina.y===y);
      const liberi=r=>{ const o=[]; for(let y=r.y+1;y<r.y+r.h-1;y++) for(let x=r.x+1;x<r.x+r.w-1;x++) if(M.g[y]&&M.g[y][x]==="."&&!occ(x,y)) o.push([x,y]); return o; };
      // stanza a tema
      { const la=liberi(st[1+(sm+2)%L]); if(la.length>=4){ const p=la[la.length>>1], bio=Object.keys(BIOMI).find(k=>BIOMI[k]===M.bio)||"cripta", tipi=Object.keys(ARREDI); s.cose.push({k:"arredo",a:(sm%3===0?tipi[sm%4]:TEMA_ARREDO[bio])||"altare",x:p[0],y:p[1]}); } }
      // pavimento che cede: tre caselle in fila in una stanza, si possono aggirare
      { const r=st[1+(sm+4)%L], la=liberi(r); if(la.length>=9&&r.w>=5){ const riga=la.filter(c=>c[1]===la[la.length>>1][1]).slice(0,3); if(riga.length===3&&riga[2][0]-riga[0][0]===2) riga.forEach(c=>{ if(!occ(c[0],c[1])) s.cose.push({k:"crepa",x:c[0],y:c[1]}); }); } }
      // zona facoltativa chiusa da una porta (chiave) o da un ponte levatoio (leva)
      { const C=camera38(s,M); if(C.length){ const c=C[sm%C.length], W=M.W, dentro=(x,y)=>camminabile(M,x,y)&&!c.vis[y*W+x], fuori=(x,y)=>c.vis[y*W+x]===1;
          let premio=null, attiva=null, bd=-1; for(let y=1;y<M.H-1;y++) for(let x=1;x<W-1;x++){ if(M.g[y][x]!=="."||occ(x,y)) continue; const d=Math.abs(x-c.x)+Math.abs(y-c.y);
            if(dentro(x,y)){ if(!premio||d>premio[2]) premio=[x,y,d]; } else if(fuori(x,y)&&d>=6){ const k=(d*7+x*13+y*29+sm)%97; if(k>bd){ bd=k; attiva=[x,y]; } } }
          if(premio&&attiva){ const tipo=c.t==="D"?"porta":"ponte"; s.chiusi=[{x:c.x,y:c.y,k:tipo,on:0}]; s.chiusiK=n+":"+s.seme+":"+((s.vie&&s.vie[n])||"a");
            s.cose.push({k:"forz",c:"ogg",x:premio[0],y:premio[1]}); s.cose.push(tipo==="porta"?{k:"chiavetta",x:attiva[0],y:attiva[1]}:{k:"leva",per:"ponte",x:attiva[0],y:attiva[1]}); } } }
      mappaDi(s); }
    this.arreda(s,M,n); mappaDi(s);
    s.visto=Array.from(v).join(""); this.ev(s,{t:"liv",n,tit:LIV(s).titolo,mec:s.mec,chiuso:s.chiusi?s.chiusi[0].k:null,terra:s.terra?[...new Set(s.terra.map(o=>o.k))]:null}); },
  /* olio nelle cantine e nelle cripte, foglie secche all'aperto, qualche braciere: pochi, e sempre dentro le stanze */
  arreda(s,M,n){ s.terra=null; if(n<1||s.arena||!M.stanze||M.stanze.length<3) return; const bio=Object.keys(BIOMI).find(k=>BIOMI[k]===M.bio)||"cripta";
    const tipo=({bosco:"foglie",autunno:"foglie",villaggio:"foglie",palude:"acqua",funghi:"spore",cripta:"olio",miniera:"olio",fortezza:"olio",biblioteca:"olio",grotta:"ragna",deserto:"olio",vulcano:"olio",neve:"ghiaccio",nuvole:"ghiaccio",sommersa:"acqua"})[bio]; if(!tipo) return;
    const fuochi=["cripta","fortezza","biblioteca","villaggio","miniera","vulcano","autunno","bosco","neve","nuvole","grotta","funghi"].includes(bio), T=[], st=M.stanze, L=st.length-1, sm=(s.seme>>>0)%100000+n*13;
    const occ=(x,y)=>T.some(o=>o.x===x&&o.y===y)||s.cose.some(o=>o.x===x&&o.y===y)||s.frammenti.some(f=>f.x===x&&f.y===y)||s.mostri.some(q=>q.x===x&&q.y===y)||s.trappole.some(t=>t.x===x&&t.y===y)||s.eroi.some(h=>h.x===x&&h.y===y)||(s.chiusi||[]).some(b=>b.x===x&&b.y===y)||(M.uscita&&M.uscita.x===x&&M.uscita.y===y)||(M.gallina&&M.gallina.x===x&&M.gallina.y===y);
    const pav=(x,y)=>M.g[y]&&M.g[y][x]===".", aperta=(x,y)=>{ for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) if(!pav(x+dx,y+dy)) return false; return true; };
    const liberi=r=>{ const o=[]; for(let y=r.y+1;y<r.y+r.h-1;y++) for(let x=r.x+1;x<r.x+r.w-1;x++) if(pav(x,y)&&!occ(x,y)) o.push([x,y]); return o; };
    // quante caselle si raggiungono a piedi senza calpestare olio né bracieri: una chiazza non deve mai chiudere niente
    const giro=()=>{ const h0=s.eroi[0], vis=new Uint8Array(M.W*M.H), coda=[[h0.x,h0.y]]; vis[h0.y*M.W+h0.x]=1; let nn=0; while(coda.length){ const [x,y]=coda.shift(); nn++; for(const [dx,dy] of DIR){ const a=x+dx, b=y+dy; if(a<0||b<0||a>=M.W||b>=M.H||vis[b*M.W+a]||!camminabile(M,a,b)||T.some(o=>o.x===a&&o.y===b&&o.k!=="foglie"&&o.k!=="acqua")) continue; vis[b*M.W+a]=1; coda.push([a,b]); } } return nn; }, tutto=giro();
    const chiazze=1+(sm%2), usate=[];
    for(let c=0;c<chiazze;c++){ let r=null; for(let k=0;k<L&&!r;k++){ const q=st[1+(sm+3+c*5+k)%L]; if(!usate.includes(q)&&q.w>=5&&q.h>=4&&liberi(q).length>=8) r=q; } if(!r) break; usate.push(r);
      const la=liberi(r), p=la[(sm*7+c*11)%la.length], quante=({olio:4,foglie:5,ghiaccio:7,acqua:6,ragna:3,spore:4})[tipo]+(sm+c)%(tipo==="olio"||tipo==="ragna"?2:3);
      const vic=la.filter(q=>Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))<=1).sort((a,b)=>(Math.abs(a[0]-p[0])+Math.abs(a[1]-p[1]))-(Math.abs(b[0]-p[0])+Math.abs(b[1]-p[1]))||((a[0]*7+a[1]*13+sm)%5)-((b[0]*7+b[1]*13+sm)%5)).slice(0,quante);
      { const n0=T.length; vic.forEach(q=>T.push({x:q[0],y:q[1],k:tipo})); const messe=()=>T.filter(o=>o.k!=="foglie"&&o.k!=="acqua").length; while(T.length>n0&&giro()+messe()<tutto){ T.pop(); vic.pop(); } if(vic.length<3){ T.length=n0; continue; } }
      if(fuochi&&(c===0||sm%3===0)){ // un braciere a un passo dalla chiazza, in un punto che non chiude nessun passaggio
        const cand=la.filter(q=>!occ(q[0],q[1])&&aperta(q[0],q[1])&&vic.some(w=>Math.abs(w[0]-q[0])+Math.abs(w[1]-q[1])===1)&&!vic.some(w=>w[0]===q[0]&&w[1]===q[1])); if(cand.length){ const b=cand[(sm+c)%cand.length]; T.push({x:b[0],y:b[1],k:"braciere"}); if(giro()+T.filter(o=>o.k!=="foglie"&&o.k!=="acqua").length<tutto) T.pop(); } } }
    if(T.length) s.terra=T; },
  /* Il fuoco si accende sulle caselle date. solo=1: prende soltanto dove c'è qualcosa che brucia. L'olio prende tutto insieme, le foglie un giro alla volta.
     mite=1 (fuoco nato da solo o dai nemici): i mostri non muoiono, restano a 1. */
  fiamme(s,celle,i,solo,mite){ const M=mappaDi(s), nuove=[], col=[], coda=celle.map(c=>[c[0],c[1],solo?1:0]), viste=new Set(); let guard=0;
    const sciolte=[], scoppi=[];
    while(coda.length&&guard++<400){ const [x,y,so]=coda.shift(), kk=chiave(x,y); if(viste.has(kk)) continue; viste.add(kk);
      const t0=terraIn(s,x,y); if(t0&&t0.k==="ghiaccio"){ t0.k="acqua"; sciolte.push([x,y]); continue; } if(t0&&t0.k==="muroG"){ s.terra.splice(s.terra.indexOf(t0),1); sciolte.push([x,y]); continue; } if(t0&&t0.k==="acqua") continue;
      if(t0&&t0.k==="spore"){ const gr=[], cd=[[x,y]]; while(cd.length){ const [a,b]=cd.shift(), o=terraIn(s,a,b,"spore"); if(!o) continue; s.terra.splice(s.terra.indexOf(o),1); gr.push([a,b]); for(const [dx,dy] of DIR) cd.push([a+dx,b+dy]); } scoppi.push(gr); continue; }
      const j=s.terra?s.terra.findIndex(o=>o.x===x&&o.y===y&&BRUCIA[o.k]):-1; if(j<0&&so) continue; if(!camminabile(M,x,y)) continue;
      let dur=2; if(j>=0){ dur=BRUCIA[s.terra[j].k]; s.terra.splice(j,1); }
      s.pozze=s.pozze||[]; const p=s.pozze.find(q=>q.x===x&&q.y===y), fine=(s.giri||0)+dur; if(p){ if(p.g>(s.giri||0)&&j<0) continue; p.g=Math.max(p.g,fine); } else s.pozze.push({x,y,g:fine}); nuove.push([x,y]);
      for(const [dx,dy] of DIR) if(terraIn(s,x+dx,y+dy,"olio")) coda.push([x+dx,y+dy,1]);
      const z=s.mostri.find(q=>q.x===x&&q.y===y); if(z){ if(MOSTRI[z.t].fermo){ z.pv=0; col.push({m:z.id,mt:z.t,x,y,danno:1,morto:1}); } else { z.pv=mite?Math.max(1,z.pv-1):z.pv-1; if(z.pv>0) this.stato(z,"fuo",2); col.push({m:z.id,mt:z.t,x,y,danno:1,morto:z.pv<=0?1:0}); } }
      s.eroi.forEach((h,e)=>{ if(h.pv>0&&!h.saldo&&h.x===x&&h.y===y){ h.pv=Math.max(1,h.pv-1); this.stato(h,"fuo",2); col.push({e,danno:1,pv:h.pv}); } }); }
    if(sciolte.length){ mappaDi(s); this.ev(s,{t:"terra",k:"sciolto",celle:sciolte}); }
    for(const gr of scoppi){ const c2=[]; for(const [a,b] of gr){ const z=s.mostri.find(q=>q.x===a&&q.y===b); if(z){ if(MOSTRI[z.t].fermo) z.pv=0; else z.pv=mite?Math.max(1,z.pv-2):z.pv-2; c2.push({m:z.id,mt:z.t,x:a,y:b,danno:2,morto:z.pv<=0?1:0}); col.push(c2[c2.length-1]); } s.eroi.forEach((h,e)=>{ if(h.pv>0&&h.x===a&&h.y===b){ h.pv=Math.max(1,h.pv-1); c2.push({e,danno:1,pv:h.pv}); } }); } this.ev(s,{t:"scoppio",celle:gr,col:c2}); }
    if(s.terra&&!s.terra.length) s.terra=null; if(nuove.length) this.ev(s,{t:"fiamme",celle:nuove,col:col.filter(c=>!scoppi.length||c.e!==undefined||!scoppi.some(gr=>gr.some(q=>q[0]===c.x&&q[1]===c.y)))});
    if(!nuove.length&&!scoppi.length) return sciolte.length>0;
    for(const c of col) if(c.morto){ const z=s.mostri.find(w=>w.id===c.m); if(z){ const fermo=MOSTRI[z.t].fermo; this.muore(s,z,i); if(fermo) this.esplodi(s,z,i); } }
    return true; },
  /* cosa può innescare l'eroe di turno: olio, foglie e bracieri a un passo (anche in diagonale). Costa l'attacco del turno. */
  inneschi(s){ if(s.fase!=="gioco"||s.turno>3||s.agito||(s.passo!=="tiro"&&s.passo!=="dopo")||!s.terra) return []; const h=s.eroi[s.turno]; if(!h||h.pv<=0) return [];
    return s.terra.filter(o=>(BRUCIA[o.k]||o.k==="braciere"||o.k==="spore")&&Math.max(Math.abs(o.x-h.x),Math.abs(o.y-h.y))===1); },
  innesca(s,x,y){ const o=this.inneschi(s).find(q=>q.x===x&&q.y===y); if(!o) return false; const i=s.turno, h=s.eroi[i]; s.quiete=0;
    this.ev(s,{t:"innesca",e:i,chi:this.chi(s,i),x,y,k:o.k});
    if(o.k==="braciere"){ s.terra.splice(s.terra.indexOf(o),1); if(!s.terra.length) s.terra=null; mappaDi(s); const dx=Math.sign(x-h.x), dy=Math.sign(y-h.y); this.fiamme(s,[[x,y],[x+dx,y+dy]],i,0,0); }
    else this.fiamme(s,[[x,y]],i,1,0);
    this.dopoColpo(s); },
  attivi(s,v){ const W=mappaDi(s).W; return s.mostri.filter(m=>v[m.y*W+m.x]&&!MOSTRI[m.t].fermo); },
  tuttiKo(s){ return s.eroi.every(h=>h.pv<=0); },
  sconfitta(s){ s.persi=(s.persi||0)+1; s.incontro=null; s.fase="sconfitta"; s.dadi=null; this.ev(s,{t:"sconfitta"}); },
  /* ---------- stati alterati: veleno e fuoco tolgono 1 vita a turno, il gelo dimezza i passi, lo stordimento fa saltare il turno ---------- */
  stato(ent,k,n){ ent.st=ent.st||{}; ent.st[k]=Math.max(ent.st[k]||0,n); },
  ticEroe(s,i){ const h=s.eroi[i], st=h.st||{};
    if(st.nom){ const amico=s.eroi.some((c,j)=>j!==i&&c.pv>0&&Math.max(Math.abs(c.x-h.x),Math.abs(c.y-h.y))<=1), solo=!s.eroi.some((c,j)=>j!==i&&c.pv>0); if(amico||solo||st.nom<=1){ st.nom=0; this.ev(s,{t:"nome",e:i,ok:1}); } else { st.nom--; this.ev(s,{t:"nome",e:i,ok:0}); return true; } } let d=0; if(st.vel){ d++; st.vel--; } if(st.fuo){ d++; st.fuo--; } if(h.prov) h.prov--; if(h.gr) h.gr--; if(h.scudo) h.scudo--; if(h.nasc) h.nasc--; if(h.guardia) h.guardia--; if(h.saldo) h.saldo--;
    const salta=st.sto>0; if(st.sto) st.sto--; h.lento=st.gel>0?1:0; if(st.gel) st.gel--;
    if(d) h.pv=Math.max(1,h.pv-d); if(d||salta) this.ev(s,{t:"tic",e:i,d,pv:h.pv,salta:salta?1:0});
    if(h.sp==="chierico"&&!salta){ const fer=s.eroi.map((c,j)=>[c,j]).filter(([c])=>c.pv>0&&c.pv<vitaMax(c)&&Math.max(Math.abs(c.x-h.x),Math.abs(c.y-h.y))<=3).sort((a,b)=>a[0].pv/vitaMax(a[0])-b[0].pv/vitaMax(b[0]))[0]; if(fer){ fer[0].pv++; this.ev(s,{t:"prega",e:i,b:fer[1],pv:fer[0].pv}); } }
    return salta; },
  prossimo(s){ const v=vistoDa(s); let i=s.turno; s.agito=false; s.dadi=null;
    for(let k=0;k<12;k++){ i=(i+1)%5; if(i===4){ if(s.arena){ s.turno=4; s.passo="mostri"; return; } s.giri=(s.giri||0)+1; this.giro(s); s.quiete=(s.quiete||0)+1; this.caso(s); if(this.attivi(s,v).length){ s.turno=4; s.passo="mostri"; return; } continue; }
      if(s.eroi[i].pv>0){ if(this.ticEroe(s,i)) continue; s.turno=i; s.passo="tiro"; return; } }
    const j=s.eroi.findIndex(h=>h.pv>0); if(j>=0){ s.turno=j; s.passo="tiro"; } },
  passi(s){ const h=s.eroi[s.turno], p=(s.dadi[0]+s.dadi[1]+effetti(h).mov)*(s.marcia?2:1); return Math.max(1,(h.lento||terraIn(s,h.x,h.y,"acqua"))?p>>1:p); },
  passa(s){ if(s.fase!=="gioco"||s.passo!=="tiro"||s.turno>3) return false; this.ev(s,{t:"passa",e:s.turno}); this.prossimo(s); },
  tira(s){ if(s.fase!=="gioco"||s.passo!=="tiro"||s.turno>3) return false; s.dadi=[1+rnd(6),1+rnd(6)]; s.passo="muovi"; s.marcia=(s.livello>0&&!this.attivi(s,vistoDa(s)).length)?1:0; this.ev(s,{t:"tiro",e:s.turno,d:s.dadi,mar:s.marcia}); },
  lancio(n,p){ const a=[]; for(let k=0;k<n;k++) a.push(Math.random()<p?1:0); return a; },
  muore(s,q,i){ s.mostri=s.mostri.filter(z=>z!==q); let oro=0, bot=null; const tm=MOSTRI[q.t]; if(i>=0&&!tm.fermo){ const h=s.eroi[i]; h.uccisi=(h.uccisi||0)+1; if(h.sp==="paladino"&&h.pv>0) h.pv=Math.min(vitaMax(h),h.pv+1); }
    if(!tm.fermo){ oro=tm.capo?25:1+rnd(2); s.zaino.oro+=oro; s.best=s.best||{}; s.best[q.t]=(s.best[q.t]||0)+1; if(tm.capo) s.zaino.mat=(s.zaino.mat||0)+3; else if(rnd(3)===0) s.zaino.mat=(s.zaino.mat||0)+1; }
    if(q.id===99){ s.zaino.piume=(s.zaino.piume||0)+1; const b=LIV(s).bottino; if(b&&OGG[b]&&!posseduti(s).includes(b)){ s.zaino.ogg.push(b); bot=b; } }
    return {oro,bot}; },
  vinto(s){ const ob=s.obiettivo; return (ob==="boss"&&!s.mostri.some(z=>z.id===99))||(ob==="caccia"&&!s.mostri.some(z=>z.t===LIV(s).preda)); },
  esplodi(s,q,i){ const col=[], vic=(a)=>Math.max(Math.abs(a.x-q.x),Math.abs(a.y-q.y))<=1;
    for(const z of s.mostri.slice()){ if(z===q||!vic(z)) continue; z.pv-=3; col.push({m:z.id,mt:z.t,x:z.x,y:z.y,danno:3,morto:z.pv<=0?1:0}); }
    s.eroi.forEach((h,j)=>{ if(h.pv>0&&vic(h)){ h.pv=Math.max(0,h.pv-2); if(h.pv<=0) s.caduti=(s.caduti||0)+1; col.push({e:j,danno:2,pv:h.pv}); } });
    this.ev(s,{t:"boom",x:q.x,y:q.y,col});
    for(const c of col) if(c.morto){ const z=s.mostri.find(w=>w.id===c.m); if(z){ this.muore(s,z,i); if(MOSTRI[z.t].fermo) this.esplodi(s,z,i); } }
    if(s.terra){ const cc=[]; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) cc.push([q.x+dx,q.y+dy]); this.fiamme(s,cc,i,1,i<0?1:0); } },
  dopoColpo(s){ const h=s.eroi[s.turno]; s.agito=true; if(this.tuttiKo(s)){ this.sconfitta(s); return; } if(this.vinto(s)){ this.premia(s); return; } if(h.pv<=0||s.passo==="dopo") this.prossimo(s); },
  attacca(s,id,spec){ if(s.fase!=="gioco"||s.turno>3||s.agito||(s.passo!=="tiro"&&s.passo!=="dopo")) return false;
    const M=mappaDi(s), v=vistoDa(s), i=s.turno, h=s.eroi[i], c=CLASSI[i].id, m=bersagli(M,v,s,i).find(q=>q.id===id), A=spec?abil(i,h):null; if(!m||(spec&&((h.ab||0)>=(h.abMax||1)||!A||A.self||A.nuova))) return false;
    const ef=effetti(h), base=Math.max(1,c==="stregone"?ef.mag:ef.att), k=A&&A.k, attorno=(o)=>s.mostri.filter(q=>Math.max(Math.abs(q.x-o.x),Math.abs(q.y-o.y))<=1&&(q===m||!MOSTRI[q.t].fermo)); let colpi;
    if(!spec) colpi=[[m,base]]; else if(k==="possente") colpi=[[m,base+3]]; else if(k==="turbine") colpi=attorno(h).map(q=>[q,base+1]); else if(k==="spazzata") colpi=attorno(h).map(q=>[q,base]);
    else if(k==="stordente") colpi=[[m,base+1]]; else if(k==="doppio") colpi=[[m,base],[m,base]]; else if(k==="veleno") colpi=[[m,base]]; else if(k==="gelo") colpi=attorno(m).map(q=>[q,Math.max(1,base-1)]); else if(k==="esecuzione") colpi=[[m,base+(m.pv<=(m.pm||m.pv)/2?5:1)]];
    else if(k==="terremoto") colpi=s.mostri.filter(q=>Math.max(Math.abs(q.x-h.x),Math.abs(q.y-h.y))<=2&&(q===m||!MOSTRI[q.t].fermo)).map(q=>[q,base]);
    else if(k==="mirato") colpi=[[m,base+2]];
    else if(k==="risucchio") colpi=[[m,base+1]];
    else if(k==="catena"){ const l=[m]; let u=m; for(let z=0;z<3;z++){ const d=(a)=>Math.max(Math.abs(a.x-u.x),Math.abs(a.y-u.y)), w=s.mostri.filter(q=>!l.includes(q)&&!MOSTRI[q.t].fermo&&d(q)<=3&&v[q.y*M.W+q.x]).sort((a,b)=>d(a)-d(b))[0]; if(!w) break; l.push(w); u=w; } colpi=l.map((q,z)=>[q,Math.max(1,base-(z?1:0))]); }
    else if(k==="meteora") colpi=s.mostri.filter(q=>Math.max(Math.abs(q.x-m.x),Math.abs(q.y-m.y))<=2&&(q===m||!MOSTRI[q.t].fermo)).map(q=>[q,q===m?base+1:base]);
    else colpi=attorno(m).map(q=>[q,base]);
    const cat=spec?colpi.map(([q])=>[q.x,q.y]):null; if(h.gr>0) colpi=colpi.map(([q,f])=>[q,f+1]);
    s.quiete=0; if(!colpi.length) colpi=[[m,base]]; if(spec) h.ab=(h.ab||0)+1; const arma=OGG[h.eq&&h.eq.arma]||{}, somma=a=>a.reduce((x,y)=>x+y,0);
    colpi.forEach(([q,forza],n)=>{ if(q.pv<=0||!s.mostri.includes(q)) return; const tm=MOSTRI[q.t], sq=q.st||{}, vicino=Math.max(Math.abs(q.x-h.x),Math.abs(q.y-h.y))<=1, ox2=q.x+Math.sign(q.x-h.x), oy2=q.y+Math.sign(q.y-h.y), altri=vicino&&s.eroi.some((z,j)=>j!==i&&z.pv>0&&z.x===ox2&&z.y===oy2), fi=!tm.fermo&&altri?(h.sp==="ombra"?2:1):0, rip=!vicino&&!tm.fermo&&riparo(M,q)?1:0;
      const da=this.lancio(forza+fi,.5), di=sq.sto>0||k==="mirato"?[]:this.lancio(tm.dif+rip,1/6); let danno=Math.max(0,somma(da)-somma(di)), combo=sq.sto>0&&!tm.fermo&&danno>0?"indifeso":null;
      if(danno>0&&sq.gel>0&&(c==="guerriero"||c==="nano")){ danno*=2; combo="frantumi"; sq.gel=0; }
      else if(danno>0&&sq.vel>0&&(arma.st==="fuo"||k==="globo"||h.sp==="piromante")){ danno+=2; combo="tossica"; sq.vel=0; for(const z of s.mostri) if(z!==q&&!MOSTRI[z.t].fermo&&Math.max(Math.abs(z.x-q.x),Math.abs(z.y-q.y))<=1) z.pv=Math.max(1,z.pv-1); }
      q.pv-=danno; let stq=null;
      if(q.pv>0&&!tm.fermo){ if(k==="stordente"&&danno>0) stq="sto"; else if(k==="veleno") stq="vel"; else if(k==="gelo"||k==="terremoto") stq="gel"; else if(k==="meteora"&&danno>0) stq="fuo"; else if(danno>0&&arma.st&&Math.random()<.6) stq=arma.st; else if(danno>0&&c==="stregone"&&h.sp==="piromante") stq="fuo"; if(stq) this.stato(q,stq,stq==="sto"?1:stq==="vel"?3:2); }
      const morto=q.pv<=0; let r={oro:0,bot:null}; if(morto) r=this.muore(s,q,i);
      this.ev(s,{t:"att",e:i,chi:this.chi(s,i),m:q.id,mt:q.t,mx:q.x,my:q.y,da,di,danno,morto:morto?1:0,oro:r.oro,bot:r.bot,st:stq,combo,fi,rip,ab:spec&&n===0?1:0,an:spec&&n===0?A.nome:undefined,cat:spec&&n===0?cat:undefined});
      if(k==="risucchio"&&danno>0){ const f=s.eroi.map((c,j)=>[c,j]).filter(([c])=>c.pv>0&&c.pv<vitaMax(c)).sort((a,b)=>a[0].pv/vitaMax(a[0])-b[0].pv/vitaMax(b[0]))[0]; if(f){ const n2=Math.min(danno,vitaMax(f[0])-f[0].pv,5); f[0].pv+=n2; this.ev(s,{t:"sana",b:f[1],pv:f[0].pv,n:n2}); } }
      if(morto&&tm.fermo) this.esplodi(s,q,i);
      if(s.terra&&danno>0&&(arma.st==="fuo"||k==="meteora"||(c==="stregone"&&h.sp==="piromante"))) this.fiamme(s,[[q.x,q.y]],i,1,0);
      if(s.terra&&(k==="gelo"||arma.st==="gel")){ const gl=[]; for(const [dx,dy] of [[0,0]].concat(DIR)){ const o=terraIn(s,q.x+dx,q.y+dy,"acqua"); if(o){ o.k="ghiaccio"; gl.push([o.x,o.y]); } } if(gl.length) this.ev(s,{t:"terra",k:"gela",celle:gl}); } });
    this.dopoColpo(s); },
  /* ---------- le mosse nuove: spinte, scambi, terreno ---------- */
  liberaM(s,M,x,y){ return camminabile(M,x,y)&&!s.mostri.some(q=>q.x===x&&q.y===y)&&!s.eroi.some(h=>h.pv>0&&h.x===x&&h.y===y); },
  porta(s,i,x,y,via,k){ const h=s.eroi[i], M=mappaDi(s), v=vistoDa(s); h.x=x; h.y=y; rivelaDa(M,v,x,y); s.visto=Array.from(v).join(""); this.ev(s,{t:"sposta",e:i,via,k}); },
  /* un nemico (o un barile) spinto: si ferma contro muri, altri e fuoco, e lì si fa male; sul ghiaccio scivola oltre. Capi e giganti non si spostano. */
  spingi(s,q,dx,dy,n,i){ const M=mappaDi(s), tm=MOSTRI[q.t], via=[[q.x,q.y]]; let urto=null, guard=0; if(tm.capo||tm.grande||(!dx&&!dy)){ this.ev(s,{t:"urto",m:q.id,mt:q.t,x:q.x,y:q.y,danno:0,morto:0,perche:"fermo"}); return; }
    while(n>0&&guard++<14){ const x=q.x+dx, y=q.y+dy; if(!camminabile(M,x,y)){ urto={muro:1}; break; } const z=s.mostri.find(w=>w.x===x&&w.y===y); if(z){ urto={m:z}; break; } if(s.eroi.some(h=>h.pv>0&&h.x===x&&h.y===y)){ urto={eroe:1}; break; }
      q.x=x; q.y=y; via.push([x,y]); n--; if(terraIn(s,x,y,"ghiaccio")) n++; if(ardente(s,x,y)){ urto={fuoco:1}; break; } }
    if(via.length>1) this.ev(s,{t:"sposta",m:q.id,mt:q.t,via,k:"spinta"});
    const morti=[], ferisci=(z,d,perche)=>{ const f=MOSTRI[z.t].fermo; if(f) z.pv=0; else z.pv-=d; this.ev(s,{t:"urto",m:z.id,mt:z.t,x:z.x,y:z.y,danno:f?0:d,morto:z.pv<=0?1:0,perche}); if(z.pv<=0) morti.push(z); };
    if(urto){ if(urto.muro) ferisci(q,1,"muro"); else if(urto.m){ ferisci(q,1,"urto"); if(urto.m.pv>0) ferisci(urto.m,1,"urto"); } else if(urto.fuoco){ ferisci(q,1,"fuoco"); if(q.pv>0&&!tm.fermo) this.stato(q,"fuo",2); } }
    for(const z of morti) if(s.mostri.includes(z)){ const f=MOSTRI[z.t].fermo; this.muore(s,z,i); if(f) this.esplodi(s,z,i); } },
  colpoMossa(s,i,q,forza,an){ const h=s.eroi[i], tm=MOSTRI[q.t], sq=q.st||{}, som=a=>a.reduce((x,y)=>x+y,0), da=this.lancio(forza+(h.gr>0?1:0),.5), di=sq.sto>0?[]:this.lancio(tm.dif,1/6), danno=Math.max(0,som(da)-som(di)); q.pv-=danno; const morto=q.pv<=0; let r={oro:0,bot:null}; if(morto) r=this.muore(s,q,i);
    this.ev(s,{t:"att",e:i,chi:this.chi(s,i),m:q.id,mt:q.t,mx:q.x,my:q.y,da,di,danno,morto:morto?1:0,oro:r.oro,bot:r.bot,st:null,combo:null,fi:0,rip:0,ab:1,an,cat:[[q.x,q.y]]}); if(morto&&tm.fermo) this.esplodi(s,q,i); return morto; },
  /* su chi (o dove) si può usare la mossa scelta dall'eroe di turno */
  bersagliMossa(s){ if(s.fase!=="gioco"||s.turno>3||s.agito||(s.passo!=="tiro"&&s.passo!=="dopo")) return null; const i=s.turno, h=s.eroi[i], A=abil(i,h); if(!A||!A.nuova||(h.ab||0)>=(h.abMax||1)||h.pv<=0) return null;
    const M=mappaDi(s), v=vistoDa(s), W=M.W, k=A.k, R={k,tipo:A.tipo,m:[],c:[],e:[]}, ch=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)), vis=o=>v[o.y*W+o.x], veri=s.mostri.filter(q=>!MOSTRI[q.t].fermo&&vis(q)), mobile=q=>!MOSTRI[q.t].capo&&!MOSTRI[q.t].grande;
    if(A.tipo==="self") return R;
    if(k==="carica"){ for(const q of veri){ const dx=q.x-h.x, dy=q.y-h.y; if((dx&&dy)||(!dx&&!dy)) continue; const d=Math.abs(dx+dy); if(d<2||d>5) continue; const sx=Math.sign(dx), sy=Math.sign(dy); let ok=true; for(let t=1;t<d;t++) if(!this.liberaM(s,M,h.x+sx*t,h.y+sy*t)) ok=false; if(ok) R.m.push(q); } }
    else if(k==="calcio") R.m=s.mostri.filter(q=>ch(q,h)===1&&mobile(q)&&vis(q));
    else if(k==="spallata") R.m=veri.filter(q=>ch(q,h)===1&&mobile(q));
    else if(k==="barile"){ if(s.mostri.some(q=>MOSTRI[q.t].fermo&&ch(q,h)===1)) R.m=veri.filter(q=>ch(q,h)>=2&&ch(q,h)<=5); }
    else if(k==="colpovia") R.m=bersagli(M,v,s,i);
    else if(k==="folata") R.m=veri.filter(q=>ch(q,h)<=3);
    else if(k==="fune") s.eroi.forEach((c,j)=>{ if(j!==i&&c.pv>0&&ch(c,h)>=2&&ch(c,h)<=5) R.e.push(j); });
    else if(k==="scambio"){ const vivi=s.eroi.map((c,j)=>c.pv>0?j:-1).filter(j=>j>=0); if(vivi.length>=2) R.e=vivi; }
    else if(k==="fiasca"||k==="muro"){ for(let y=h.y-5;y<=h.y+5;y++) for(let x=h.x-5;x<=h.x+5;x++){ if(x<0||y<0||x>=W||y>=M.H||!v[y*W+x]||!camminabile(M,x,y)||terraIn(s,x,y)||ardente(s,x,y)||s.cose.some(o=>o.x===x&&o.y===y)||(M.uscita&&M.uscita.x===x&&M.uscita.y===y)||s.eroi.some(c=>c.pv>0&&c.x===x&&c.y===y)) continue; if(k==="muro"&&(s.mostri.some(q=>q.x===x&&q.y===y)||ch({x,y},h)<2)) continue; R.c.push([x,y]); } }
    return R; },
  /* usa la mossa: a è il nemico (id), oppure la casella (a,b), oppure il compagno (indice), oppure due eroi (a,b) */
  mossa(s,a,b){ const R=this.bersagliMossa(s); if(!R) return false; const i=s.turno, h=s.eroi[i], A=abil(i,h), k=A.k, M=mappaDi(s), ch=(p,q)=>Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y)); let q=null, cella=null, e1=null, e2=null;
    if(R.tipo==="nemico"){ q=R.m.find(z=>z.id===a); if(!q) return false; } else if(R.tipo==="casella"){ if(!Number.isInteger(a)||!Number.isInteger(b)||!R.c.some(c=>c[0]===a&&c[1]===b)) return false; cella=[a,b]; }
    else if(R.tipo==="compagno"){ if(!R.e.includes(a)) return false; e1=a; } else if(R.tipo==="compagni2"){ if(!R.e.includes(a)||!R.e.includes(b)||a===b) return false; e1=a; e2=b; }
    h.ab=(h.ab||0)+1; s.quiete=0; const dove=q?[q.x,q.y]:cella?cella:e1!=null?[s.eroi[e1].x,s.eroi[e1].y]:[h.x,h.y]; this.ev(s,{t:"mossa",e:i,chi:this.chi(s,i),k,an:A.nome,x:dove[0],y:dove[1]});
    const ef=effetti(h), base=Math.max(1,CLASSI[i].id==="stregone"?ef.mag:ef.att);
    if(k==="scudo") h.guardia=2; else if(k==="piantato") h.saldo=2;
    else if(k==="carica"){ const sx=Math.sign(q.x-h.x), sy=Math.sign(q.y-h.y), via=[[h.x,h.y]]; let x=h.x, y=h.y; while(x+sx!==q.x||y+sy!==q.y){ x+=sx; y+=sy; via.push([x,y]); } this.porta(s,i,x,y,via,"carica"); const morto=this.colpoMossa(s,i,q,base+1,A.nome); if(!morto&&s.mostri.includes(q)) this.spingi(s,q,sx,sy,1,i); }
    else if(k==="calcio") this.spingi(s,q,Math.sign(q.x-h.x),Math.sign(q.y-h.y),2,i);
    else if(k==="spallata"){ const a0=[h.x,h.y], b0=[q.x,q.y]; q.x=a0[0]; q.y=a0[1]; this.ev(s,{t:"sposta",m:q.id,mt:q.t,via:[b0,a0],k:"scambio"}); this.porta(s,i,b0[0],b0[1],[a0,b0],"scambio"); this.stato(q,"sto",1); this.ev(s,{t:"urto",m:q.id,mt:q.t,x:q.x,y:q.y,danno:0,morto:0,perche:"stordito"}); }
    else if(k==="barile"){ const bar=s.mostri.filter(z=>MOSTRI[z.t].fermo&&ch(z,h)===1).sort((p,w)=>ch(p,q)-ch(w,q))[0], da=[bar.x,bar.y], qui={x:q.x,y:q.y,id:-9}; s.mostri=s.mostri.filter(z=>z!==bar); this.ev(s,{t:"sposta",m:bar.id,mt:bar.t,via:[da,[q.x,q.y]],k:"lancio"}); q.pv-=3; const mq=q.pv<=0; this.ev(s,{t:"urto",m:q.id,mt:q.t,x:q.x,y:q.y,danno:3,morto:mq?1:0,perche:"barile"}); if(mq) this.muore(s,q,i); this.esplodi(s,qui,i); }
    else if(k==="colpovia"){ const tx=q.x, ty=q.y; this.colpoMossa(s,i,q,base,A.nome); const via=[[h.x,h.y]]; let x=h.x, y=h.y; for(let t=0;t<2;t++){ let best=null, bd=Math.abs(x-tx)+Math.abs(y-ty); for(const [dx,dy] of DIR){ const nx=x+dx, ny=y+dy; if(!this.liberaM(s,M,nx,ny)||ardente(s,nx,ny)||terraIn(s,nx,ny)) continue; const d=Math.abs(nx-tx)+Math.abs(ny-ty); if(d>bd){ bd=d; best=[nx,ny]; } } if(!best) break; x=best[0]; y=best[1]; via.push(best); } if(via.length>1&&h.pv>0) this.porta(s,i,x,y,via,"via"); }
    else if(k==="folata"){ const qx=q.x, qy=q.y, dx=Math.sign(qx-h.x), dy=Math.sign(qy-h.y), gruppo=s.mostri.filter(z=>Math.max(Math.abs(z.x-qx),Math.abs(z.y-qy))<=1).sort((p,w)=>((w.x-h.x)*dx+(w.y-h.y)*dy)-((p.x-h.x)*dx+(p.y-h.y)*dy)); for(const z of gruppo) if(s.mostri.includes(z)&&z.pv>0) this.spingi(s,z,dx,dy,1,i);
      const fu=(s.pozze||[]).filter(p=>p.g>(s.giri||0)&&Math.max(Math.abs(p.x-qx),Math.abs(p.y-qy))<=2).map(p=>[p.x+dx,p.y+dy]); if(fu.length) this.fiamme(s,fu,i,0,0); }
    else if(k==="fune"){ const c=s.eroi[e1], via=[[c.x,c.y]]; let x=c.x, y=c.y; for(let t=0;t<2;t++){ if(Math.max(Math.abs(x-h.x),Math.abs(y-h.y))<=1) break; let best=null, bd=Math.max(Math.abs(x-h.x),Math.abs(y-h.y))*10+Math.abs(x-h.x)+Math.abs(y-h.y); for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; const nx=x+dx, ny=y+dy; if(!this.liberaM(s,M,nx,ny)||ardente(s,nx,ny)) continue; const d=Math.max(Math.abs(nx-h.x),Math.abs(ny-h.y))*10+Math.abs(nx-h.x)+Math.abs(ny-h.y); if(d<bd){ bd=d; best=[nx,ny]; } } if(!best) break; x=best[0]; y=best[1]; via.push(best); } if(via.length>1) this.porta(s,e1,x,y,via,"fune"); }
    else if(k==="scambio"){ const A1=s.eroi[e1], B1=s.eroi[e2], pa=[A1.x,A1.y], pb=[B1.x,B1.y]; this.porta(s,e1,pb[0],pb[1],[pa,pb],"scambio"); this.porta(s,e2,pa[0],pa[1],[pb,pa],"scambio"); }
    else if(k==="fiasca"||k==="muro"){ const dx=cella[0]-h.x, dy=cella[1]-h.y, perp=Math.abs(dx)>=Math.abs(dy)?[[0,1],[0,-1]]:[[1,0],[-1,0]], celle=[cella]; for(const [px,py] of perp){ const c=[cella[0]+px,cella[1]+py]; if(R.c.some(z=>z[0]===c[0]&&z[1]===c[1])) celle.push(c); }
      s.terra=s.terra||[]; for(const c of celle) s.terra.push(k==="muro"?{x:c[0],y:c[1],k:"muroG",g:(s.giri||0)+2}:{x:c[0],y:c[1],k:"olio"}); mappaDi(s); this.ev(s,{t:"terra",k:k==="muro"?"muroG":"olio",celle}); }
    this.dopoColpo(s); },
  /* abilità che non sono un attacco: valgono come azione del turno */
  abilita(s){ if(s.fase!=="gioco"||s.turno>3||s.agito||(s.passo!=="tiro"&&s.passo!=="dopo")) return false; const i=s.turno, h=s.eroi[i], A=abil(i,h); if(!A||!A.self||(h.ab||0)>=(h.abMax||1)) return false;
    h.ab=(h.ab||0)+1; const k=A.k; let cur=null, chi2=null; if(k==="provoca") h.prov=2; else if(k==="pietra") h.scudo=2; else if(k==="ombra") h.nasc=1;
    else if(k==="grido"){ chi2=[]; s.eroi.forEach((c,j)=>{ if(c.pv>0){ c.gr=2; chi2.push(j); } }); }
    else if(k==="baluardo"){ chi2=[]; s.eroi.forEach((c,j)=>{ if(c.pv>0&&Math.max(Math.abs(c.x-h.x),Math.abs(c.y-h.y))<=2){ c.scudo=2; chi2.push(j); } }); }
    else if(k==="cura"){ cur=[]; s.eroi.forEach((c,j)=>{ if(c.pv>0&&c.pv<vitaMax(c)){ c.pv=Math.min(vitaMax(c),c.pv+3); cur.push([j,c.pv]); } }); }
    this.ev(s,{t:"abil",e:i,chi:this.chi(s,i),k,an:A.nome,cur,chi2}); s.agito=true; if(s.passo==="dopo") this.prossimo(s); },
  scegliAb(s,i,k,nome){ const h=s.eroi[i]; if(!h||s.fase==="sala"||!uguale(s.posti[i].g,nome)||!abSbloccata(s,k,CLASSI[i].id)||!ABILS[CLASSI[i].id][k]) return false; if((h.abSel||0)===k) return false; h.abSel=k; },
  bevi(s){ if(s.fase!=="gioco"||s.turno>3||!s.zaino.pozioni||(s.mal&&s.mal.includes("arido"))) return false; const h=s.eroi[s.turno]; if(h.pv>=vitaMax(h)||h.pv<=0) return false;
    h.pv=Math.min(vitaMax(h),h.pv+3); s.zaino.pozioni--; this.ev(s,{t:"bevi",e:s.turno,chi:this.chi(s,s.turno),pv:h.pv}); },
  // chi può essere rialzato adesso dall'eroe di turno, e con cosa: pozione (da vicino, torna con metà vita) o piuma di fenice (da ovunque, vita piena)
  rianimabili(s){ if(s.fase!=="gioco"||s.turno>3) return []; const h=s.eroi[s.turno], l=[]; if(!h||h.pv<=0) return l;
    s.eroi.forEach((c,j)=>{ if(c.pv>0) return; const vicino=Math.max(Math.abs(c.x-h.x),Math.abs(c.y-h.y))<=1; if(vicino&&s.zaino.pozioni>0) l.push({j,mezzo:"poz"}); if((s.zaino.piume||0)>0) l.push({j,mezzo:"piuma"}); }); return l; },
  rianima(s,j,mezzo){ const ok=this.rianimabili(s).find(o=>o.j===j&&o.mezzo===mezzo); if(!ok) return false; const c=s.eroi[j], M=mappaDi(s);
    const libera=(x,y)=>camminabile(M,x,y)&&!s.eroi.some((q,k)=>k!==j&&q.pv>0&&q.x===x&&q.y===y)&&!s.mostri.some(m=>m.x===x&&m.y===y);
    if(!libera(c.x,c.y)){ let p=null; for(let r=1;r<4&&!p;r++) for(let dy=-r;dy<=r&&!p;dy++) for(let dx=-r;dx<=r&&!p;dx++) if(libera(c.x+dx,c.y+dy)) p=[c.x+dx,c.y+dy]; if(!p) return false; c.x=p[0]; c.y=p[1]; }
    if(mezzo==="poz"){ s.zaino.pozioni--; c.pv=Math.max(1,Math.ceil(vitaMax(c)/2)); } else { s.zaino.piume--; c.pv=vitaMax(c); }
    this.ev(s,{t:"ria",e:s.turno,b:j,mezzo,pv:c.pv,x:c.x,y:c.y,chi:this.chi(s,s.turno)}); },
  /* ---------- incontri, eventi a sorpresa, missioni secondarie, villaggio ---------- */
  spunta(s,h,t,r0,r1){ const M=mappaDi(s), v=vistoDa(s); for(let g=0;g<80;g++){ const x=h.x+rnd(r1*2+1)-r1, y=h.y+rnd(r1*2+1)-r1; if(Math.abs(x-h.x)+Math.abs(y-h.y)<r0||!M.g[y]) continue;
      if(camminabile(M,x,y)&&v[y*M.W+x]&&!s.mostri.some(m=>m.x===x&&m.y===y)&&!s.eroi.some(c=>c.x===x&&c.y===y)&&!s.cose.some(o=>o.x===x&&o.y===y)){ if(t<0) return [x,y]; const pv=MOSTRI[t].pv+PVMOSTRO(s.livello), q={id:500+((s.seq*7+g)%4000),t,x,y,pv,pm:pv}; s.mostri.push(q); return clona(q); } } return null; },
  incontro(s,k,nome){ const I=s.incontro; if(!I||s.fase!=="gioco"||(nome!==null&&!uguale(s.posti[I.e].g,nome))) return false; const D=INCONTRI[I.i], e=I.e, h=s.eroi[e], L=LIV(s); let esito="", nuovi=[];
    const tutti=f=>s.eroi.forEach(c=>{ if(c.pv>0) f(c); }), piu=(c,n)=>{ c.pv=Math.min(vitaMax(c),c.pv+n); };
    if(D.enigma){ const E=ENIGMI[(I.q||0)%ENIGMI.length]; if(k===E[2]){ s.zaino.oro+=15; s.zaino.mat=(s.zaino.mat||0)+2; esito="«Esatto!» Il viandante applaude, vi lascia 15 monete e 2 materiali, e sparisce."; } else esito="«Sbagliato!» Il viandante ride fino alle lacrime. La risposta era: "+E[1][E[2]].toLowerCase()+"."; }
    else { const sc=D.s[k]; if(!sc||(sc.oro&&s.zaino.oro<sc.oro)||(sc.a==="gattoPoz"&&!s.zaino.pozioni)) return false; if(sc.oro) s.zaino.oro-=sc.oro; const a=sc.a;
      if(a==="poz"){ s.zaino.pozioni++; esito="Una pozione in più nello zaino. «Tornate quando volete. Se tornate.»"; }
      else if(a==="piuma"){ s.zaino.piume=(s.zaino.piume||0)+1; esito="Una piuma di fenice, ancora tiepida."; }
      else if(a==="libera"){ s.zaino.piume=(s.zaino.piume||0)+1; s.trappole.forEach(t=>t.v=1); esito="«Grazie!» Vi lascia la sua piuma portafortuna e vi segna sulla mappa tutte le trappole."; }
      else if(a==="tasche"){ if(rnd(2)){ s.zaino.oro+=12; esito="Aveva 12 monete nelle calze. Ora le avete voi. Vergognatevi un po'."; } else { h.pv=Math.max(1,h.pv-1); esito="Vi morde un dito. Ve lo siete meritato. (-1 vita)"; } }
      else if(a==="cura"){ tutti(c=>piu(c,2)); esito="La statua smette di piangere. Vi sentite meglio: +2 vite a tutti."; }
      else if(a==="gemme"){ s.zaino.oro+=20; for(let j=0;j<2;j++){ const q=this.spunta(s,h,L.mostri[0],1,3); if(q) nuovi.push(q); } esito="20 monete di gemme! E la statua urla. Qualcuno l'ha sentita."; }
      else if(a==="gatto"){ if(rnd(2)){ s.zaino.pozioni++; esito="Il gatto fa le fusa e vi porta una pozione, chissà da dove."; } else { h.pv=Math.max(1,h.pv-1); esito="Graffio. I gatti sono così. (-1 vita)"; } }
      else if(a==="gattoPoz"){ s.zaino.pozioni--; s.zaino.oro+=14; s.zaino.mat=(s.zaino.mat||0)+1; esito="Il gatto beve, sparisce, e torna con un sacchetto: 14 monete e 1 materiale."; }
      else if(a==="affila"){ tutti(c=>{ c.ba=Math.min(2,(c.ba||0)+1); }); esito="Lame come rasoi: +1 dado d'attacco a tutti fino alla fine del capitolo."; }
      else if(a==="trappole"){ s.trappole.forEach(t=>t.v=1); esito="La luce corre per tutte le sale e si posa su ogni trappola: ora le vedete."; }
      else if(a==="consiglio") esito=["«Chi resta nei corridoi fa da tappo.»","«I barili scoppiano. Meglio se accanto a qualcun altro.»","«Lo sciamano prima di tutti. Sempre.»"][rnd(3)];
      else if(a==="ballata"){ tutti(c=>{ c.ab=0; }); esito="Quarantadue strofe dopo, vi sentite stranamente carichi: abilità speciali di nuovo pronte."; }
      else if(a==="smetti"){ tutti(c=>piu(c,1)); esito="Il silenzio è una medicina: +1 vita a tutti."; }
      else esito="Proseguite per la vostra strada."; }
    s.incontro=null; this.ev(s,{t:"png",e,chi:this.chi(s,e),i:I.i,esito,nuovi,pv:s.eroi.map(c=>c.pv)}); },
  caso(s){ if((s.giri||0)<4||rnd(100)>=7) return; const vivi=s.eroi.filter(h=>h.pv>0); if(!vivi.length) return; const h=vivi[rnd(vivi.length)], e=s.eroi.indexOf(h), k=rnd(3), L=LIV(s);
    if(k===0){ const nuovi=[]; for(let j=0;j<2;j++){ const q=this.spunta(s,h,L.mostri[rnd(L.mostri.length)],3,5); if(q) nuovi.push(q); } if(nuovi.length) this.ev(s,{t:"caso",k:"imboscata",e,nuovi}); }
    else if(k===1){ if(h.pv>1){ h.pv--; this.ev(s,{t:"caso",k:"crollo",e,pv:h.pv}); } }
    else { const p=this.spunta(s,h,-1,1,3); if(p){ const o={x:p[0],y:p[1],k:"forz",c:"oro"}; s.cose.push(o); this.ev(s,{t:"caso",k:"dono",e,o}); } } },
  restano(s){ return {f:(s.cose||[]).filter(o=>o.k==="forz").length,fr:(s.frammenti||[]).length}; },
  esci(s){ if(s.fase!=="gioco"||s.uscire==null) return false; const h=s.eroi[s.uscire], u=mappaDi(s).uscita, ob=s.obiettivo; s.uscire=null;
    if(!u||h.x!==u.x||h.y!==u.y||h.pv<=0||(ob==="chiave"&&!s.zaino.chiave)||(ob!=="chiave"&&ob!=="fuga")) return; this.premia(s); },
  premia(s){ if(s.sfida){ s.sfida.p=Math.max(0,1000-(s.giri||0)*10-(s.caduti||0)*40-(s.sfida.r||0)*150+(s.eroi.filter(h=>h.pv>0).length*25)); s.sfida.giri=s.giri||0; s.fase="fine"; s.dadi=null; s.incontro=null; this.ev(s,{t:"sfidafine",p:s.sfida.p}); return; }
    if(s.mal&&s.mal.length){ const k=s.mal.length; s.zaino.oro+=12*k; s.zaino.mat=(s.zaino.mat||0)+2*k; this.ev(s,{t:"maledetto",k}); }
    const q=s.q; if(q&&q.ok===undefined){ const ok=q.k==="illesi"?!(s.caduti>0):q.k==="rapidi"?(s.giri||0)<=q.n:q.k==="forzieri"?!s.cose.some(o=>o.k==="forz"):!(s.scattate>0); q.ok=ok?1:0; if(ok){ s.zaino.oro+=15; s.zaino.mat=(s.zaino.mat||0)+2; s.mfatte=(s.mfatte||0)+1; } this.ev(s,{t:"missione",ok:q.ok,k:q.k}); }
    s.fase="premio"; s.dadi=null; s.incontro=null; },
  allinea(s){ s.eroi.forEach(h=>{ h.fg={}; if(h.eq) for(const k of SLOT){ const l=(s.fg||{})[h.eq[k]]; if(l) h.fg[k]=l; } }); },
  forgia(s,id){ const o=OGG[id]; if(s.fase!=="premio"||!o||o.base||o.slot==="tinta"||!posseduti(s).includes(id)) return false; s.fg=s.fg||{}; const l=s.fg[id]||0; if(l>=3||s.zaino.oro<(l+1)*15||(s.zaino.mat||0)<(l+1)*2) return false;
    s.zaino.oro-=(l+1)*15; s.zaino.mat-=(l+1)*2; s.fg[id]=l+1; this.allinea(s); },
  elisir(s){ if(s.fase!=="premio"||s.elisir||s.zaino.oro<25) return false; s.zaino.oro-=25; s.elisir=1; },
  distilla(s){ if(s.fase!=="premio"||(s.zaino.mat||0)<3) return false; s.zaino.mat-=3; s.zaino.pozioni++; },
  gallina(s){ if(s.fase!=="gioco"||s.gallLiv===s.livello) return false; s.gallLiv=s.livello; s.galline=(s.galline||0)+1; },
  /* ---------- oggetti tattici, bivi, maledizioni, specializzazioni, modalità infinita, sfida ---------- */
  bersagliBomba(s){ const M=mappaDi(s), v=vistoDa(s), h=s.eroi[s.turno]; if(!h) return []; return s.mostri.filter(q=>v[q.y*M.W+q.x]&&Math.max(Math.abs(q.x-h.x),Math.abs(q.y-h.y))<=4&&lineaLibera(M,h.x,h.y,q.x,q.y)); },
  usa(s,k,id){ if(s.fase!=="gioco"||s.turno>3||s.agito||(s.passo!=="tiro"&&s.passo!=="dopo")) return false; const Z=s.zaino.tat=s.zaino.tat||{}; if(!(Z[k]>0)) return false; const i=s.turno, h=s.eroi[i], chi=this.chi(s,i);
    if(k==="bomba"){ const m=this.bersagliBomba(s).find(q=>q.id===id); if(!m) return false; Z.bomba--; const piu=h.sp==="geniere"?1:0, col=[];
      for(const z of s.mostri.slice()){ if(Math.max(Math.abs(z.x-m.x),Math.abs(z.y-m.y))>1) continue; const dn=(z===m?3:2)+piu; z.pv-=dn; col.push({m:z.id,mt:z.t,x:z.x,y:z.y,danno:dn,morto:z.pv<=0?1:0}); }
      this.ev(s,{t:"usa",k,e:i,chi,x:m.x,y:m.y,col}); s.quiete=0;
      for(const c of col) if(c.morto){ const z=s.mostri.find(w=>w.id===c.m); if(z){ this.muore(s,z,i); if(MOSTRI[z.t].fermo) this.esplodi(s,z,i); } }
      this.dopoColpo(s); return; }
    if(k==="fumo"){ Z.fumo--; const chiL=[]; s.eroi.forEach((c,j)=>{ if(c.pv>0&&Math.max(Math.abs(c.x-h.x),Math.abs(c.y-h.y))<=2){ c.nasc=1; chiL.push(j); } }); this.ev(s,{t:"usa",k,e:i,chi,x:h.x,y:h.y,chiL}); }
    else if(k==="richiamo"){ Z.richiamo--; const M=mappaDi(s), pos=[], libera=(x,y)=>camminabile(M,x,y)&&!s.eroi.some(q=>q.pv>0&&q.x===x&&q.y===y)&&!s.mostri.some(q=>q.x===x&&q.y===y);
      s.eroi.forEach((c,j)=>{ if(j===i||c.pv<=0) return; let p=null; for(let r=1;r<4&&!p;r++) for(let dy=-r;dy<=r&&!p;dy++) for(let dx=-r;dx<=r&&!p;dx++) if(libera(h.x+dx,h.y+dy)) p=[h.x+dx,h.y+dy]; if(p){ c.x=p[0]; c.y=p[1]; pos.push([j,p[0],p[1]]); } });
      this.ev(s,{t:"usa",k,e:i,chi,x:h.x,y:h.y,pos}); }
    else return false;
    s.agito=true; if(s.passo==="dopo") this.prossimo(s); },
  compraTat(s,k){ const q=TATTICI[k]; if(s.fase!=="premio"||!q||s.zaino.oro<q[2]) return false; s.zaino.oro-=q[2]; s.zaino.tat=s.zaino.tat||{}; s.zaino.tat[k]=(s.zaino.tat[k]||0)+1; },
  via(s,k,nome){ const n=s.livello+1; if(s.fase!=="premio"||!ALT[n]||!nome||(k!=="a"&&k!=="b")) return false; s.vie=s.vie||{}; if(s.vie[n]===k) return false; s.vie[n]=k; },
  maledici(s,k,nome){ if(s.fase!=="premio"||!MALE[k]||!nome) return false; s.male=s.male||[]; const j=s.male.indexOf(k); if(j>=0) s.male.splice(j,1); else s.male.push(k); },
  specializza(s,i,k,nome){ const h=s.eroi[i]; if(!h||s.fase==="sala"||s.livello<4||!uguale(s.posti[i].g,nome)||!SPEC[CLASSI[i].id].some(q=>q.k===k)||h.sp===k) return false; h.sp=k; if(h.pv>0) h.pv=Math.max(1,Math.min(h.pv,vitaMax(h))); },
  infinito(s){ if(s.fase!=="fine"||s.sfida) return false; s.infinito=1; this.livello(s,s.livello+1); },
  sfida(s,w,nome){ if((s.fase!=="sala"&&s.fase!=="fine")||!nome) return false; const posti=s.posti, n=this.nuovo(s.nome,s.capo); n.posti=posti; n.seq=s.seq; n.log=s.log; Object.keys(s).forEach(k=>delete s[k]); Object.assign(s,n);
    s.seme=(Math.imul(w,2654435761)>>>0)%1000000007; s.sfida={w,r:0}; s.eroi.forEach((h,i)=>{ const ups=POTENZIAMENTI[CLASSI[i].id]; for(let k=0;k<3;k++) for(let v=0;v<2;v++){ const u=ups[k]; for(const z in u.s) h.stat[z]+=u.s[z]; if(u.x==="ab") h.abMax=(h.abMax||1)+1; } });
    s.zaino.pozioni=3; s.zaino.piume=1; s.zaino.tat={bomba:2,fumo:1}; this.ev(s,{t:"sfida",chi:nome,w}); this.livello(s,6+(w*7)%20); },
  compraPiuma(s){ if(s.fase!=="premio"||s.zaino.oro<30) return false; s.zaino.oro-=30; s.zaino.piume=(s.zaino.piume||0)+1; },
  compra(s){ if(s.fase!=="premio"||s.zaino.oro<12) return false; s.zaino.oro-=12; s.zaino.pozioni++; },
  nuovoOgg(s){ const ha=posseduti(s), l=Object.keys(OGG).filter(k=>!OGG[k].base&&!OGG[k].leg&&!ha.includes(k)); return l.length?l[rnd(l.length)]:null; },
  compraOgg(s,id){ const o=OGG[id]; if(s.fase!=="premio"||!o||o.base||!bottega(s).includes(id)||s.zaino.oro<o.pr) return false; s.zaino.oro-=o.pr; s.zaino.ogg.push(id); },
  /* si può cambiare equipaggiamento in qualsiasi momento, anche mentre giocano gli altri */
  equipa(s,i,id,nome,dove){ const h=s.eroi[i], o=OGG[id]; if(!h||!o||s.fase==="sala"||s.fase==="fine"||!uguale(s.posti[i].g,nome)) return false;
    const slot=o.slot==="acc"&&dove==="acc2"?"acc2":o.slot; if(o.cl&&!o.cl.includes(CLASSI[i].id)) return false; if(h.eq[slot]===id) return false;
    if(!o.base){ const j=s.zaino.ogg.indexOf(id); if(j<0) return false; s.zaino.ogg.splice(j,1); }
    const vecchio=h.eq[slot]; if(OGG[vecchio]&&!OGG[vecchio].base) s.zaino.ogg.push(vecchio);
    h.eq[slot]=id; this.allinea(s); if(h.pv>0) h.pv=Math.max(1,Math.min(h.pv,vitaMax(h))); this.ev(s,{t:"eq",e:i,chi:nome,n:o.n}); },
  fine(s){ if(s.fase!=="gioco"||s.turno>3||s.passo!=="dopo") return false; this.prossimo(s); },
  muovi(s,x,y,strada){ if(s.fase!=="gioco"||s.passo!=="muovi"||s.turno>3) return false;
    const M=mappaDi(s), v=vistoDa(s), i=s.turno, h=s.eroi[i], da=raggiungibili(M,v,s,i,this.passi(s)), k=chiave(x,y);
    if((!da[k]&&strada==null)||occupata(s,x,y,i)) return false;
    // strada scelta a mano: caselle una accanto all'altra, tutte percorribili e in vista, nessuna due volte, non più lunga dei passi
    let scelta=null; if(strada!=null){ if(!Array.isArray(strada)||!strada.length||strada.length>this.passi(s)||strada.length>80) return false; const viste=new Set([chiave(h.x,h.y)]); let cx=h.x, cy=h.y;
      for(const c of strada){ if(!Array.isArray(c)||c.length!==2||!Number.isInteger(c[0])||!Number.isInteger(c[1])) return false; const kk=chiave(c[0],c[1]);
        if(Math.abs(c[0]-cx)+Math.abs(c[1]-cy)!==1||viste.has(kk)||!camminabile(M,c[0],c[1])||!v[c[1]*M.W+c[0]]||s.mostri.some(m=>m.x===c[0]&&m.y===c[1])) return false; viste.add(kk); cx=c[0]; cy=c[1]; }
      if(cx!==x||cy!==y) return false; scelta=[[h.x,h.y]].concat(strada.map(c=>[c[0],c[1]])); }
    const intera=scelta||percorso(da,x,y), via=[intera[0]], svegliPrima=this.attivi(s,v).length; let presi=0, nuovi=0, tr=0, dis=0, fermo=0, cede=0, scott=0; const racc=[];
    const passi2=intera.length>1?intera.slice(1):intera.slice(); let sciv=0, spo=0;
    for(let n9=0;n9<passi2.length;n9++){ const [px,py]=passi2[n9]; if(cede) break; if(fermo===1){ fermo=2; break; } if(intera.length>1) via.push([px,py]); nuovi+=rivelaDa(M,v,px,py);
      const j=s.frammenti.findIndex(f=>f.x===px&&f.y===py); if(j>=0){ s.frammenti.splice(j,1); presi++; s.zaino.oro+=1; }
      for(let jc=s.cose.length-1;jc>=0;jc--){ const o=s.cose[jc], n=via.length-1; if(o.x!==px||o.y!==py) continue;
        if(o.k==="poz"){ s.zaino.pozioni++; racc.push({k:"poz",i:n}); s.cose.splice(jc,1); }
        else if(o.k==="forz"&&o.c==="mimo"){ s.cose.splice(jc,1); const q=this.spunta(s,{x:px,y:py},26,1,2); racc.push({k:"mimo",m:q,i:n}); }
        else if(o.k==="forz"){ s.aperti=(s.aperti||0)+1; if(o.c==="chiave"){ s.zaino.chiave=1; racc.push({k:"chiave",i:n}); } else if(o.c==="poz"){ s.zaino.pozioni+=2; racc.push({k:"poz2",i:n}); } else { const id=o.c==="ogg"?this.nuovoOgg(s):null; if(id){ s.zaino.ogg.push(id); racc.push({k:"ogg",id,i:n}); } else { const q=4+rnd(6); s.zaino.oro+=q; racc.push({k:"oro",q,i:n}); } } s.cose.splice(jc,1); }
        else if(o.k==="perg"){ racc.push({k:"perg",n:o.n,i:n}); s.cose.splice(jc,1); s.perg=(s.perg||0)+1; }
        else if(o.k==="png"){ s.incontro={i:o.i,e:i,q:o.q}; racc.push({k:"png",i:n}); s.cose.splice(jc,1); }
        else if(o.k==="ric"){ if(o.e===i){ const B=[["vita",2],["dif",1],["att",1],["mag",1]][i]; h.stat[B[0]]+=B[1]; if(B[0]==="vita") h.pv+=2; s.ric=s.ric||{}; s.ric[s.livello]=1; racc.push({k:"ric",e:i,i:n}); s.cose.splice(jc,1); } else racc.push({k:"ricno",e:o.e,i:n}); }
        else if(o.k==="leva"&&o.per){ if(!o.on){ o.on=1; (s.chiusi||[]).forEach(b=>b.on=1); mappaDi(s); racc.push({k:"apre",q:"ponte",i:n}); } }
        else if(o.k==="chiavetta"){ s.cose.splice(jc,1); (s.chiusi||[]).forEach(b=>b.on=1); mappaDi(s); racc.push({k:"apre",q:"porta",i:n}); }
        else if(o.k==="crepa"){ o.k="maceria"; if(i===1) racc.push({k:"crollo",nano:1,i:n}); else { h.pv=Math.max(1,h.pv-1); cede=1; racc.push({k:"crollo",i:n}); } }
        else if(o.k==="arredo"){ if(!o.u){ o.u=1; if(o.a==="altare") s.eroi.forEach(c=>{ if(c.pv>0) c.pv=Math.min(vitaMax(c),c.pv+2); }); else if(o.a==="armi") h.ba=Math.min(2,(h.ba||0)+1); else if(o.a==="leggio") h.ab=0; else { h.pv=Math.min(vitaMax(h),h.pv+2); s.zaino.pozioni++; } racc.push({k:"arredo",a:o.a,i:n}); } }
        else if(o.k==="leva"){ if(!o.on){ o.on=1; const z=s.cose.find(q=>q.k==="sig"); if(z){ z.k="forz"; z.c="ogg"; racc.push({k:"leva",i:n}); } } }
        else if(o.k==="sig"){ racc.push({k:"signo",i:n}); }
        else if(o.k==="runa"){ if(!o.on){ o.on=1; const tt=s.cose.filter(q=>q.k==="runa"), ac=tt.filter(q=>q.on).length; if(ac===tt.length){ const q=14+rnd(8); s.zaino.oro+=q; s.zaino.pozioni++; s.zaino.mat=(s.zaino.mat||0)+2; s.enigmi=(s.enigmi||0)+1; racc.push({k:"rune",q,i:n}); } else racc.push({k:"runa",a:ac,di:tt.length,i:n}); } }
        else if(o.k==="segr"){ const q=12+rnd(9); s.zaino.oro+=q; s.zaino.mat=(s.zaino.mat||0)+2; racc.push({k:"segr",q,i:n}); s.cose.splice(jc,1); }
        else if(o.k==="font"&&o.u>0&&h.pv<vitaMax(h)){ h.pv=vitaMax(h); o.u--; racc.push({k:"font",i:n}); } }
      s.cose.forEach(o=>{ if(o.k==="segr"&&!o.s&&Math.max(Math.abs(o.x-px),Math.abs(o.y-py))<=1){ o.s=1; racc.push({k:"scop",x:o.x,y:o.y,i:via.length-1}); } });
      if(intera.length>1&&!sciv&&!h.saldo&&terraIn(s,px,py,"ghiaccio")&&!occupata(s,px,py,i)){ // sul ghiaccio si scivola dritti finché finisce o si sbatte
        const pr=via[via.length-2], dx=px-pr[0], dy=py-pr[1], gl=[]; let cx=px, cy=py; for(let q9=0;q9<20;q9++){ const nx=cx+dx, ny=cy+dy; if(!camminabile(M,nx,ny)||s.mostri.some(q=>q.x===nx&&q.y===ny)) break; gl.push([nx,ny]); cx=nx; cy=ny; if(!terraIn(s,nx,ny,"ghiaccio")) break; }
        while(gl.length&&occupata(s,gl[gl.length-1][0],gl[gl.length-1][1],i)) gl.pop(); sciv=1; passi2.length=n9+1; for(const c9 of gl) passi2.push(c9); racc.push({k:"ghiaccio",i:via.length-1,n:gl.length}); if(!gl.length) cede=1; }
      if(sciv&&n9===passi2.length-1) cede=1;
      if(intera.length>1&&!h.saldo&&terraIn(s,px,py,"ragna")&&!occupata(s,px,py,i)){ cede=1; racc.push({k:"ragna",i:via.length-1}); }
      if(intera.length>1&&!spo&&terraIn(s,px,py,"spore")){ spo=1; this.stato(h,"vel",2); racc.push({k:"spore",i:via.length-1}); }
      if(intera.length>1&&!scott&&!h.saldo&&ardente(s,px,py)){ scott=1; h.pv=Math.max(1,h.pv-1); this.stato(h,"fuo",2); racc.push({k:"brucia",i:via.length-1,pv:h.pv}); }
      if(intera.length>1&&!h.saldo&&!sciv&&terraIn(s,px,py,"olio")&&!occupata(s,px,py,i)&&!(px===x&&py===y)){ cede=1; racc.push({k:"olio",i:via.length-1}); }
      if(i===1) s.trappole.forEach(t=>{ if(!t.v&&Math.abs(t.x-px)+Math.abs(t.y-py)<=2&&v[t.y*M.W+t.x]) t.v=1; });
      if(s.marcia&&!fermo&&this.attivi(s,v).length>svegliPrima) fermo=1;
      const jt=s.trappole.findIndex(t=>t.x===px&&t.y===py); if(jt>=0){ s.trappole.splice(jt,1); if(i===1) dis++; else { tr=1; s.scattate=(s.scattate||0)+1; h.pv=Math.max(0,h.pv-2); if(h.pv<=0) s.caduti=(s.caduti||0)+1; break; } } }
    const u=via[via.length-1]; h.x=u[0]; h.y=u[1]; h.framm+=presi; let tele=null; if(h.pv>0&&s.posti[i]&&s.posti[i].g){ const pa=s.cose.find(o=>o.k==="port"&&o.x===h.x&&o.y===h.y), pb=pa&&s.cose.find(o=>o.k==="port"&&o!==pa); if(pb){ const lib=(x,y)=>camminabile(M,x,y)&&!occupata(s,x,y,i)&&!s.mostri.some(q=>q.x===x&&q.y===y)&&!s.cose.some(o=>o.k==="port"&&o!==pb&&o.x===x&&o.y===y), arr=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]].map(d=>[pb.x+d[0],pb.y+d[1]]).find(c=>lib(c[0],c[1]));
          if(arr){ h.x=arr[0]; h.y=arr[1]; nuovi+=rivelaDa(M,v,h.x,h.y); tele=[h.x,h.y]; } else racc.push({k:"portno",i:via.length-1}); } } s.visto=Array.from(v).join("");
    const ob=s.obiettivo||"frammenti", usc=M.uscita, sopra=!!usc&&h.x===usc.x&&h.y===usc.y; if(ob==="chiave"&&sopra&&!s.zaino.chiave) racc.push({k:"chiuso",i:via.length-1});
    if(!scott&&!h.saldo&&s.pozze&&h.pv>0&&s.pozze.some(p=>p.x===h.x&&p.y===h.y&&p.g>(s.giri||0))){ h.pv=Math.max(1,h.pv-1); this.stato(h,"fuo",2); s.scotta=i; }
    let fine=ob==="frammenti"?!s.frammenti.length:ob==="chiave"?!!(sopra&&s.zaino.chiave):ob==="fuga"?sopra:false; if(s.uscire===i) s.uscire=null;
    if(fine&&ob!=="frammenti"&&h.pv>0&&s.posti.some(q=>q&&q.g)){ const r=this.restano(s); if(r.f+r.fr>0||(s.q&&s.q.ok===undefined&&s.q.k==="forzieri"&&r.f>0)){ fine=false; s.uscire=i; s.uscireN=(s.uscireN||0)+1; } }
    const ko=h.pv<=0, sv=Math.max(0,this.attivi(s,v).length-svegliPrima);
    this.ev(s,{t:"muovi",e:i,chi:this.chi(s,i),via,n:presi,z:nuovi>=6?1:0,racc,tr,dis,sv,ko:ko?1:0,pv:h.pv,fine:fine?1:0,tele,alt:fermo===2?1:0}); if(s.scotta!=null){ this.ev(s,{t:"scotta",e:s.scotta,pv:s.eroi[s.scotta].pv}); s.scotta=null; }
    if(fine){ this.premia(s); return; }
    if(ko&&this.tuttiKo(s)){ this.sconfitta(s); return; }
    if(!ko&&!s.agito&&bersagli(M,v,s,i).length){ s.passo="dopo"; s.dadi=null; } else this.prossimo(s); },
  /* ---------- fase dei nemici: ogni tipo ha il suo modo di fare ----------
     mischia: va addosso; tiro: cerca una casella da cui tirare senza eroi accanto; codardo: ferito e in minoranza, scappa;
     branco: tutti sullo stesso eroe, il più debole; sciamano: cura i compagni feriti; i boss a metà vita si infuriano e chiamano rinforzi */
  potere(s,m,M,libera){ const vivi=s.eroi.map((h,j)=>[h,j]).filter(([h])=>h.pv>0); if(!vivi.length) return; const cheb=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)), man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y), n=s.livello, o={t:"potere",m:m.id,mt:m.t,x:m.x,y:m.y,col:[]};
    const tocca=(h,j,d,st,dur)=>{ if(d) h.pv=Math.max(1,h.pv-d); if(st) this.stato(h,st,dur); o.col.push({e:j,d:d||0,pv:h.pv,st:st||""}); };
    const accanto=(x,y)=>{ for(let r=1;r<4;r++) for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++) if(libera(x+dx,y+dy,null)) return [x+dx,y+dy]; return null; };
    const nasce=(t,pv,extra)=>{ const p=accanto(m.x,m.y); if(!p) return false; const q=Object.assign({id:1500+(s.seq%4000),t,x:p[0],y:p[1],pv,pm:pv},extra||{}); s.mostri.push(q); (o.nuovi=o.nuovi||[]).push(clona(q)); return true; };
    const vicino=vivi.slice().sort((a,c)=>man(a[0],m)-man(c[0],m))[0], lontano=vivi.slice().sort((a,c)=>man(c[0],m)-man(a[0],m))[0];
    if(m.t===5){ for(const [h,j] of vivi) if(cheb(h,m)<=2) tocca(h,j,1,"gel",1); }
    else if(m.t===11){ if(!(s.mostri.filter(q=>q.t===6).length<3&&nasce(6,MOSTRI[6].pv+PVMOSTRO(n)))) for(const [h,j] of vivi) if(cheb(h,m)<=1) tocca(h,j,1); }
    else if(m.t===12){ for(const [h,j] of vivi) if(cheb(h,m)<=3&&lineaLibera(M,m.x,m.y,h.x,h.y)) tocca(h,j,1,"gel",2); }
    else if(m.t===18){ if(man(lontano[0],m)>1){ const p=accanto(lontano[0].x,lontano[0].y); if(p){ m.x=p[0]; m.y=p[1]; o.a=p; } } for(const [h,j] of vivi) if(cheb(h,m)<=1) tocca(h,j,0,"vel",2); }
    else if(m.t===19){ s.pozze=(s.pozze||[]).filter(p=>p.g>s.giri); const c=vicino[0], nuove=[]; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const x=c.x+dx, y=c.y+dy; if((dx||dy)&&nuove.length<5&&camminabile(M,x,y)&&!s.pozze.some(p=>p.x===x&&p.y===y)&&!(m.x===x&&m.y===y)&&!s.eroi.some(e=>e.pv>0&&e.x===x&&e.y===y)&&((x+y+s.giri)%2===0||Math.abs(dx)+Math.abs(dy)===1)) nuove.push({x,y,g:s.giri+3}); } s.pozze.push(...nuove); o.pozze=nuove; }
    else if(m.t===20){ const base=m.pvR||m.pm, cura=Math.max(0,Math.ceil((base-m.pv)/2)); m.pv=Math.min(m.pm,m.pv+cura); m.pvR=m.pv; o.cura=cura; o.pv=m.pv; tocca(vicino[0],vicino[1],0,"gel",1); }
    else if(m.t===21){ if(vivi.length>=2){ const a=vivi[rnd(vivi.length)], altri=vivi.filter(q=>q!==a), b=altri[rnd(altri.length)], x=a[0].x, y=a[0].y; a[0].x=b[0].x; a[0].y=b[0].y; b[0].x=x; b[0].y=y; o.scambio=[a[1],b[1]]; } else tocca(vicino[0],vicino[1],1); }
    else if(m.t===22){ if(!(s.mostri.filter(q=>q.rif).length<2&&nasce(15,1,{rif:1}))) tocca(vicino[0],vicino[1],1); }
    else if(m.t===23){ const cand=vivi.filter(([h])=>!(h.st&&h.st.nom)); if(vivi.length>=2&&cand.length){ const [h,j]=cand.slice().sort((a,c)=>c[0].pv-a[0].pv)[0]; this.stato(h,"nom",3); o.col.push({e:j,d:0,pv:h.pv,st:"nom"}); } else for(const [h,j] of vivi) if(cheb(h,m)<=3) tocca(h,j,1); }
    else return;
    this.ev(s,o); },
  giro(s){ if(s.pozze&&s.terra){ const vicine=[]; for(const p of s.pozze){ if(p.g<s.giri) continue; for(const [dx,dy] of DIR){ const o=terraIn(s,p.x+dx,p.y+dy); if(o&&o.k!=="braciere"&&o.k!=="acqua") vicine.push([p.x+dx,p.y+dy]); } } if(vicine.length) this.fiamme(s,vicine,-1,1,1); }
    if(s.terra&&s.terra.some(o=>o.k==="muroG"&&o.g<=s.giri)){ const via=s.terra.filter(o=>o.k==="muroG"&&o.g<=s.giri).map(o=>[o.x,o.y]); s.terra=s.terra.filter(o=>!(o.k==="muroG"&&o.g<=s.giri)); if(!s.terra.length) s.terra=null; mappaDi(s); this.ev(s,{t:"terra",k:"sciolto",celle:via}); }
    if(s.pozze) s.pozze=s.pozze.filter(p=>p.g>s.giri);
    if(s.dec&&s.dec.ald==="si"&&(s.livello===28||s.livello===29)&&storia(s)){ const f=s.eroi.map((c,j)=>[c,j]).filter(([c])=>c.pv>0&&c.pv<vitaMax(c)).sort((a,b)=>a[0].pv/vitaMax(a[0])-b[0].pv/vitaMax(b[0]))[0]; if(f){ f[0].pv++; this.ev(s,{t:"ald",b:f[1],pv:f[0].pv}); } } },
  rinomina(s,i,nome,chi){ if(!s.eroi||!s.eroi[i]||!chi) return false; const p=s.posti[i], mio=p&&p.g&&uguale(p.g,chi), giocatore=s.posti.some(q=>q&&q.g&&uguale(q.g,chi)); if(!(mio||(giocatore&&!(p&&p.g)))) return false;
    const n=String(nome||"").replace(/[\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,12); s.nomi=s.nomi||[null,null,null,null]; if((s.nomi[i]||"")===n) return false; s.nomi[i]=n||null; },
  decidi(s,k,val){ if(s.fase!=="premio"||!storia(s)) return false; const OK={ald:["si","no"],ombra:["rendi","libera","distruggi"]}; if(!OK[k]||!OK[k].includes(val)) return false; if((k==="ald"&&s.livello!==27)||(k==="ombra"&&s.livello!==28)) return false; s.dec=s.dec||{}; if(s.dec[k]) return false; s.dec[k]=val; },
  mostri(s){ if(s.fase!=="gioco"||s.turno!==4) return false; const M=mappaDi(s), v=vistoDa(s), W=M.W, n=s.livello;
    const man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y), cheb=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)), veri=()=>s.mostri.filter(q=>!MOSTRI[q.t].fermo);
    const libera=(x,y,m)=>camminabile(M,x,y)&&v[y*W+x]&&!ardente(s,x,y)&&!s.mostri.some(q=>q!==m&&q.x===x&&q.y===y)&&!s.eroi.some(h=>h.pv>0&&h.x===x&&h.y===y);
    const campo=(m,max)=>{ const da={}, coda=[[m.x,m.y]]; da[chiave(m.x,m.y)]={d:0,prev:null}; while(coda.length){ const [x,y]=coda.shift(), d=da[chiave(x,y)].d; if(d>=max) continue;
        for(const [dx,dy] of DIR){ const nx=x+dx, ny=y+dy, k=chiave(nx,ny); if(da[k]||!libera(nx,ny,m)) continue; da[k]={d:d+1,prev:[x,y]}; coda.push([nx,ny]); } } return da; };
    for(const m of this.attivi(s,v)){ if(this.tuttiKo(s)) break; if(!s.mostri.includes(m)) continue; const tipo=MOSTRI[m.t], st=m.st||{}; m.pm=m.pm||m.pv;
      let d=0; if(st.vel){ d++; st.vel--; } if(st.fuo){ d++; st.fuo--; } if(d) m.pv=Math.max(1,m.pv-d); const salta=st.sto>0; if(st.sto) st.sto--; const lento=st.gel>0; if(st.gel) st.gel--;
      if(d||salta) this.ev(s,{t:"mtic",m:m.id,mt:m.t,x:m.x,y:m.y,d,pv:m.pv,salta:salta?1:0}); if(salta) continue;
      if(tipo.capo&&!m.f2&&m.pv<=m.pm/2){ m.f2=1; const nuovi=[], tr=LIV(s).scorta||0;
        for(let k=0;k<(n===29&&storia(s)&&s.dec&&s.dec.ombra==="libera"?0:2);k++){ let p=null; for(let r=1;r<4&&!p;r++) for(let dy=-r;dy<=r&&!p;dy++) for(let dx=-r;dx<=r&&!p;dx++) if(libera(m.x+dx,m.y+dy,null)) p=[m.x+dx,m.y+dy];
          if(p){ const pv=MOSTRI[tr].pv+PVMOSTRO(n), q={id:400+(s.seq%500)*2+k,t:tr,x:p[0],y:p[1],pv,pm:pv}; s.mostri.push(q); nuovi.push(clona(q)); } }
        this.ev(s,{t:"furia",m:m.id,mt:m.t,x:m.x,y:m.y,nuovi}); }
      if(tipo.capo){ m.tn=(m.tn||0)+1; if(m.tn%3===0){ this.potere(s,m,M,libera); if(!s.mostri.includes(m)||this.tuttiKo(s)) continue; } }
      const vivi=s.eroi.map((h,j)=>[h,j]).filter(([h])=>h.pv>0), visibili=vivi.filter(([h])=>!h.nasc), tutti=visibili.length?visibili:vivi; if(!tutti.length) break;
      const mov0=tipo.mov+(s.mal&&s.mal.includes("veloci")?2:0), mov=Math.max(1,(lento||terraIn(s,m.x,m.y,"acqua"))?mov0>>1:mov0), ia=tipo.ia||(tipo.git?"tiro":"mischia"), prov=tutti.filter(([h])=>h.prov);
      const adiac=(x,y)=>tutti.filter(([h])=>Math.abs(h.x-x)+Math.abs(h.y-y)===1), tiro=(x,y)=>tipo.git?tutti.filter(([h])=>cheb(h,{x,y})<=tipo.git&&lineaLibera(M,x,y,h.x,h.y)):[];
      const lontano=(x,y)=>Math.min(...tutti.map(([h])=>man(h,{x,y})));
      if(ia==="sciamano"){ const fer=veri().filter(q=>q!==m&&q.pv<(q.pm||q.pv)&&cheb(q,m)<=4).sort((a,b)=>a.pv/a.pm-b.pv/b.pm)[0];
        if(fer){ fer.pv=Math.min(fer.pm,fer.pv+3); this.ev(s,{t:"mcura",m:m.id,mt:m.t,x:m.x,y:m.y,b:fer.id,bx:fer.x,by:fer.y,pv:fer.pv});
          if(adiac(m.x,m.y).length){ const da=campo(m,mov); let best=null, bp=lontano(m.x,m.y); for(const k in da){ const [x,y]=k.split(",").map(Number), p=lontano(x,y); if(p>bp){ bp=p; best=[x,y]; } }
            if(best){ const via=percorso(da,best[0],best[1]); m.x=best[0]; m.y=best[1]; this.ev(s,{t:"mmuovi",m:m.id,mt:m.t,via}); } }
          continue; } }
      let meta=null, da=null; const fuga=ia==="codardo"&&m.pv<=m.pm/2&&veri().length<=vivi.length;
      if(fuga){ da=campo(m,mov); let bp=lontano(m.x,m.y)+1; for(const k in da){ const [x,y]=k.split(",").map(Number), p=lontano(x,y); if(p>bp){ bp=p; meta=[x,y]; } } }
      else if(tipo.git&&(adiac(m.x,m.y).length||!tiro(m.x,m.y).length)){ da=campo(m,mov); let bp=-1e9;
        for(const k in da){ const [x,y]=k.split(",").map(Number), t=tiro(x,y).length, a=adiac(x,y).length; if(!t) continue; const p=10-(a?7:0)-da[k].d*.2+Math.min(4,lontano(x,y))*.6; if(p>bp){ bp=p; meta=[x,y]; } } }
      if(!meta&&!fuga&&!adiac(m.x,m.y).length&&!tiro(m.x,m.y).length){
        const cerca=(lista)=>{ const dd={}, coda=[[m.x,m.y]]; dd[chiave(m.x,m.y)]={d:0,prev:null};
          while(coda.length){ const [x,y]=coda.shift(), d0=dd[chiave(x,y)].d; if(d0>=20) continue;
            for(const [dx,dy] of DIR){ const nx=x+dx, ny=y+dy, k=chiave(nx,ny); if(dd[k]||!libera(nx,ny,m)) continue; dd[k]={d:d0+1,prev:[x,y]};
              if(lista.some(([h])=>Math.abs(h.x-nx)+Math.abs(h.y-ny)===1)) return percorso(dd,nx,ny); coda.push([nx,ny]); } } return null; };
        const pref=prov.length?prov:ia==="branco"?[tutti.slice().sort((a,b)=>a[0].pv-b[0].pv)[0]]:tutti; let via=cerca(pref); if(!via&&pref!==tutti) via=cerca(tutti);
        if(via){ via=via.slice(0,mov+1); if(via.length>1){ const u=via[via.length-1]; m.x=u[0]; m.y=u[1]; this.ev(s,{t:"mmuovi",m:m.id,mt:m.t,via}); } }
        else { da=campo(m,mov); let bp=lontano(m.x,m.y), best=null; for(const k in da){ const [x,y]=k.split(",").map(Number), q=lontano(x,y); if(q<bp){ bp=q; best=[x,y]; } } if(best){ const via2=percorso(da,best[0],best[1]); m.x=best[0]; m.y=best[1]; this.ev(s,{t:"mmuovi",m:m.id,mt:m.t,via:via2}); } } }
      else if(meta&&(meta[0]!==m.x||meta[1]!==m.y)){ const via=percorso(da,meta[0],meta[1]); m.x=meta[0]; m.y=meta[1]; this.ev(s,{t:"mmuovi",m:m.id,mt:m.t,via}); }
      let cand=adiac(m.x,m.y); if(!cand.length) cand=tiro(m.x,m.y);
      if(cand.length&&!(fuga&&!adiac(m.x,m.y).length&&!tipo.git)){ const pr=cand.filter(([h])=>h.prov), [h0,e0]=(pr.length?pr:cand).slice().sort((a,b)=>a[0].pv-b[0].pv)[0]; let h=h0, e=e0, par=0; { const B=s.eroi[0]; if(e!==0&&B.guardia>0&&B.pv>0&&cheb(B,h)<=1&&man(h,m)>1){ h=B; e=0; par=1; } }
        const rp=Math.abs(h.x-m.x)+Math.abs(h.y-m.y)>1&&riparo(M,h)?1:0, da2=this.lancio(tipo.att+(s.mal&&s.mal.includes("feroci")?1:0)+(tipo.capo?ATTCAPO(n):ATTMOSTRO(n))+(m.f2?1:0),Math.max(.44,.65-.045*(s.tent||0))), di=this.lancio(effetti(h).dif+rp,1/3); let danno=Math.max(0,da2.reduce((a,b)=>a+b,0)-di.reduce((a,b)=>a+b,0)); if(par) danno=Math.ceil(danno/2);
        h.pv=Math.max(0,h.pv-danno); let sth=null; if(danno>0&&h.pv>0&&tipo.st&&Math.random()<(tipo.st==="sto"?.25:.5)){ sth=tipo.st; this.stato(h,sth,sth==="sto"?1:2); }
        s.quiete=0; if(danno>0) s.colpiti=(s.colpiti||0)+1; if(h.pv<=0) s.caduti=(s.caduti||0)+1;
        this.ev(s,{t:"matt",m:m.id,mt:m.t,e,da:da2,di,danno,ko:h.pv<=0?1:0,pv:h.pv,st:sth,rip:rp,par});
        if(s.terra&&danno>0&&tipo.st==="fuo") this.fiamme(s,[[h.x,h.y]],-1,1,1); } }
    if(this.tuttiKo(s)){ this.sconfitta(s); return; } this.prossimo(s); },
  /* ---------- compagni mossi dal computer ----------
     Guerriero e nano stanno in prima linea e non mollano il nemico finché stanno bene; esploratrice e stregone tengono la distanza.
     Chi è ferito si ritira. Quando non ci sono nemici seguono il giocatore umano più vicino invece di esplorare per conto loro. */
  cpu(s){
    if(s.fase==="premio"){ let fatto=false; s.posti.forEach((p,i)=>{ if(!p.g&&s.scelte[i]===null){ s.scelte[i]=offerte(s,i)[rnd(3)]; fatto=true; } }); return fatto?undefined:false; }
    if(s.fase!=="gioco") return false; if(s.incontro&&!s.posti[s.incontro.e].g){ const D=INCONTRI[s.incontro.i], k=D.enigma?rnd(3):(D.s[0].oro&&s.zaino.oro<D.s[0].oro?D.s.length-1:0); return this.incontro(s,k,null); }
    if(s.turno===4) return this.mostri(s); if(s.posti[s.turno].g) return false;
    const M=mappaDi(s), v=vistoDa(s), i=s.turno, h=s.eroi[i], cl=CLASSI[i].id, W=M.W, ef=effetti(h), vm=ef.vita, tank=cl==="guerriero"||cl==="nano", att=this.attivi(s,v);
    const man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y), cheb=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)), riuscito=r=>r!==null&&r!==false;
    if(s.passo!=="muovi"){ const ra=this.rianimabili(s), q=ra.find(o=>o.mezzo==="poz")||ra.find(o=>o.mezzo==="piuma"&&s.eroi.filter(c=>c.pv<=0).length>=2)||ra.find(o=>o.mezzo==="piuma"&&h.pv<=vm/2); if(q) return this.rianima(s,q.j,q.mezzo); }
    if(h.pv<=vm/2&&s.zaino.pozioni&&s.passo!=="muovi"&&!(s.mal&&s.mal.includes("arido"))) return this.bevi(s);
    if(s.terra&&s.passo!=="muovi"&&!s.agito){ // dà fuoco solo se brucia almeno un nemico sveglio e nessun compagno
      for(const o of this.inneschi(s)){ let celle=[[o.x,o.y]]; if(o.k==="braciere") celle.push([o.x+Math.sign(o.x-h.x),o.y+Math.sign(o.y-h.y)]);
        const tutte=new Set(), coda=celle.slice(); while(coda.length){ const [x,y]=coda.shift(), kk=chiave(x,y); if(tutte.has(kk)) continue; tutte.add(kk); for(const [dx,dy] of DIR) if(terraIn(s,x+dx,y+dy,"olio")) coda.push([x+dx,y+dy]); }
        const su=q=>tutte.has(chiave(q.x,q.y)); if(att.some(su)&&!s.eroi.some(e2=>e2.pv>0&&su(e2))&&!s.mostri.some(q=>MOSTRI[q.t].fermo&&su(q)&&s.eroi.some(e2=>e2.pv>0&&cheb(e2,q)<=1))) return this.innesca(s,o.x,o.y); } }
    const usi=(h.ab||0)<(h.abMax||1), scegli=k=>{ const j=ABILS[cl].findIndex(a=>a.k===k); if(j>=0&&abSbloccata(s,j,cl)){ h.abSel=j; return true; } return false; };
    const colpisci=b=>{ const veri=b.filter(q=>!MOSTRI[q.t].fermo), barili=b.filter(q=>MOSTRI[q.t].fermo);
      if((s.zaino.tat||{}).bomba>0){ const z=this.bersagliBomba(s).find(q=>!MOSTRI[q.t].fermo&&s.mostri.filter(w=>w!==q&&!MOSTRI[w.t].fermo&&cheb(w,q)<=1).length>=2&&!s.eroi.some(e2=>e2.pv>0&&cheb(e2,q)<=1)); if(z){ const rb2=this.usa(s,"bomba",z.id); if(rb2!==false) return rb2; } }
      for(const z of barili){ const nem=s.mostri.filter(q=>!MOSTRI[q.t].fermo&&cheb(q,z)<=1).length, er=s.eroi.filter(c=>c.pv>0&&cheb(c,z)<=1).length; if(er===0&&(nem>=2||(nem>=1&&!veri.length))) return this.attacca(s,z.id,false); }
      if(!veri.length) return null; const forza=Math.max(1,cl==="stregone"?ef.mag:ef.att)/2;
      const voto=q=>{ const tm=MOSTRI[q.t]; return (q.pv<=forza?-20:0)+(tm.ia==="sciamano"?-8:0)+(tm.git?-3:0)+(tm.capo?-2:0)+q.pv; }, q=veri.slice().sort((a,b)=>voto(a)-voto(b))[0], capo=MOSTRI[q.t].capo; let spec=false;
      if(usi){ const attorno=s.mostri.filter(z=>!MOSTRI[z.t].fermo&&cheb(z,h)<=1).length, vicini=s.mostri.filter(z=>!MOSTRI[z.t].fermo&&cheb(z,q)<=1).length;
        if(cl==="guerriero") spec=(attorno>=3&&scegli("spazzata"))||((q.pv>=4||capo)&&scegli("possente"));
        else if(cl==="nano") spec=(attorno>=2&&scegli("turbine"))||((capo||q.pv>=5)&&(scegli("stordente")||scegli("turbine")));
        else if(cl==="esploratrice") spec=(capo&&!(q.st&&q.st.vel)&&scegli("veleno"))||((q.pv>=3||capo)&&scegli("doppio"));
        else spec=(vicini>=3&&scegli("gelo"))||((vicini>=2||capo||q.pv>=4)&&scegli("globo")); }
      return this.attacca(s,q.id,!!spec); };
    const sostegno=()=>{ if(!usi||s.agito) return null;
      if(cl==="stregone"&&s.eroi.filter(c=>c.pv>0&&c.pv<=vitaMax(c)/2).length>=2&&scegli("cura")) return this.abilita(s);
      if(cl==="guerriero"&&att.length>=2&&h.pv>vm/2&&!h.prov&&s.eroi.some((c,j)=>j!==i&&c.pv>0&&c.pv<=vitaMax(c)/2&&att.some(m=>man(m,c)<=3))&&scegli("provoca")) return this.abilita(s);
      if(cl==="nano"&&h.pv<=vm/2&&!h.scudo&&att.filter(m=>man(m,h)<=2).length>=2&&scegli("pietra")) return this.abilita(s);
      if(cl==="esploratrice"&&h.pv<=vm/3&&att.some(m=>man(m,h)<=2)&&scegli("ombra")) return this.abilita(s);
      return null; };
    if(s.passo==="tiro"){ if(!s.agito){ const r=sostegno(); if(riuscito(r)) return r; const b=bersagli(M,v,s,i); if(b.length){ const r2=colpisci(b); if(riuscito(r2)) return r2; } }
      if(!att.length&&!s.agito){ const um=s.eroi.filter((c,j)=>j!==i&&c.pv>0&&s.posti[j].g), cp=um.slice().sort((a,b)=>man(a,h)-man(b,h))[0];
        if(cp&&man(cp,h)<=3){ const vicino=o=>man(cp,o)<=12, daFare=s.frammenti.some(f=>v[f.y*W+f.x]&&vicino(f))||s.cose.some(o=>v[o.y*W+o.x]&&vicino(o)&&utile38(o,i)&&o.k!=="png"&&(o.k!=="segr"||o.s)&&(o.k!=="font"||(o.u>0&&h.pv<vm)))||(i===1&&s.trappole.some(t=>t.v&&vicino(t)))||(((s.obiettivo==="chiave"&&s.zaino.chiave)||s.obiettivo==="fuga")&&M.uscita&&v[M.uscita.y*W+M.uscita.x]);
          const suPorta=s.cose.some(o=>o.k==="port"&&o.x===h.x&&o.y===h.y)||(M.uscita&&M.uscita.x===h.x&&M.uscita.y===h.y&&!((s.obiettivo==="chiave"&&s.zaino.chiave)||s.obiettivo==="fuga"));
          if(!daFare&&!suPorta) return this.passa(s); } }
      return this.tira(s); }
    if(s.passo==="dopo"){ const b=bersagli(M,v,s,i); if(b.length){ const r2=colpisci(b); if(riuscito(r2)) return r2; } return this.fine(s); }
    const lim=this.passi(s), tutto=raggiungibili(M,v,s,i,9999), aperta=(x,y)=>DIR.filter(([dx,dy])=>camminabile(M,x+dx,y+dy)).length;
    const stretta=(x,y)=>{ const g0=M.g[y][x]; return g0===","||g0==="D"||aperta(x,y)<=2; }, esce=(s.obiettivo==="chiave"&&s.zaino.chiave)||s.obiettivo==="fuga", vietata=(x,y)=>ardente(s,x,y)||ferma(s,x,y)||s.cose.some(o=>(o.k==="port"||o.k==="crepa")&&o.x===x&&o.y===y)||(!esce&&M.uscita&&M.uscita.x===x&&M.uscita.y===y), trappola=(x,y)=>vietata(x,y)||(i!==1&&s.trappole.some(t=>t.v&&t.x===x&&t.y===y));
    const sosta=(x,y,q)=>!(q.d>0&&occupata(s,x,y,i))&&!trappola(x,y);
    const vai=(x,y)=>{ let via=percorso(tutto,x,y).slice(0,lim+1); while(via.length>1&&(occupata(s,via[via.length-1][0],via[via.length-1][1],i)||trappola(via[via.length-1][0],via[via.length-1][1]))) via.pop(); const u=via[via.length-1]; return this.muovi(s,u[0],u[1]); };
    const gruppo=(x,y)=>{ let d=99; s.eroi.forEach((c,j)=>{ if(j!==i&&c.pv>0) d=Math.min(d,man(c,{x,y})); }); return d; };
    if(att.length){ const gitt=Math.max(0,GITTATA[cl]+ef.git), ferito=h.pv<=vm*.4&&(s.quiete||0)<3; let mig=null, bm=1e9, migColp=false;
      for(const k in tutto){ const q=tutto[k]; if(q.d>lim) continue; const [x,y]=k.split(",").map(Number); if(!sosta(x,y,q)) continue; let p=q.d*.1, minD=99, colp=0, esposto=0;
        for(const m of att){ const d=man(m,{x,y}), tm=MOSTRI[m.t]; minD=Math.min(minD,d); if(d<=tm.mov+(tm.git||1)) esposto++; if(d===1||(gitt&&cheb(m,{x,y})<=gitt&&lineaLibera(M,x,y,m.x,m.y))) colp++; }
        if(ferito){ p+=esposto*10+(minD<=1?8:0)+(stretta(x,y)?6:0); }
        else if(tank){ p+=(colp?0:(s.agito?5:14))+(colp?0:minD*1.2)+(stretta(x,y)?5:0)+Math.max(0,esposto-2)*1.5; }
        else { p+=esposto*4+(minD<=1?10:minD===2?3:0)+(colp?0:(s.agito?3:12))+(stretta(x,y)?4:0); }
        const dg=gruppo(x,y); if(dg<99) p+=Math.max(0,dg-5)*1.5; if(s.mostri.some(z=>MOSTRI[z.t].fermo&&cheb(z,{x,y})<=1)) p+=3;
        if(p<bm){ bm=p; mig=[x,y]; migColp=colp>0; } }
      if(mig&&(migColp||s.agito||ferito)) return this.muovi(s,mig[0],mig[1]);
      // nessuna casella utile a portata: ci si avvicina lungo la strada vera, non in linea d'aria
      let meta=null, best=1e9; for(const k in tutto){ const q=tutto[k], [x,y]=k.split(",").map(Number); if(!att.some(m=>man(m,{x,y})===1||(gitt&&cheb(m,{x,y})<=gitt&&lineaLibera(M,x,y,m.x,m.y)))) continue; if(q.d<best){ best=q.d; meta=[x,y]; } }
      if(meta) return vai(meta[0],meta[1]); if(mig) return this.muovi(s,mig[0],mig[1]); }
    const umani=s.eroi.filter((c,j)=>j!==i&&c.pv>0&&s.posti[j].g), capo=umani.slice().sort((a,b)=>man(a,h)-man(b,h))[0]||null, conCapo=(x,y)=>!capo||man(capo,{x,y})<=12;
    let meta=null, best=1e9; const prova=(x,y,bonus)=>{ const q=tutto[chiave(x,y)]; if(q&&conCapo(x,y)&&q.d+bonus<best&&!trappola(x,y)){ best=q.d+bonus; meta=[x,y]; } };
    for(const f of s.frammenti) if(v[f.y*W+f.x]) prova(f.x,f.y,0);
    for(const o of s.cose) if(v[o.y*W+o.x]&&utile38(o,i)&&o.k!=="png"&&(o.k!=="segr"||o.s)&&!occupata(s,o.x,o.y,i)&&(o.k!=="font"||(o.u>0&&h.pv<vm))) prova(o.x,o.y,o.k==="font"?-3:1);
    if(((s.obiettivo==="chiave"&&s.zaino.chiave)||s.obiettivo==="fuga")&&M.uscita&&v[M.uscita.y*W+M.uscita.x]) prova(M.uscita.x,M.uscita.y,-30);
    if(i===1) for(const t of s.trappole) if(t.v&&!vietata(t.x,t.y)) prova(t.x,t.y,1);
    if(!meta&&!capo) for(const k in tutto){ const q=tutto[k]; if(q.d===0) continue; const [x,y]=k.split(",").map(Number); if(DIR.some(([dx,dy])=>camminabile(M,x+dx,y+dy)&&!v[(y+dy)*W+x+dx])) prova(x,y,0); }
    if(!meta&&capo){ let bm=1e9; for(const k in tutto){ const q=tutto[k], [x,y]=k.split(",").map(Number); if(q.d>0&&occupata(s,x,y,i)) continue; if(trappola(x,y)) continue; const p=Math.abs(man(capo,{x,y})-2)*2+(stretta(x,y)?3:0)+q.d*.02; if(p<bm){ bm=p; meta=[x,y]; } } }
    if(!meta){ for(const t of s.trappole) if(t.v){ const q=tutto[chiave(t.x,t.y)]; if(q&&q.d<best){ best=q.d; meta=[t.x,t.y]; } } }
    if(!meta&&vietata(h.x,h.y)){ let bd=1e9; for(const k in tutto){ const q=tutto[k], [x,y]=k.split(",").map(Number); if(q.d<1||q.d>lim||occupata(s,x,y,i)||trappola(x,y)) continue; if(q.d<bd){ bd=q.d; meta=[x,y]; } } }
    if(!meta) return this.muovi(s,h.x,h.y); return vai(meta[0],meta[1]); },
  scegli(s,i,idx,nome){ if(s.fase!=="premio"||!uguale(s.posti[i].g,nome)||!offerte(s,i).includes(idx)) return false; s.scelte[i]=idx; },
  avanti(s,chi,forza){ if(s.fase!=="premio"||!s.scelte.every(x=>x!==null)) return false;
    { const k=!storia(s)?null:s.livello===27?"ald":s.livello===28?"ombra":null; if(k&&!(s.dec&&s.dec[k])){ if(s.posti.some(q=>q&&q.g)) return false; s.dec=s.dec||{}; s.dec[k]=k==="ald"?"si":"rendi"; } }
    { const um=[...new Set(s.posti.map(q=>q&&q.g).filter(Boolean))], io=chi&&um.find(n=>uguale(n,chi)); if(um.length>1&&io&&!forza){ s.pronti=s.pronti||{}; if(s.pronti[io]&&!um.every(n=>s.pronti[n])) return false; s.pronti[io]=1; if(!um.every(n=>s.pronti[n])) return; } }
    s.scelte.forEach((idx,i)=>{ const u=POTENZIAMENTI[CLASSI[i].id][idx]; for(const k in u.s) s.eroi[i].stat[k]+=u.s[k]; if(u.x==="ab") s.eroi[i].abMax=(s.eroi[i].abMax||1)+1; s.eroi[i].pot.push(u.n); this.ev(s,{t:"pot",e:i,chi:this.chi(s,i),n:u.n}); });
    if(s.livello+1<LIVELLI.length||s.infinito) this.livello(s,s.livello+1); else { s.fase="fine"; this.ev(s,{t:"fine"}); } },
  admin(s,cfg,nome){ const n=cfg.cap|0; if(!LIVELLI[n]||!nome) return false;
    s.eroi.forEach((h,i)=>{ const c=CLASSI[i], ups=POTENZIAMENTI[c.id], q=cfg.pot[i]||[]; h.stat=clona(c.base); h.pot=[]; h.abMax=1; h.framm=0; h.uccisi=0;
      ups.forEach((u,k)=>{ for(let v=0;v<Math.min(5,q[k]|0);v++){ for(const z in u.s) h.stat[z]+=u.s[z]; if(u.x==="ab") h.abMax++; h.pot.push(u.n); } }); });
    s.zaino.piume=Math.max(1,s.zaino.piume||0); s.zaino.oro=Math.max(0,Math.min(999,cfg.oro|0)); s.zaino.pozioni=Math.max(0,Math.min(20,cfg.poz|0));
    if(cfg.tutti){ const ha=posseduti(s); for(const k of Object.keys(OGG).sort()) if(!OGG[k].base&&!ha.includes(k)) s.zaino.ogg.push(k); }
    delete s.oro0; delete s.poz0; delete s.liv0; s.tent=0; this.ev(s,{t:"admin",chi:nome,n}); this.livello(s,n); },
  riprova(s){ if(s.fase!=="sconfitta") return false; if(s.sfida) s.sfida.r=(s.sfida.r||0)+1; s.male=s.mal; this.livello(s,s.livello); },
  daccapo(s){ if(s.fase!=="fine") return false; const eraSfida=!!s.sfida; const n=this.nuovo(s.nome,s.capo); n.posti=s.posti; n.seq=s.seq; n.log=s.log; Object.keys(s).forEach(k=>delete s[k]); Object.assign(s,n); this.ev(s,{t:"nuova"}); },
};
function fraseRacc(l){ if(!l||!l.length) return ""; const p=[]; let extra="";
  for(const r of l){ if(r.k==="poz") p.push("una pozione"); else if(r.k==="poz2") p.push("un forziere con 2 pozioni"); else if(r.k==="oro") p.push("un forziere con "+r.q+" monete");
    else if(r.k==="chiave") p.push("la chiave della Porta di Radici"); else if(r.k==="ogg") p.push("un forziere con «"+OGG[r.id].n+"»"); else if(r.k==="perg") p.push("una pergamena"); else if(r.k==="font") extra+=" Ha bevuto alla fontana."; else if(r.k==="chiuso") extra+=" Il portale è chiuso: serve la chiave."; }
  return (p.length?" Ha trovato "+p.join(", ")+".":"")+extra; }
function fraseEvento(e){ if(e.t==="rivale") return fraseRivale(e); const c=CLASSI[e.e]?CLASSI[e.e].nome:"", mo=e.mt!==undefined?MOSTRI[e.mt]:null, Art=mo?mo.art.charAt(0).toUpperCase()+mo.art.slice(1)+(mo.art.endsWith("'")?"":" "):"", art=mo?mo.art+(mo.art.endsWith("'")?"":" "):"";
  if(e.t==="muovi"){ const p=e.via.length-1; return c+" ("+e.chi+") "+(p?"si è mosso di "+p+(p===1?" casella":" caselle"):"è rimasto fermo")+(e.n?", raccogliendo "+e.n+(e.n===1?" frammento":" frammenti"):"")+(e.dis?", disinnescando una trappola":"")+(e.z?" e ha scoperto una nuova zona":"")+"."+fraseRacc(e.racc)+(e.tr?" È scattata una trappola!":"")+(e.ko?" "+c+" è a terra!":"")+(e.sv?" Nemici in vista!":"")+(e.fine?" Capitolo completato!":""); }
  if(e.t==="att") return c+" ("+e.chi+") "+(e.ab?"ha usato «"+(e.an||ABIL[CLASSI[e.e].id].nome)+"» contro ":"ha attaccato ")+art+mo.nome+": "+(e.morto?"sconfitto!"+(e.bot?" Ha lasciato cadere «"+OGG[e.bot].n+"»!":""):e.danno?e.danno+(e.danno===1?" danno.":" danni."):"colpo a vuoto.");
  if(e.t==="png") return CLASSI[e.e].nome+" ("+e.chi+") ha incontrato "+INCONTRI[e.i].n+". "+(e.esito||"");
  if(e.t==="caso") return e.k==="imboscata"?"Imboscata! Sono spuntati dei nemici.":e.k==="crollo"?"Un sasso è caduto dal soffitto su "+c+".":"È apparso un forziere dal nulla.";
  if(e.t==="missione") return e.ok?"Missione secondaria riuscita!":"Missione secondaria non riuscita.";
  if(e.t==="usa") return c+" ("+e.chi+") ha usato: "+TATTICI[e.k][0]+".";
  if(e.t==="prega") return c+" ridà 1 vita a "+CLASSI[e.b].nome+".";
  if(e.t==="maledetto") return "Capitolo superato con "+e.k+" maledizioni: premio in più.";
  if(e.t==="sfida") return e.chi+" ha lanciato la sfida della settimana.";
  if(e.t==="sfidafine") return "Sfida conclusa: "+e.p+" punti.";
  if(e.t==="passa") return c+" resta vicino al gruppo.";
  if(e.t==="abil") return c+" ("+e.chi+") ha usato «"+e.an+"».";
  if(e.t==="tic") return c+(e.salta?" è stordito e salta il turno.":" soffre per veleno o fiamme: -"+e.d+".");
  if(e.t==="mtic") return Art+mo.nome+(e.salta?" è stordito e non agisce.":" soffre per veleno o fiamme.");
  if(e.t==="furia") return Art+mo.nome+" si infuria e chiama rinforzi!";
  if(e.t==="boom") return "Un barile esplode! Colpiti: "+e.col.length+".";
  if(e.t==="mossa") return (CLASSI[e.e]?CLASSI[e.e].nome.split(" ")[0]:"Un eroe")+" ("+e.chi+") ha usato «"+e.an+"».";
  if(e.t==="urto"&&e.danno) return "Un nemico "+(e.perche==="muro"?"sbatte contro il muro":e.perche==="fuoco"?"finisce nel fuoco":e.perche==="barile"?"prende il barile in pieno":"sbatte contro un altro")+": "+e.danno+(e.danno===1?" danno.":" danni.")+(e.morto?" È abbattuto.":"");
  if(e.t==="scoppio") return "Le spore scoppiano: colpiti "+e.col.length+".";
  if(e.t==="terra") return e.k==="olio"?"Una chiazza d'olio si allarga a terra.":e.k==="muroG"?"Si alza un muro di ghiaccio.":e.k==="gela"?"L'acqua gela.":"Il ghiaccio si scioglie.";
  if(e.t==="innesca") return (e.chi||"Qualcuno")+(e.k==="braciere"?" rovescia un braciere.":e.k==="olio"?" dà fuoco all'olio.":e.k==="ragna"?" dà fuoco alle ragnatele.":e.k==="spore"?" dà fuoco alle spore.":" dà fuoco alle foglie secche.");
  if(e.t==="fiamme") return "Il fuoco prende "+e.celle.length+(e.celle.length===1?" casella":" caselle")+(e.col.length?" e scotta "+e.col.length+".":".");
  if(e.t==="mcura") return Art+mo.nome+" cura un compagno.";
  if(e.t==="matt") return Art+mo.nome+" ha attaccato "+c+": "+(e.danno?e.danno+(e.danno===1?" danno.":" danni."):"parato.")+(e.ko?" "+c+" è a terra!":"");
  if(e.t==="ria") return c+" ("+e.chi+") ha rialzato "+CLASSI[e.b].nome+(e.mezzo==="piuma"?" con una piuma di fenice.":" con una pozione.");
  if(e.t==="bevi") return c+" ("+e.chi+") ha bevuto una pozione.";
  if(e.t==="liv") return "È iniziato il capitolo "+(e.n+1)+": "+(e.tit||LIVELLI[e.n%LIVELLI.length].titolo)+".";
  if(e.t==="pot") return c+" ("+e.chi+") ha scelto «"+e.n+"».";
  if(e.t==="posto") return e.chi+(e.su?" ora gioca ":" ha lasciato ")+c+(e.su?".":" al computer.");
  if(e.t==="sconfitta") return "Tutti gli eroi sono caduti.";
  if(e.t==="fine") return "La prova è conclusa: il primo Sigillo è ricomposto.";
  if(e.t==="nuova") return "È stata ricominciata l'avventura.";
  if(e.t==="admin") return e.chi+" ha usato gli strumenti da sviluppatore: si riparte dal capitolo "+(e.n+1)+".";
  return null; }


const ARREDI={altare:{n:"Altare",txt:"L'altare risplende: +2 vita a tutti."},armi:{n:"Rastrelliera",txt:"Un'arma ben bilanciata: +1 dado d'attacco fino a fine capitolo."},leggio:{n:"Leggio",txt:"Una pagina illuminante: abilità speciale di nuovo pronta."},dispensa:{n:"Dispensa",txt:"Pane, formaggio e una pozione dimenticata: +2 vita e +1 pozione."}};
function camera38(s,M){ const W=M.W, H=M.H, h0=s.eroi[0], tot=[]; for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) if(camminabile(M,x,y)) tot.push(y*W+x);
  const cand=[]; for(let y=2;y<H-2;y++) for(let x=2;x<W-2;x++){ const t=M.g[y][x]; if(t!=="D"&&t!==",") continue; const o=camminabile(M,x-1,y)&&camminabile(M,x+1,y)&&!camminabile(M,x,y-1)&&!camminabile(M,x,y+1), v=camminabile(M,x,y-1)&&camminabile(M,x,y+1)&&!camminabile(M,x-1,y)&&!camminabile(M,x+1,y); if(o||v) cand.push([x,y,t]); }
  const buoni=[]; for(const [tx,ty,tt] of cand){ if(Math.abs(tx-h0.x)+Math.abs(ty-h0.y)<6) continue; const vis=new Uint8Array(W*H); vis[h0.y*W+h0.x]=1; vis[ty*W+tx]=2; const q=[[h0.x,h0.y]]; let n=1;
    while(q.length){ const [x,y]=q.pop(); for(const [dx,dy] of DIR){ const a=x+dx,b=y+dy,i=b*W+a; if(!vis[i]&&camminabile(M,a,b)){ vis[i]=1; n++; q.push([a,b]); } } }
    const fuori=tot.length-1-n; if(fuori<8||fuori>tot.length*.3) continue; const dentro=(x,y)=>camminabile(M,x,y)&&!vis[y*W+x];
    if(s.eroi.some(e=>dentro(e.x,e.y))||(M.uscita&&dentro(M.uscita.x,M.uscita.y))||s.frammenti.some(f=>dentro(f.x,f.y))) continue;
    if(s.cose.some(o=>dentro(o.x,o.y)&&(o.c==="chiave"||["ric","leva","sig","runa","port","arredo","crepa"].includes(o.k)))) continue;
    if(s.mostri.some(m=>dentro(m.x,m.y)&&(MOSTRI[m.t].capo||s.obiettivo==="caccia"||s.obiettivo==="boss"))) continue;
    buoni.push({x:tx,y:ty,t:tt,vis,fuori}); }
  return buoni; }
const TEMA_ARREDO={cripta:"altare",fortezza:"armi",biblioteca:"leggio",villaggio:"dispensa",miniera:"armi",vulcano:"armi",bosco:"dispensa",autunno:"dispensa",sommersa:"altare",nuvole:"altare",neve:"dispensa",deserto:"altare",grotta:"leggio",palude:"leggio",funghi:"dispensa"};
function utile38(o,i){ return o.k==="crepa"||o.k==="maceria"?false:o.k==="arredo"?!o.u:o.k==="port"||o.k==="sig"?false:(o.k==="leva"||o.k==="runa")?!o.on:o.k==="ric"?o.e===i:true; }
export { Motore, VERSIONE, clona, mappaDi, MAPPE, BIOMI, MOSTRI, CLASSI, effetti, vitaMax, camminabile, DIR, Arena };
