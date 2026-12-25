// levels.js — Curriculum completo in italiano per Super Arduino Bros (9-10 anni)
// Kit: Arduino R3, cavi, 10x 1kΩ, 15 LED (R/G/V), 1 motore DC, 1 potenziometro, 1 MOSFET, 1 speaker passivo

const LAB_WORLDS = [
  {
    id: "m0",
    name: "M0 · Campo Base",
    image: "./assets/Mondo_0.png", // Puoi aggiungere un'immagine ./assets/Mondo_0.png se la crei
    note: "Arduino R3, breadboard, cavi e primo upload senza fretta.",
    ready: true,
    levels: [
      {
        id: "m0-1",
        lessonRef: "L0-1",
        durationMinutes: 10,
        badgeLabel: "Esploratore di Base",
        title: "Livello 1 · La cassetta degli attrezzi",
        mode: "guided",
        concept: "Ogni pezzo ha un ruolo preciso, come in una squadra.",
        goldenRule: "Maneggia i pin con calma senza piegarli a caso.",
        steps: [
          "Apri la scatola e raggruppa i pezzi simili.",
          "Metti Arduino e breadboard davanti a te."
        ],
        expectedResult: "Sai indicare almeno 5 componenti e dire a cosa servono.",
        challenge: "Trova qual è il pezzo più piccolo e quale quello più rumoroso.",
        troubleshooting: [
          {
            issue: "Non riconosco le resistenze",
            fix: "Hanno le strisce colorate e due piedini uguali."
          }
        ],
        text: "Ogni pezzo ha un ruolo preciso, come in una squadra. Apri la scatola, raggruppa i pezzi simili e metti Arduino e breadboard davanti a te.",
        diagram: "Kit: Arduino R3 · Breadboard · LED · 1kΩ · Manopola · Speaker · MOSFET · Motore DC · Cavi",
        code: null,
        check: {
          q: "Come riconosci al volo una resistenza nella scatola?",
          options: [
            "Ha le strisce colorate e due piedini uguali",
            "Ha 3 piedini e una manopola che gira",
            "Ha una porta USB integrata"
          ],
          answer: 0
        },
        extras: [
          {
            q: "Sfida rapida: qual è il pezzo più piccolo e quale quello più rumoroso?",
            a: "I più piccoli/leggeri da confondere sono resistenze e LED; il più rumoroso (quando pilotato) è lo speaker passivo o il motore DC."
          }
        ]
      },
      {
        id: "m0-2",
        title: "Livello 2 · Come funziona la Breadboard",
        mode: "guided",
        text: "Dentro la breadboard ci sono strisce di metallo nascoste. Le file + e - lunghe ai bordi corrono in orizzontale (ottime per 5V e GND). Al centro, i fori sono collegati in verticale a gruppi di 5, divisi dal canaletto centrale per i componenti.",
        diagram: "Binari (+ / -) = orizzontali  |  Centro = colonne da 5 (divise dal fosso)",
        code: null,
        check: {
          q: "Se due piedini sono nella STESSA colonna centrale (stesso lato del fosso), sono collegati?",
          options: ["Sì, sono sulla stessa striscia metallica", "No, sono isolati", "Solo se usi 2 resistenze"],
          answer: 0
        },
        extras: []
      },
      {
        id: "m0-3",
        title: "Livello 3 · Cavi e Regola d'Oro Anti-Corto",
        mode: "guided",
        text: "I colori dei cavi non cambiano l'elettricità, ma aiutano la testa: rosso per +/5V, nero per GND, altri colori per i segnali. Mai collegare un cavo da 5V direttamente a GND: sarebbe una scorciatoia pericolosa (corto circuito).",
        diagram: "Rosso=5V · Nero=GND · VIETO: cavo diretto 5V ── GND",
        code: null,
        check: {
          q: "Prima di attaccare l'USB, cosa controlli sempre?",
          options: ["Che non ci sia un cavo diretto tra 5V e GND", "Che tutti i LED siano spenti nell'armadio", "Che il monitor sia spento"],
          answer: 0
        },
        extras: []
      },
      {
        id: "m0-4",
        title: "Livello 4 · Il tuo primo Upload (IDE)",
        mode: "full",
        text: "Collega Arduino R3 al computer con il cavo USB. Nell'Arduino IDE scegli scheda 'Arduino Uno', seleziona la porta (COM o /dev/ttyACM*), incolla il codice e premi Carica (freccia a destra). Il LED integrato 'L' inizierà a lampeggiare.",
        diagram: "PC (IDE) ──USB──> Arduino R3 (LED L su pin 13)",
        code: `void setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(1000);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(1000);\n}`,
        check: {
          q: "Se l'IDE dà errore di porta, qual è la prima cosa da controllare?",
          options: ["Cavo dati (non solo ricarica) e porta giusta", "Cambiare colore ai LED", "Scollegare la breadboard per sempre"],
          answer: 0
        },
        extras: []
      },
      {
        id: "m0-5",
        title: "👑 Boss M0 · Caccia all'Errore",
        mode: "blank",
        text: "Un amico ha collegato un filo rosso da 5V a GND e ha scritto setup() con la S maiuscola. Trova e completa la riga giusta per il pin 13.",
        diagram: "Controllo: 5V libero · GND libero · Pin 13 pronto",
        code: `void setup() {\n  pinMode(13, /* COMPLETA */);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n}`,
        blankPrompt: "Scrivi OUTPUT:",
        accepted: ["output"],
        check: {
          q: "Perché usiamo pinMode(13, OUTPUT) per comandare un LED?",
          options: ["Per dire ad Arduino che quel pin manda energia fuori", "Per leggere una manopola", "Per spegnere la USB"],
          answer: 0
        },
        extras: [
          {
            q: "E se il cavo USB fa 'clic' ma l'IDE non vede nessuna porta?",
            a: "Prova un altro cavo USB o un'altra porta del computer, e controlla che la scheda sia ben spinta."
          }
        ]
      }
    ]
  },

  {
    id: "led",
    name: "M1 · Mondo LED",
    image: "./assets/Mondo_1.png",
    note: "Lampadine, resistenze da 1kΩ in serie/parallelo e semaforo finale.",
    ready: true,
    levels: [
      {
        id: "led-1",
        title: "Livello 1 · Cos'è un LED (5V e GND)",
        mode: "guided",
        text: "Il LED ha un senso: gamba lunga (+) verso il lato positivo, gamba corta (-) verso GND. Con una resistenza da 1kΩ puoi accenderlo anche solo con 5V e GND, senza codice.",
        diagram: "5V ── [1kΩ] ── (+ LED -) ── GND",
        code: null,
        check: {
          q: "Se giri il LED al contrario (corta su + e lunga su GND), cosa succede?",
          options: ["Non si accende (lascia passare la corrente in un solo verso)", "Diventa blu", "Fa esplodere l'USB"],
          answer: 0
        },
        extras: []
      },
      {
        id: "led-2",
        title: "Livello 2 · Serie vs Parallelo (1kΩ)",
        mode: "guided",
        text: "Con le resistenze da 1kΩ del tuo kit puoi fare due esperimenti: 2 resistenze in SERIE fanno più 'freno' (luce più fioca); 2 resistenze in PARALLELO fanno passare più corrente (luce più forte, sempre con cautela).",
        diagram: "Serie: [1kΩ]-[1kΩ] (più fioco) | Parallelo: =1kΩ= (più forte)",
        code: null,
        check: {
          q: "Quale collegamento rende il LED più luminoso tra i due?",
          options: ["Due resistenze in parallelo", "Due resistenze in serie", "Sono identici"],
          answer: 0
        },
        extras: [
          {
            q: "Perché con i LED del kit è meglio non togliere del tutto la resistenza?",
            a: "La resistenza limita la corrente così il LED non si brucia e non affatica la scheda."
          }
        ]
      },
      {
        id: "led-3",
        title: "Livello 3 · Accendi e Spegni da Codice",
        mode: "full",
        text: "Sposta il filo dal 5V al pin 13 (lasciando la resistenza da 1kΩ e il GND). Ora è il codice a decidere quando il LED si accende e si spegne.",
        diagram: "Pin 13 ── [1kΩ] ── (+ LED -) ── GND",
        code: `void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}`,
        check: {
          q: "Se cambi delay(500) in delay(150), cosa noti?",
          options: ["Lampeggia più velocemente", "Resta sempre spento", "Cambia colore"],
          answer: 0
        },
        extras: []
      },
      {
        id: "led-4",
        title: "Livello 4 · Sfumatura con PWM (~)",
        mode: "full",
        text: "Usa un pin con la ondina ~ (come il pin 9). Con analogWrite() puoi mandare valori da 0 (spento) a 255 (massimo del pin) per fare un effetto respiro.",
        diagram: "Pin 9 (~) ── [1kΩ] ── (+ LED -) ── GND",
        code: `void setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  for (int v = 0; v <= 255; v += 15) {\n    analogWrite(9, v);\n    delay(40);\n  }\n  for (int v = 255; v >= 0; v -= 15) {\n    analogWrite(9, v);\n    delay(40);\n  }\n}`,
        check: {
          q: "Quale valore in analogWrite(9, v) corrisponde a spento?",
          options: ["0", "255", "1023"],
          answer: 0
        },
        extras: []
      },
      {
        id: "led-5",
        title: "👑 Boss M1 · Semaforo Completo",
        mode: "blank",
        text: "Collega Rosso (pin 11), Giallo (pin 12) e Verde (pin 13), ciascuno con la sua resistenza da 1kΩ verso GND. Completa il codice e poi prova le domande extra!",
        diagram: "Pin 11=Rosso · Pin 12=Giallo · Pin 13=Verde → GND",
        code: `void setup() {\n  pinMode(11, OUTPUT);\n  pinMode(12, OUTPUT);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, /* COMPLETA */); // Verde\n  delay(2000);\n  digitalWrite(13, LOW);\n  digitalWrite(12, HIGH); // Giallo\n  delay(800);\n  digitalWrite(12, LOW);\n  digitalWrite(11, HIGH); // Rosso\n  delay(2000);\n  digitalWrite(11, LOW);\n}`,
        blankPrompt: "Scrivi HIGH per accendere il verde:",
        accepted: ["high"],
        check: {
          q: "Perché ogni LED del semaforo ha bisogno della propria resistenza?",
          options: ["Perché LED di colori diversi hanno soglie diverse e vanno protetti singolarmente", "Per risparmiare cavi GND", "Perché il pin 12 non ha corrente"],
          answer: 0
        },
        extras: [
          {
            q: "E se vogliamo avere la luce verde più forte?",
            a: "Puoi provare 2 resistenze da 1kΩ in parallelo sul ramo del verde (o confrontare colori diversi: il verde a parità di corrente può sembrare diverso dal rosso)."
          },
          {
            q: "E se vogliamo che il giallo lampeggi prima del rosso?",
            a: "Ripeti 3 volte: digitalWrite(12, HIGH); delay(200); digitalWrite(12, LOW); delay(200);"
          }
        ]
      }
    ]
  },

  {
    id: "pot",
    name: "M2 · Mondo Manopola",
    image: "./assets/Mondo_2.png",
    note: "Potenziometro, ingresso analogico A0, map() e dimmer.",
    ready: true,
    levels: [
      {
        id: "pot-1",
        title: "Livello 1 · A cosa serve una Manopola",
        mode: "guided",
        text: "Il potenziometro ha 3 piedini: i due esterni vanno a 5V e GND, quello centrale (cursore) cambia tensione quando giri la manopola.",
        diagram: "Esterni: 5V e GND  |  Centro: segnale verso A0",
        code: null,
        check: {
          q: "Quale piedino del potenziometro porta il segnale che cambia ad Arduino?",
          options: ["Quello centrale", "Sempre quello a sinistra", "Non serve collegarlo"],
          answer: 0
        },
        extras: []
      },
      {
        id: "pot-2",
        title: "Livello 2 · Leggere i Numeri su A0",
        mode: "full",
        text: "Collega il centro del potenziometro ad A0. Con analogRead(A0) Arduino legge un numero da 0 a 1023. Apri il Monitor Seriale (9600 baud) per vederlo girare.",
        diagram: "5V ── [Pot] ── GND   |   Centro ── A0",
        code: `void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int valore = analogRead(A0);\n  Serial.println(valore);\n  delay(200);\n}`,
        check: {
          q: "Che valore massimo restituisce analogRead(A0) su Arduino R3?",
          options: ["1023", "255", "100"],
          answer: 0
        },
        extras: []
      },
      {
        id: "pot-3",
        title: "Livello 3 · Tradurre con map()",
        mode: "full",
        text: "La manopola va da 0 a 1023, ma analogWrite() vuole da 0 a 255. La funzione map() fa la traduzione automatica delle scale.",
        diagram: "0..1023 (A0)  ──map()──>  0..255 (PWM)",
        code: `void setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  int giro = analogRead(A0);\n  int pwm = map(giro, 0, 1023, 0, 255);\n  analogWrite(9, pwm);\n}`,
        check: {
          q: "Se giro la manopola a metà (~512), a quanto arriva circa il PWM?",
          options: ["Circa 127-128", "0", "1023"],
          answer: 0
        },
        extras: []
      },
      {
        id: "pot-4",
        title: "👑 Boss M2 · Barra a 3 LED",
        mode: "blank",
        text: "Usa la manopola su A0 per accendere LED diversi (es. verde sotto 340, giallo in mezzo, rosso sopra 680). Completa la soglia del LED rosso.",
        diagram: "A0 < 340 Verde · 340..680 Giallo · > soglia Rosso",
        code: `void setup() {\n  pinMode(11, OUTPUT); // Rosso\n  pinMode(12, OUTPUT); // Giallo\n  pinMode(13, OUTPUT); // Verde\n}\n\nvoid loop() {\n  int v = analogRead(A0);\n  digitalWrite(13, v < 340);\n  digitalWrite(12, v >= 340 && v <= 680);\n  digitalWrite(11, v > /* COMPLETA */);\n}`,
        blankPrompt: "Scrivi 680:",
        accepted: ["680"],
        check: {
          q: "Cosa succede se giri la manopola velocemente da 0 a 1023?",
          options: ["Le spie cambiano man mano che superi le soglie", "Si resetta il PC", "Si spegne la porta A0"],
          answer: 0
        },
        extras: [
          {
            q: "E se vuoi che un LED resti acceso come 'spia di potenza'?",
            a: "Collegalo (con 1kΩ) tra 5V e GND oppure impostalo sempre su HIGH nel setup()."
          }
        ]
      }
    ]
  },

  {
    id: "sound",
    name: "M3 · Mondo Suono",
    image: "./assets/Mondo_3.png",
    note: "Speaker passivo, frequenze tone(), melodie e synth a manopola.",
    ready: true,
    levels: [
      {
        id: "snd-1",
        title: "Livello 1 · Vibrazioni e Speaker Passivo",
        mode: "guided",
        text: "Il suono è aria che vibra. Lo speaker passivo non fa note da solo: ha bisogno che Arduino gli mandi onde a una certa frequenza (in Hertz, Hz).",
        diagram: "Pin 8 ── [Speaker passivo] ── GND",
        code: null,
        check: {
          q: "Cosa significa una frequenza più alta (es. 880 Hz vs 220 Hz)?",
          options: ["Il suono è più acuto", "Il suono è più lungo", "Il cavo è più corto"],
          answer: 0
        },
        extras: []
      },
      {
        id: "snd-2",
        title: "Livello 2 · Primo Bip con tone()",
        mode: "full",
        text: "Collega lo speaker passivo tra il pin 8 e GND. Con tone(pin, frequenza, durata) suona una nota per qualche millisecondo.",
        diagram: "Pin 8 ── Speaker ── GND",
        code: `void setup() {\n  tone(8, 440, 300);\n  delay(450);\n  tone(8, 660, 300);\n}\n\nvoid loop() {}`,
        check: {
          q: "A cosa serve noTone(8) se vuoi fermare il suono?",
          options: ["A zittire il pin 8", "A cambiare volume", "A salvare il file"],
          answer: 0
        },
        extras: []
      },
      {
        id: "snd-3",
        title: "Livello 3 · Sirena a Due Toni",
        mode: "full",
        text: "Alternando due frequenze con un piccolo delay ottieni l'effetto allarme o ambulanza.",
        diagram: "Loop: 523 Hz <-> 784 Hz su pin 8",
        code: `void loop() {\n  tone(8, 523);\n  delay(250);\n  tone(8, 784);\n  delay(250);\n}`,
        check: {
          q: "Come puoi abbassare il fastidio se è troppo forte sul tavolo?",
          options: ["Mettere una resistenza in serie o fare pause più lunghe", "Girare l'Arduino al contrario", "Collegarlo a 5V fisso"],
          answer: 0
        },
        extras: []
      },
      {
        id: "snd-4",
        title: "👑 Boss M3 · Synth a Manopola",
        mode: "blank",
        text: "Usa il potenziometro su A0 per cambiare l'altezza del suono sullo speaker al pin 8. Completa la nota massima in Hz.",
        diagram: "Manopola (A0) ──map()──> tone(8, freq)",
        code: `void loop() {\n  int raw = analogRead(A0);\n  int freq = map(raw, 0, 1023, 220, /* COMPLETA */);\n  tone(8, freq);\n}`,
        blankPrompt: "Scrivi 880 (o 1000):",
        accepted: ["880", "1000", "900"],
        check: {
          q: "Se non vuoi che suoni quando la manopola è tutta a zero, cosa puoi aggiungere?",
          options: ["Un if (raw < 20) noTone(8);", "Un secondo cavo USB", "Un LED verde su A0"],
          answer: 0
        },
        extras: [
          {
            q: "Puoi far lampeggiare un LED insieme alle note?",
            a: "Sì: accendi il LED su pin 13 quando chiami tone() e spegnilo quando chiami noTone()."
          }
        ]
      }
    ]
  },

  {
    id: "motor",
    name: "M4 · Mondo Motore",
    image: "./assets/Mondo_4.png",
    note: "MOSFET come interruttore, GND in comune e ventola a velocità.",
    ready: true,
    levels: [
      {
        id: "mot-1",
        title: "Livello 1 · Perché serve il MOSFET",
        mode: "guided",
        text: "Un motorino DC chiede molta più energia di un LED. Il MOSFET fa da 'guardia del corpo': riceve il comando leggero dal pin di Arduino e apre il passaggio potente per il motore.",
        diagram: "Pin 5 (PWM) ── Gate MOSFET  |  Motore su Drain",
        code: null,
        check: {
          q: "Prima di collegare il MOSFET, cosa devi sempre fare?",
          options: ["Leggere la sigla stampata per verificare Gate, Drain e Source", "Scegliere il colore più bello", "Collegarlo a 5V e GND insieme"],
          answer: 0
        },
        extras: []
      },
      {
        id: "mot-2",
        title: "Livello 2 · GND in Comune e Sicurezza",
        mode: "guided",
        text: "Se usi una batteria esterna per far girare meglio il motore, collega sempre il negativo (-) della batteria al GND di Arduino (GND in comune), così i segnali hanno lo stesso riferimento.",
        diagram: "Batteria (-) ── GND Arduino ── Source MOSFET",
        code: null,
        check: {
          q: "Se il computer si disconnette quando parte il motore via USB, qual è la causa più probabile?",
          options: ["Il motore assorbe troppa corrente dalla porta USB", "Il codice è in italiano", "Manca un LED"],
          answer: 0
        },
        extras: []
      },
      {
        id: "mot-3",
        title: "Livello 3 · Primo Giro Controllato",
        mode: "full",
        text: "Comanda il Gate del MOSFET dal pin 5 (PWM). Partiamo con un valore moderato per testare che tutto giri senza scatti.",
        diagram: "Pin 5 ── Gate MOSFET · Motore ── Alimentazione",
        code: `void setup() {\n  pinMode(5, OUTPUT);\n  analogWrite(5, 150);\n  delay(2000);\n  analogWrite(5, 0);\n}`,
        check: {
          q: "Perché è meglio non tenere le dita o i cavi vicino all'albero del motore?",
          options: ["Perché i fili possono impigliarsi mentre gira", "Perché si scarica il MOSFET", "Perché blocca il Serial Monitor"],
          answer: 0
        },
        extras: []
      },
      {
        id: "mot-4",
        title: "👑 Boss M4 · Turbo Ventola Finale",
        mode: "blank",
        text: "Combina tutto quello che hai imparato: gira la manopola su A0 per regolare la velocità del motore sul pin 5. Completa il limite massimo di analogWrite().",
        diagram: "A0 (Manopola) ──map()──> Pin 5 (MOSFET + Motore)",
        code: `void loop() {\n  int raw = analogRead(A0);\n  int vel = map(raw, 0, 1023, 0, /* COMPLETA */);\n  analogWrite(5, vel);\n}`,
        blankPrompt: "Scrivi 255:",
        accepted: ["255"],
        check: {
          q: "Qual è la missione finale se vuoi aggiungere anche una spia LED?",
          options: ["Accendere un LED verde quando vel > 0 (con 1kΩ)", "Collegare il LED in parallelo al motore senza resistenza", "Scollegare il GND"],
          answer: 0
        },
        extras: [
          {
            q: "E se il motore non parte finché vel non è almeno ~80-120?",
            a: "È normale nei piccoli motori DC: serve una spinta iniziale per vincere l'attrito, quindi puoi impostare un minimo più alto o dare un breve colpetto."
          }
        ]
      }
    ]
  }
];