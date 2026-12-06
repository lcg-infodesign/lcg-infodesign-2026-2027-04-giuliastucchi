let tabella;
let libro;
let anniOrdinati = [];

let dimensione = 18; // dimensione dei glifi nella pagina principale

let coloriPagine = [
  "#d8e5d8",
  "#a7c7c0",
  "#7a9cb6",
  "#38353D",
  "#4b365f"
];

function setup() {

  createCanvas(max(windowWidth, 1000), windowHeight);

  let params = getURLParams(); // leggo l'id dall'indirizzo

  // carico il CSV come nella pagina principale
  loadTable("assets/dataset_id.csv", ",", "header", function(dati) {

    tabella = dati;
    libro = tabella.findRow(params.libro, "id");

    // raccolgo gli anni senza ripeterli
    for (let i = 0; i < tabella.getRowCount(); i++) {

      let anno = tabella.getNum(i, "anno");

      if (Number.isFinite(anno) && !anniOrdinati.includes(anno)) {
        anniOrdinati.push(anno);
      }
    }

    // ordino gli anni dal più antico al più recente
    anniOrdinati.sort(function(a, b) {
      return a - b;
    });

  });
}

function draw() {

  background("#f6f3ef");

  // aspetto che il CSV sia caricato
  if (!libro) {
    return;
  }

  // leggo le informazioni del libro
  let titolo = libro.getString("titolo");
  let autore = libro.getString("autore");
  let anno = libro.getNum("anno");
  let genere = libro.getString("genere");
  let pagine = libro.getNum("pagine");
  let lingua = libro.getString("lingua_originale");
  let vendite = libro.getNum("copie_vendute_milioni");
  let valutazione = libro.getNum("valutazione_media");

  // centro la composizione e calcolo la larghezza dei riquadri
  let larghezza = min(1120, width - 80);
  let sinistra = (width - larghezza) / 2;
  let larghezzaBox = (larghezza - 24) / 2;
  let destra = sinistra + larghezzaBox + 24;

  // divido il titolo in righe per adattarlo alla larghezza disponibile
  textFont("Baskerville Italic");
  textStyle(BOLD);
  textSize(70);

  let righeTitolo = dividiTesto(titolo, larghezza);

  // ogni riga in più sposta autore e riquadri verso il basso
  let altezzaTitolo =
    textAscent() + textDescent() + (righeTitolo.length - 1) * 75;

  let yAutore = 95 + altezzaTitolo + 20;
  let yBox = yAutore + 50;

  // calcolo dimensione e distanza dei pallini delle vendite
  let passo = (larghezzaBox - 56) / 10;
  let diametro = min(34, passo - 8);
  let yPallini = yBox + 165;

  let numPallini = 0;

  if (Number.isFinite(vendite)) { // se le vendite sono un numero valido e positivo, arrotondo al milione più vicino
    numPallini = max(0, round(vendite));
  }

  // calcolo dove finisce la matrice di pallini
  let numeroRighe = ceil(numPallini / 10);
  let finePallini = yPallini;

  if (numeroRighe > 0) { // se ci sono pallini, calcolo la posizione dell'ultima riga
    finePallini += (numeroRighe - 1) * passo + diametro / 2;
  }

  // metto legenda e valutazione sotto i pallini
  let yLegenda = finePallini + 22;
  let yValutazione = max(yBox + 330, yLegenda + 65);

  // allungo i riquadri e la pagina quando serve
  let altezzaBox = max(590, yValutazione + 135 - yBox) + 50;
  let altezzaPagina = max(windowHeight, yBox + altezzaBox + 45);

  if (height != altezzaPagina) { // se la finestra è più alta della pagina, la ridimensiono
    resizeCanvas(width, altezzaPagina, true);
    background("#f6f3ef");
  }

  // scrivo il titolo della visualizzazione
  noStroke();
  fill("#38353D");
  textFont("Baskerville");
  textStyle(ITALIC);
  textSize(28);
  textAlign(LEFT, TOP);

  text("Bestselling books", sinistra, 35);

  // scrivo il titolo del libro, una riga alla volta
  textFont("Baskerville Italic");
  textStyle(BOLD);
  textSize(70);

  for (let i = 0; i < righeTitolo.length; i++) {
    text(righeTitolo[i], sinistra, 95 + i * 75);
  }

  // scrivo autore e anno
  fill("#77727C");
  textFont("Georgia");
  textStyle(NORMAL);
  textSize(16);

  text(autore + " · " + anno, sinistra, yAutore);

  // disegno i due riquadri
  fill("#ffffff");

  rect(sinistra, yBox, larghezzaBox, altezzaBox, 14);
  rect(destra, yBox, larghezzaBox, altezzaBox, 14);


  fill("#77727C");
textFont("Georgia");
textStyle(BOLD);
textSize(13);

text("CARATTERISTICHE", sinistra + 28, yBox + 28);
text("COPIE VENDUTE", destra + 28, yBox + 28);

textStyle(NORMAL);


  // scelgo il colore del glifo in base alle pagine
  let coloreLibro;

  if (pagine <= 200) {
    coloreLibro = coloriPagine[0];

  } else if (pagine <= 350) {
    coloreLibro = coloriPagine[1];

  } else if (pagine <= 500) {
    coloreLibro = coloriPagine[2];

  } else if (pagine <= 700) {
    coloreLibro = coloriPagine[3];

  } else {
    coloreLibro = coloriPagine[4];
  }

  let linguaMinuscola = lingua.trim().toLowerCase();

  let nonInglese =
    linguaMinuscola != "english" &&
    linguaMinuscola != "inglese";

  // sposto il glifo al centro del riquadro e lo ingrandisco
  push();

  translate(sinistra + larghezzaBox / 2, yBox + 225);
  scale(min(300, larghezzaBox - 100) / dimensione);

  // uso lo stesso contorno della pagina principale
  if (nonInglese) {

    noFill();
    stroke("#C96D65");
    strokeWeight(3);
    strokeJoin(ROUND);

    disegnaForma(genere, 0, 0);
  }

  // disegno la forma colorata
  noStroke();
  fill(coloreLibro);

  disegnaForma(genere, 0, 0);

  // disegno il puntino dell'anno
  fill("#C96D65");

  let punto = grandezzaPuntoAnno(anno);

  if (genere == "Fantasy") {
    circle(0, 2, punto);
  } else {
    circle(0, 0, punto);
  }

  pop(); // torno alle dimensioni normali per il resto della pagina

  // raccolgo le quattro caratteristiche
  let etichette = ["Genere", "Pagine", "Lingua", "Anno"];
  let valori = [genere, pagine, lingua, anno];

  let yRiga = yBox + 430;

  // scrivo etichetta a sinistra e valore a destra
  for (let i = 0; i < etichette.length; i++) {

    textFont("Georgia");
    textStyle(NORMAL);
    textSize(18);

    let righe = dividiTesto(String(valori[i]), larghezzaBox - 170);
    let altezzaRiga = max(37, righe.length * 23 + 8);

    // lascio più spazio alla riga del genere
    if (i == 0) {
      altezzaRiga = max(62, altezzaRiga);
    }

    noStroke();
    fill("#77727C");
    textFont("Georgia");
    textSize(14);
    textAlign(LEFT, TOP);

    text(etichette[i], sinistra + 28, yRiga + 4); // scrivo l'etichetta a sinistra

    fill("#38353D");
    textFont("Georgia");
    textSize(18);
    textAlign(RIGHT, TOP);

    for (let j = 0; j < righe.length; j++) { // scrivo il valore a destra, una riga alla volta
      text(righe[j], sinistra + larghezzaBox - 28, yRiga + j * 23);
    }

    // disegno una linea tra le caratteristiche
    if (i < etichette.length - 1) {

      stroke("#E7E3E7");
      strokeWeight(1);

      line(
        sinistra + 28,
        yRiga + altezzaRiga - 8,
        sinistra + larghezzaBox - 28,
        yRiga + altezzaRiga - 8
      );
    }

    yRiga += altezzaRiga;
  }

  // scrivo le vendite
  let testoX = destra + 28;

  noStroke();
  fill("#38353D");
  textFont("Georgia");
  textSize(56);
  textAlign(LEFT, TOP);

  if (Number.isFinite(vendite)) { // se le vendite sono un numero valido e positivo, arrotondo al milione più vicino
    vendite = max(0, round(vendite));
    text(vendite, testoX, yBox + 60);
  } else {
    text("—", testoX, yBox + 60);
  }

  fill("#77727C");
  textFont("Georgia");
  textSize(15);

  text("milioni di copie", testoX, yBox + 115);

  // imposto la posizione del primo pallino
  let posX = testoX + passo / 2;
  let posY = yPallini;

  // disegno un pallino per ogni milione
  fill("#38353D");

  for (let i = 0; i < numPallini; i++) {

    circle(posX, posY, diametro);
    posX += passo;

    // dopo 10 pallini torno a sinistra e scendo
    if ((i + 1) % 10 == 0) {
      posX = testoX + passo / 2;
      posY += passo;
    }
  }

  // scrivo la legenda
  fill("#77727C");
  textSize(12);

  text("1 pallino = 1 milione di copie", testoX, yLegenda);
  text("Totale arrotondato al milione", testoX, yLegenda + 18);

  // separo vendite e valutazione
  stroke("#E7E3E7");
  strokeWeight(1);

  line(
    testoX,
    yValutazione - 15,
    destra + larghezzaBox - 28,
    yValutazione - 15
  );

noStroke();
fill("#77727C");
textFont("Georgia");
textStyle(BOLD);
textSize(13);

text("VALUTAZIONE MEDIA", testoX, yValutazione);

textStyle(NORMAL);
fill("#38353D");


  if (Number.isFinite(valutazione)) {

    textFont("Georgia");
    textSize(32);

    text(valutazione + " / 5", testoX, yValutazione + 26);

    // disegno i cinque cerchi della valutazione
    let xCerchio = testoX + 35;
    let yCerchio = yValutazione + 95;

    for (let i = 0; i < 5; i++) {

      fill("#e8e3e9");
      circle(xCerchio, yCerchio, 50);

      // limito il riempimento tra 0 e 1
      let riempimento = constrain(valutazione - i, 0, 1);

      fill("#38353D");

      if (riempimento == 1) {

        circle(xCerchio, yCerchio, 50);

      } else if (riempimento > 0) {

        // la parte decimale diventa uno spicchio
        arc(
          xCerchio,
          yCerchio,
          50,
          50,
          -HALF_PI,
          -HALF_PI + TWO_PI * riempimento,
          PIE
        );
      }

      xCerchio += 64;
    }

  } else {

    textSize(15);
    text("Valutazione non disponibile", testoX, yValutazione + 30);
  }
}

