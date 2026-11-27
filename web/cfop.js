/* Beginner CFOP content. Algorithm references: https://jperm.net/algs/2lookoll and https://jperm.net/algs/2look/pll . German explanations and cross examples are original. */
(function(root){
'use strict';
const Cube=root.Cube;
const newCategories=[
  {
    "id": "cross_basics",
    "phase": "cross",
    "title": "Grundlagen",
    "subtitle": "Kanten finden, ausrichten und einsetzen",
    "cases": [
      {
        "id": "cross_align",
        "title": "Oben ausrichten",
        "algs": [
          [
            "U",
            "F2"
          ]
        ],
        "recognition": "Eine weiße Kante steht oben. Richte sie zuerst über ihrem passenden Seitenzentrum aus und setze sie dann nach unten.",
        "goal": "Weiß zeigt nach unten; die Seitenfarbe passt zur Mitte."
      },
      {
        "id": "cross_middle",
        "title": "Aus der Mitte einsetzen",
        "camera": {"phi": -35},
        "algs": [
          [
            "F'"
          ]
        ],
        "recognition": "Die gesuchte weiße Kante liegt zwischen zwei Seitenflächen. Hier reicht eine passende Vierteldrehung zum Einsetzen.",
        "goal": "Die Kante sitzt passend im weißen Kreuz."
      },
      {
        "id": "cross_flip",
        "title": "Weiß neu ausrichten",
        "algs": [
          [
            "F",
            "R",
            "U",
            "R'",
            "F2"
          ]
        ],
        "recognition": "Weiß zeigt an der gesuchten Kante zunächst in die falsche Richtung. Folge der Kante durch die Vorbereitung und das Einsetzen.",
        "goal": "Die weißen Kreuzkanten sind korrekt ausgerichtet."
      },
      {
        "id": "cross_space",
        "title": "Unten Platz schaffen",
        "algs": [
          [
            "D",
            "R",
            "D'"
          ]
        ],
        "recognition": "Die untere Ebene darf kurz ausweichen. So setzt du eine Kante ein und stellst bereits passende Kreuzteile danach wieder zurück.",
        "goal": "Die vier Kreuzkanten passen zu ihren Seitenmitten."
      }
    ]
  },
  {
    "id": "cross_examples",
    "phase": "cross",
    "title": "Kreuz planen",
    "subtitle": "Mehrere Kanten gemeinsam betrachten",
    "cases": [
      {
        "id": "cross_chain",
        "title": "Züge verbinden",
        "algs": [
          [
            "U",
            "F2",
            "R2"
          ]
        ],
        "recognition": "Plane die Ausrichtung oben und die beiden Einsetzbewegungen als eine zusammenhängende Folge.",
        "goal": "Das weiße Kreuz passt zu allen vier Seitenmitten."
      },
      {
        "id": "cross_plan",
        "title": "Vorausplanen",
        "algs": [
          [
            "U",
            "F2",
            "U'",
            "R2",
            "D",
            "L2",
            "D'"
          ]
        ],
        "recognition": "Beobachte vor dem ersten Zug, wie sich die anderen weißen Kanten mitbewegen. Die D-Bewegung wird am Ende wieder ausgeglichen.",
        "goal": "Alle vier Kreuzkanten sind an ihrem Platz."
      },
      {
        "id": "cross_full",
        "title": "Ein ganzes Kreuz",
        "algs": [
          [
            "F2",
            "U",
            "R2",
            "D'",
            "L2",
            "B2",
            "D"
          ]
        ],
        "recognition": "Das ist ein Beispiel für ein vollständiges Kreuz. Gehe die Folge zuerst langsam durch und plane sie dann ohne Animation im Kopf.",
        "goal": "Weiß liegt unten; alle vier Seitenfarben stimmen mit den Mittelpunkten überein."
      }
    ]
  },
  {
    "id": "oll_edges",
    "phase": "oll",
    "title": "Kanten ausrichten",
    "subtitle": "Schritt 1 · das gelbe Kreuz",
    "cases": [
      {
        "id": "oll_line",
        "title": "Linie",
        "algs": [
          [
            "F",
            "R",
            "U",
            "R'",
            "U'",
            "F'"
          ]
        ],
        "recognition": "Zwei gelbe Kanten bilden eine gerade Linie. Die Ecken sind in diesem Schritt noch unwichtig.",
        "goal": "Die vier gelben Kanten zeigen nach oben."
      },
      {
        "id": "oll_lshape",
        "title": "L-Form",
        "algs": [
          [
            "f",
            "R",
            "U",
            "R'",
            "U'",
            "f'"
          ]
        ],
        "recognition": "Zwei gelbe Kanten bilden ein L. Gleiche seine Lage mit der Draufsicht ab.",
        "goal": "Das gelbe Kreuz ist ausgerichtet."
      },
      {
        "id": "oll_dot",
        "title": "Punkt",
        "algs": [
          [
            "F",
            "R",
            "U",
            "R'",
            "U'",
            "F'",
            "f",
            "R",
            "U",
            "R'",
            "U'",
            "f'"
          ]
        ],
        "recognition": "Keine der vier gelben Kanten zeigt nach oben. Die gelbe Mitte allein ist noch kein Kreuz.",
        "goal": "Aus dem Punkt wird das gelbe Kreuz."
      }
    ]
  },
  {
    "id": "oll_corners",
    "phase": "oll",
    "title": "Ecken ausrichten",
    "subtitle": "Schritt 2 · die gelbe Fläche",
    "cases": [
      {
        "id": "oll_sune",
        "title": "Sune",
        "algs": [
          [
            "R",
            "U",
            "R'",
            "U",
            "R",
            "U2",
            "R'"
          ]
        ],
        "recognition": "Eine gelbe Ecke zeigt nach oben. Beachte auch die gelben Seitensticker; sie unterscheiden Sune von Anti-Sune.",
        "goal": "Die gesamte gelbe Seite zeigt nach oben."
      },
      {
        "id": "oll_antisune",
        "title": "Anti-Sune",
        "algs": [
          [
            "R",
            "U2",
            "R'",
            "U'",
            "R",
            "U'",
            "R'"
          ]
        ],
        "recognition": "Eine gelbe Ecke zeigt nach oben. Die seitlichen gelben Sticker stehen anders als bei Sune.",
        "goal": "Die gelbe Fläche ist ausgerichtet."
      },
      {
        "id": "oll_h",
        "title": "H-Form",
        "algs": [
          [
            "R",
            "U",
            "R'",
            "U",
            "R",
            "U'",
            "R'",
            "U",
            "R",
            "U2",
            "R'"
          ]
        ],
        "recognition": "Keine gelbe Ecke zeigt nach oben. Vergleiche die seitlichen gelben Sticker mit der Draufsicht.",
        "goal": "Die gelbe Fläche ist ausgerichtet."
      },
      {
        "id": "oll_pi",
        "title": "Pi-Form",
        "algs": [
          [
            "R",
            "U2",
            "R2",
            "U'",
            "R2",
            "U'",
            "R2",
            "U2",
            "R"
          ]
        ],
        "recognition": "Keine gelbe Ecke zeigt nach oben. Die Anordnung auf den Seiten unterscheidet diesen Fall von der H-Form.",
        "goal": "Die gelbe Fläche ist ausgerichtet."
      },
      {
        "id": "oll_u",
        "title": "U-Form",
        "algs": [
          [
            "R2",
            "D",
            "R'",
            "U2",
            "R",
            "D'",
            "R'",
            "U2",
            "R'"
          ]
        ],
        "recognition": "Zwei gelbe Ecken zeigen nach oben. Prüfe auch die angrenzenden Seiten, bevor du startest.",
        "goal": "Die gelbe Fläche ist ausgerichtet."
      },
      {
        "id": "oll_t",
        "title": "T-Form",
        "algs": [
          [
            "r",
            "U",
            "R'",
            "U'",
            "r'",
            "F",
            "R",
            "F'"
          ]
        ],
        "recognition": "Zwei gelbe Ecken zeigen nach oben. Ihre Lage und die gelben Seitensticker bestimmen die Haltung.",
        "goal": "Die gelbe Fläche ist ausgerichtet."
      },
      {
        "id": "oll_l",
        "title": "L-Form",
        "algs": [
          [
            "F",
            "R'",
            "F'",
            "r",
            "U",
            "R",
            "U'",
            "r'"
          ]
        ],
        "recognition": "Zwei gelbe Ecken zeigen nach oben. Gleiche Oberseite und Seitensticker mit dem gezeigten Muster ab.",
        "goal": "Die gelbe Fläche ist ausgerichtet."
      }
    ]
  },
  {
    "id": "pll_corners",
    "phase": "pll",
    "title": "Ecken platzieren",
    "subtitle": "Schritt 1 · die richtigen Eckpositionen",
    "cases": [
      {
        "id": "pll_t",
        "title": "T-Perm",
        "algs": [
          [
            "R",
            "U",
            "R'",
            "U'",
            "R'",
            "F",
            "R2",
            "U'",
            "R'",
            "U'",
            "R",
            "U",
            "R'",
            "F'"
          ]
        ],
        "recognition": "Zwei benachbarte Ecken müssen getauscht werden. Gleiche die Eckfarben mit den vier Seitenstreifen ab; graue Kanten werden erst danach gelöst.",
        "goal": "Die Ecken stehen an der richtigen Position."
      },
      {
        "id": "pll_y",
        "title": "Y-Perm",
        "algs": [
          [
            "F",
            "R",
            "U'",
            "R'",
            "U'",
            "R",
            "U",
            "R'",
            "F'",
            "R",
            "U",
            "R'",
            "U'",
            "R'",
            "F",
            "R",
            "F'"
          ]
        ],
        "recognition": "Zwei diagonal gegenüberliegende Ecken müssen getauscht werden. Die grauen Kanten spielen in diesem Schritt keine Rolle.",
        "goal": "Die Ecken stehen an der richtigen Position."
      }
    ]
  },
  {
    "id": "pll_edges",
    "phase": "pll",
    "title": "Kanten platzieren",
    "subtitle": "Schritt 2 · den Würfel fertig lösen",
    "cases": [
      {
        "id": "pll_ua",
        "title": "Ua-Perm",
        "algs": [
          [
            "R",
            "U'",
            "R",
            "U",
            "R",
            "U",
            "R",
            "U'",
            "R'",
            "U'",
            "R2"
          ]
        ],
        "recognition": "Eine Seite ist bereits einfarbig. Die drei übrigen oberen Kanten bilden einen Dreierzyklus. Vergleiche die Richtung anhand der Farben.",
        "goal": "Alle Teile stehen an ihrem Platz."
      },
      {
        "id": "pll_ub",
        "title": "Ub-Perm",
        "algs": [
          [
            "R2",
            "U",
            "R",
            "U",
            "R'",
            "U'",
            "R'",
            "U'",
            "R'",
            "U",
            "R'"
          ]
        ],
        "recognition": "Wie bei Ua ist eine Seite bereits einfarbig; die drei anderen Kanten laufen in die entgegengesetzte Richtung.",
        "goal": "Der Würfel ist gelöst."
      },
      {
        "id": "pll_h",
        "title": "H-Perm",
        "algs": [
          [
            "M2",
            "U",
            "M2",
            "U2",
            "M2",
            "U",
            "M2"
          ]
        ],
        "recognition": "Gegenüberliegende obere Kanten tauschen ihre Plätze. Die Ecken bleiben stehen.",
        "goal": "Der Würfel ist gelöst."
      },
      {
        "id": "pll_z",
        "title": "Z-Perm",
        "algs": [
          [
            "M'",
            "U",
            "M2",
            "U",
            "M2",
            "U",
            "M'",
            "U2",
            "M2"
          ]
        ],
        "recognition": "Zwei benachbarte Kantenpaare tauschen ihre Plätze. Vergleiche alle vier Seitenstreifen.",
        "goal": "Der Würfel ist gelöst."
      }
    ]
  }
];

function inverse(tokens){return tokens.slice().reverse().map(t=>t.includes('2')?t.replace("'",''):t.endsWith("'")?t.slice(0,-1):t+"'");}
function apply(initial,tokens){return tokens.reduce((s,t)=>Cube.turn(s,t),initial);}
function target(kind){return Cube.solved().map(st=>{
 const s=st.slice(),edge=Math.abs(s[0])+Math.abs(s[1])+Math.abs(s[2])===2,center=Math.abs(s[0])+Math.abs(s[1])+Math.abs(s[2])===1;
 if(kind==='cross'){if(!(center||(edge&&s[1]===-1)))s[6]='G';}
 if(kind==='oll_edges'){if(s[1]===1&&!(s[4]===1&&(edge||center)))s[6]='G';}
 if(kind==='oll_corners'){if(s[1]===1&&s[4]!==1)s[6]='G';}
 if(kind==='pll_corners'){if(s[1]===1&&edge&&s[4]!==1)s[6]='G';}
 return s;
 });}
for(const cat of newCategories){
 const kind=cat.phase==='cross'?'cross':cat.id;
 cat.cases=cat.cases.map((c,i)=>({...c,number:i+1,phase:cat.phase,mirror:false,view:cat.phase==='cross'?'cube':'top',camera:cat.phase==='cross'?{elev:-28,...c.camera}: {},initial:apply(target(kind),inverse(c.algs[0])),fullInitial:apply(Cube.solved(),inverse(c.algs[0])),
  holding:cat.phase==='cross'?'Weiß bleibt unten, Grün ist vorn und Orange rechts. Die Kamera zeigt in diesen Beispielen etwas von unten, damit du das weiße Kreuz sehen kannst.':cat.phase==='oll'?'Gelb liegt oben. In der Vorschau ist Grün vorn und Orange rechts; „Vorne“ steht in der Draufsicht unten. Richte das gelbe Muster mit U, U′ oder U2 wie gezeigt aus. Entscheidend sind auch die gelben Sticker auf den Seiten, nicht die anderen Farben.':'Gelb bleibt oben. In der Vorschau ist Grün vorn und Orange rechts; „Vorne“ steht in der Draufsicht unten. Vergleiche die Farbgruppen und die Plätze, die getauscht werden. Wähle durch Drehen des ganzen Würfels um die senkrechte Achse die passende Vorderseite; nutze U, U′ oder U2 zum Ausrichten. Deine Seitenfarben dürfen gegenüber dem Beispiel anders sein.',
  next:cat.phase==='cross'?'Eine mögliche Lösung für genau diese Ausgangslage. Übe die Idee und suche danach eigene Wege.':cat.id==='oll_edges'?'Wenn das gelbe Kreuz schon da ist, überspringst du diesen Schritt. Danach werden die Ecken ausgerichtet.':cat.id==='oll_corners'?'Die Seiten der letzten Ebene müssen nach OLL noch nicht passen. Das erledigt PLL.':cat.id==='pll_corners'?'Danach folgen die Kanten. Ist die obere Ebene als Ganzes versetzt, richte sie mit U, U′ oder U2 aus.':'Falls nur noch die ganze obere Ebene versetzt ist, richte sie mit U, U′ oder U2 an den Seitenmitten aus (AUF).',
  endLabel:cat.phase==='cross'?'Kreuz ausgerichtet':cat.id==='oll_edges'?'Gelbes Kreuz ausgerichtet':cat.id==='oll_corners'?'Gelbe Fläche ausgerichtet':cat.id==='pll_corners'?'Ecken platziert':'Würfel gelöst'}));
}
const f2l=root.CFOP_DATA.map(c=>({...c,phase:'f2l'}));
const phases=[
 {id:'cross',title:'Cross',subtitle:'Planen & verstehen',summary:'Vier weiße Kanten, passend zu ihren Seitenmitten.',label:'7 animierte Beispiele',categories:newCategories.filter(c=>c.phase==='cross'),goal:target('cross'),camera:{elev:-28},intro:[['Weiß nach unten','Die weißen Kreuzkanten kommen auf die Unterseite. Die gelbe Mitte bleibt oben.'],['Die Seitenmitten zählen','Weiß allein genügt nicht: Jede zweite Kantenfarbe muss zu ihrem Seitenzentrum passen.'],['Mehrere Kanten gemeinsam planen','Beobachte, welche anderen Kanten bei einem Zug mitwandern. Es gibt oft mehrere gute Wege.']]},
 {id:'f2l',title:'F2L',subtitle:'Die ersten zwei Ebenen',summary:'Ecke und Kante verbinden und als Paar einsetzen.',label:'41 Fälle · 6 Kategorien',categories:f2l,goal:root.CFOP_DATA[0].cases[0].initial,intro:[['Ecke und Kante als Paar','Suche eine Ecke mit Weiß und die Kante mit ihren beiden anderen Farben. Gemeinsam gehören sie zwischen die passenden Seitenmitten.'],['Oben vorbereiten, dann einsetzen','Hole die Teile bei Bedarf nach oben, verbinde sie und führe das Paar über seinen freien Slot. Öffnen, herüberführen und schließen setzt es gemeinsam ein.'],['Vier Paare, zwei fertige Ebenen','Löse nacheinander alle vier Slots. Nach jeder vollständigen Einsetzfolge sollen das Kreuz und bereits fertige Paare wieder stimmen.']]},
 {id:'oll',title:'OLL',subtitle:'Die letzte Ebene ausrichten',summary:'Zuerst das gelbe Kreuz, dann die gelben Ecken.',label:'2-Look · 10 Algorithmen',categories:newCategories.filter(c=>c.phase==='oll'),goal:target('oll_corners'),intro:[['1 · Kanten ausrichten','Drei Fälle bringen die vier gelben Kanten nach oben. Ist das Kreuz schon vorhanden, geht es direkt mit den Ecken weiter.'],['2 · Ecken ausrichten','Sieben Fälle richten die restliche gelbe Fläche aus. Die ersten zwei Ebenen bleiben erhalten.']]},
 {id:'pll',title:'PLL',subtitle:'Die letzte Ebene platzieren',summary:'Zuerst die Ecken, dann die Kanten an ihren Platz.',label:'2-Look · 6 Algorithmen',categories:newCategories.filter(c=>c.phase==='pll'),goal:Cube.solved(),intro:[['1 · Ecken platzieren','T-Perm und Y-Perm bringen die gelben Ecken an ihre richtigen Positionen.'],['2 · Kanten platzieren','Ua, Ub, H und Z lösen die übrigen Kanten. Eine letzte U-Drehung richtet bei Bedarf die Ebene an den Mitten aus.']]}
];
root.CFOP_LIBRARY={phases,categories:phases.flatMap(p=>p.categories),inverse,apply,target};
})(typeof window!=='undefined'?window:globalThis);
