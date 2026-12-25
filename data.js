// Contenido propio; el orden de temas sigue el índice de Netzwerk neu B1, capítulo 1.
const CH1 = {
grammar:[
{lvl:'a2',t:'Base: el verbo va en 2.ª posición',h:`<p>En una oración principal el verbo conjugado ocupa <b>siempre el lugar 2</b>. El lugar 1 puede ser el sujeto u otro bloque; si no es el sujeto, el sujeto pasa detrás del verbo (inversión).</p>`,
 ex:[['Ich','fahre','morgen nach Berlin.'],['Morgen','fahre','ich nach Berlin.'],['Dann','buche','ich ein Hotel.'],['Nach dem Frühstück','gehen','wir an den Strand.']],
 n:'<b>und, aber, oder, denn, sondern</b> ocupan la posición 0: no mueven el verbo. → Ich bleibe hier, denn ich <b class="v">habe</b> kein Geld.'},
{lvl:'a2',t:'Base: el paréntesis verbal (Satzklammer)',h:`<p>Si hay dos partes verbales, la conjugada va en 2.ª posición y la otra <b>al final</b>.</p>`,
 ex:[['Ich','habe','ein Zimmer <b class="v">gebucht</b>.'],['Wir','möchten','im Sommer <b class="v">verreisen</b>.'],['Der Zug','kommt','um 8 Uhr <b class="v">an</b>.']]},
{lvl:'a2',t:'Base: orden de los complementos',h:`<p>Orden habitual (no rígido): <b>Te-Ka-Mo-Lo</b>: temporal (cuándo), causal (por qué), modal (cómo), local (dónde).</p><p class="s">Ich fahre <i>im Juli</i> <i>wegen der Sonne</i> <i>mit dem Zug</i> <i>nach Italien</i>.</p><p>Con dos objetos: dos sustantivos → Dativ antes de Akkusativ (<i>Ich zeige dem Gast das Zimmer.</i>). Si el Akkusativ es pronombre, va primero (<i>Ich zeige es dem Gast.</i>).</p>`},
{lvl:'b1',t:'weil / da: la causa',h:`<p>Abren un Nebensatz: el verbo conjugado va <b>al final</b>. <b>da</b> suele usarse para una causa ya conocida y es más escrito; a menudo va delante.</p><p>Para responder a <i>Warum?</i> se usa <b>weil</b>.</p>`,
 ex:[['Ich fliege nicht, weil Flüge teuer','sind','.'],['Da ich wenig Zeit habe,','bleibe','ich in Deutschland.'],['Er ist müde, weil er spät angekommen','ist','.']],
 n:'Si el Nebensatz va primero, ocupa la posición 1 y la principal empieza por el verbo: …, <b class="v">bleibe</b> ich.'},
{lvl:'b1',t:'obwohl: aunque',h:`<p>Expresa algo contrario a lo esperado. También manda el verbo al final. Con <b>trotzdem</b> (sin embargo) la oración es principal y hay inversión.</p>`,
 ex:[['Wir gehen wandern, obwohl es','regnet','.'],['Obwohl es regnet,','gehen','wir wandern.'],['Es regnet. Trotzdem','gehen','wir wandern.']]},
{lvl:'b1',t:'Infinitiv con zu',h:`<p>Va al final, después de ciertos verbos (<i>versuchen, vergessen, anfangen, planen, hoffen, vorhaben</i>), de <i>Lust/Zeit haben</i> y de <i>Es ist schön/wichtig…</i></p><p>Verbos separables: <b>zu</b> va en medio: <i>anzurufen, einzupacken</i>.</p><p><b>Sin zu:</b> con modales (<i>können, müssen, wollen…</i>) y normalmente con <i>gehen, sehen, hören, lassen</i>.</p>`,
 ex:[['Ich','habe','vor, nach Wien <b class="v">zu fahren</b>.'],['Ich','versuche,','den Pass <b class="v">einzupacken</b>.'],['Es','ist','schön, am Meer <b class="v">zu sein</b>.']]},
{lvl:'plus',t:'Para ir más allá: um…zu y zu con Perfekt',h:`<p><b>um … zu</b> = para (mismo sujeto): <i>Ich spare, um nach Peru zu fliegen.</i></p><p>Infinitiv pasado: <i>Ich freue mich, dich getroffen zu haben.</i></p>`}
],
vocab:[['die Reise, -n','viaje'],['der Urlaub, -e','vacaciones'],['der Strandurlaub','vacaciones de playa'],['die Städtereise','viaje a una ciudad'],['der Aktivurlaub','vacaciones activas'],['die Kreuzfahrt','crucero'],['die Unterkunft, ⸚e','alojamiento'],['die Jugendherberge','albergue juvenil'],['die Ferienwohnung','apartamento vacacional'],['die Halbpension','media pensión'],['das Angebot, -e','oferta'],['buchen','reservar'],['stornieren','cancelar'],['verreisen','irse de viaje'],['sich erholen','descansar, recuperarse'],['besichtigen','visitar (monumentos)'],['die Sehenswürdigkeit','lugar de interés'],['das Gepäck','equipaje'],['die Verspätung','retraso'],['das Gleis, -e','andén, vía'],['umsteigen','hacer transbordo'],['die Durchsage','anuncio por altavoz'],['der Anschluss','conexión (tren)'],['gern / lieber / am liebsten','me gusta / prefiero / lo que más']],
// [tema, pregunta, respuesta correcta, distractores, explicación]
choice:[
['weil','Ich bleibe zu Hause, ___ ich krank bin.','weil',['denn','deshalb'],'bin está al final: Nebensatz con weil.'],
['weil','Wir nehmen den Zug, ___ er ist bequem.','denn',['weil','da'],'El verbo está en 2.ª posición: denn (posición 0).'],
['obwohl','Er fährt ans Meer, ___ er nicht schwimmen kann.','obwohl',['weil','trotzdem'],'Contraste con verbo al final.'],
['obwohl','Das Hotel war teuer. ___ war das Zimmer schmutzig.','Trotzdem',['Obwohl','Weil'],'Verbo justo después: trotzdem.'],
['zu','Ich habe keine Lust, den Koffer ___.','zu packen',['packen','gepackt'],'Lust haben + zu.'],
['zu','Du musst früh ___.','aufstehen',['aufzustehen','zu aufstehen'],'Modalverb: sin zu.'],
['zu','Vergiss nicht, das Hotel ___.','anzurufen',['zu anrufen','anrufen'],'Separable: an-zu-rufen.'],
['zu','Wir gehen heute Abend ___.','tanzen',['zu tanzen','getanzt'],'gehen + infinitivo, sin zu.'],
['pos','Im August ___ nach Spanien.','fliegen wir',['wir fliegen','wir nach fliegen'],'Lugar 1 ocupado: verbo y luego sujeto.'],
['pos','Weil es so heiß war, ___ im Hotel.','blieben wir',['wir blieben','wir sind geblieben'],'El Nebensatz es la posición 1.']],
// huecos: [tema, frase, respuestas, pista]
gap:[
['weil','Sie ist glücklich, weil sie Urlaub ___ . (haben)',['hat'],'3.ª persona'],
['weil','Da das Wetter schlecht ___, besuchen wir ein Museum. (sein)',['ist'],'presente'],
['obwohl','Obwohl er wenig Geld ___, reist er viel. (haben)',['hat'],'presente'],
['obwohl','Es ist kalt. Trotzdem ___ wir im Meer. (schwimmen)',['schwimmen'],'principal'],
['zu','Ich versuche, jeden Tag Deutsch ___ . (sprechen)',['zu sprechen'],'dos palabras'],
['zu','Hast du Zeit, mir beim Packen ___? (helfen)',['zu helfen'],'dos palabras'],
['zu','Er hat vergessen, die Fahrkarte ___ . (mitnehmen)',['mitzunehmen'],'separable'],
['zu','Wir planen, in Hamburg ___ . (umsteigen)',['umzusteigen'],'separable'],
['pos','Zuerst ___ ich die Tickets. (buchen, presente)',['buche'],'inversión'],
['pos','Gestern ___ wir in Köln angekommen. (sein)',['sind'],'Perfekt de ankommen']],
// ordenar: [tema, es, [soluciones]]
order:[
['pos','Mañana viajo en tren a Múnich.',['Morgen fahre ich mit dem Zug nach München','Ich fahre morgen mit dem Zug nach München']],
['weil','No voy porque no tengo tiempo.',['Ich komme nicht mit weil ich keine Zeit habe']],
['weil','Como el vuelo es caro, tomamos el bus.',['Da der Flug teuer ist nehmen wir den Bus']],
['obwohl','Aunque está cansado, visita la ciudad.',['Obwohl er müde ist besichtigt er die Stadt','Er besichtigt die Stadt obwohl er müde ist']],
['zu','He empezado a hacer la maleta.',['Ich habe angefangen den Koffer zu packen']],
['zu','Es importante llegar puntual.',['Es ist wichtig pünktlich anzukommen']]],
// traducción: [tema, es, modelo]
trans:[
['pos','Después visitamos el museo.','Danach besuchen wir das Museum.'],
['weil','Me gusta viajar porque conozco gente.','Ich reise gern, weil ich Leute kennenlerne.'],
['obwohl','Aunque llueve, vamos a la playa.','Obwohl es regnet, gehen wir an den Strand.'],
['zu','Olvidé reservar el hotel.','Ich habe vergessen, das Hotel zu buchen.'],
['zu','¿Tienes ganas de ir a Berlín conmigo?','Hast du Lust, mit mir nach Berlin zu fahren?'],
['pos','En verano prefiero quedarme en casa.','Im Sommer bleibe ich lieber zu Hause.']],
listen:['Achtung auf Gleis drei: Der ICE nach Berlin hat zwanzig Minuten Verspätung.','Der Regionalexpress nach Mainz fährt heute von Gleis sieben ab.','Liebe Fahrgäste, wir erreichen in Kürze Frankfurt Hauptbahnhof.','Der Anschlusszug nach Köln wartet leider nicht.','Ich habe ein Doppelzimmer mit Frühstück reserviert.','Obwohl wir Verspätung hatten, haben wir den Anschluss bekommen.'],
sounds:[['n','Bahn, nein, Sonne'],['ng','Wohnung, lang, Englisch'],['nk','danke, Bank, links']],
write:[
['a2','Postal desde tus vacaciones (30–40 palabras): dónde estás, qué tiempo hace, qué haces.'],
['b1','Eine Urlaubsgeschichte (80 palabras): un viaje en el que algo salió mal. Usa weil, obwohl y el pasado.'],
['b1','Blogeintrag (80 palabras): ¿qué tipo de vacaciones prefieres y por qué? Usa 2 frases con zu + Infinitiv.'],
['b1','E-Mail formal a una Jugendherberge: pregunta por habitación, precio, desayuno y cancelación.'],
['plus','¿Viajar en avión o en tren? Da tu opinión con argumentos a favor y en contra (120 palabras).']],
talk:[
['Im Reisebüro','Du arbeitest in einem Reisebüro. Ich will eine Reise buchen.','Guten Tag! Wie kann ich Ihnen helfen?'],
['Am Bahnhof','Du arbeitest am Informationsschalter der Bahn. Mein Zug ist ausgefallen.','Hallo! Was kann ich für Sie tun?'],
['An der Rezeption','Du bist Rezeptionist in einem Hotel. Ich habe ein Problem mit meinem Zimmer.','Guten Abend! Haben Sie eine Reservierung?'],
['Urlaubspläne mit Freunden','Du bist ein Freund von mir. Wir planen zusammen den Urlaub und du widersprichst manchmal.','Hey! Wohin wollen wir diesen Sommer fahren?']]
};