// adatto il canvas quando cambia la finestra
function windowResized() {
  resizeCanvas(max(windowWidth, 1000), height);
}

// divido un testo in righe in base allo spazio disponibile
function dividiTesto(testo, larghezzaMassima) {

  let parole = testo.split(" ");
  let righe = [];
  let riga = "";

  for (let i = 0; i < parole.length; i++) {

    let nuovaRiga;

    if (riga == "") {
      nuovaRiga = parole[i];
    } else {
      nuovaRiga = riga + " " + parole[i];
    }

    // se la parola non entra, salvo la riga e ne inizio un'altra
    if (textWidth(nuovaRiga) > larghezzaMassima && riga != "") {

      righe.push(riga);
      riga = parole[i];

    } else {

      riga = nuovaRiga;
    }
  }

  if (riga != "") {
    righe.push(riga);
  }

  return righe;
}

// trasformo l'ordine degli anni nella dimensione del puntino
function grandezzaPuntoAnno(anno) {

  let posizioneAnno = anniOrdinati.indexOf(anno);

  if (posizioneAnno < 0 || anniOrdinati.length <= 1) {
    return 2;
  }

  return map(
    posizioneAnno,
    0,
    anniOrdinati.length - 1,
    1.5,
    6.5
  );
}

// disegno le stesse forme della pagina principale
function disegnaForma(genere, x, y) {

  if (genere == "Narrativa realistica") {

    circle(x, y, dimensione);

  } else if (genere == "Narrativa storica e d'avventura") {

    rectMode(CENTER);
    rect(x, y, dimensione, dimensione, 2);
    rectMode(CORNER);

  } else if (genere == "Fantasy") {

    triangle(
      x, y - dimensione / 2,
      x - dimensione / 2, y + dimensione / 2,
      x + dimensione / 2, y + dimensione / 2
    );

  } else if (genere == "Fantascienza e distopia") {

    quad(
      x, y - dimensione / 2,
      x + dimensione / 2, y,
      x, y + dimensione / 2,
      x - dimensione / 2, y
    );

  } else if (genere == "Horror, giallo e thriller") {

    // costruisco l'esagono con sei vertici
    beginShape();

    for (let a = 0; a < 6; a++) {

      let angolo = TWO_PI * a / 6;

      vertex(
        x + cos(angolo) * dimensione / 2,
        y + sin(angolo) * dimensione / 2
      );
    }

    endShape(CLOSE);

  } else if (genere == "Poesia e teatro") {

    // alterno un raggio lungo e uno corto per disegnare la stella
    beginShape();

    for (let a = 0; a < 10; a++) {

      let angolo = -HALF_PI + a * TWO_PI / 10;
      let raggio;

      if (a % 2 == 0) {
        raggio = dimensione / 2;
      } else {
        raggio = dimensione / 4;
      }

      vertex(
        x + cos(angolo) * raggio,
        y + sin(angolo) * raggio
      );
    }

    endShape(CLOSE);

  } else if (genere == "Saggistica e narrativa illustrata") {

    // costruisco la croce con due rettangoli
    rectMode(CENTER);
    rect(x, y, dimensione / 3, dimensione);
    rect(x, y, dimensione, dimensione / 3);
    rectMode(CORNER);
  }
}