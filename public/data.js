/* Kartfinnaren – data och ALL text appen SÄGER, inklusive ihopsatta meningar.
   generate.py läser denna fil med node och plockar ut exakt samma strängar som
   appen kommer att tala, så varje mening får en mp3-fil. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  var FARG = ['#2F6E62', '#B4552D', '#3F6E9A'];

  /* ------------------------------------------------------------------
     NIVÅ 1 – Sverige
     ------------------------------------------------------------------ */
  var niva1 = {
    nr: 1, namn: 'Sverige', karta: 'sverige',
    intro: 'Nivå 1. Sverige. Leta upp sjöar, berg, öar och floder på kartan.',
    fel1: 'Inte rätt prick. Läs frågan en gång till och tänk på var i landet det ligger.',
    markorer: [
      { id: 'vanern', namn: 'Vänern', bokstav: 'A', x: 0.2437, y: 0.7132 },
      { id: 'kebnekaise', namn: 'Kebnekaise', bokstav: 'B', x: 0.5260, y: 0.1060 },
      { id: 'gotland', namn: 'Gotland', bokstav: 'C', x: 0.5541, y: 0.8256 },
      { id: 'siljan', namn: 'Siljan', bokstav: 'D', x: 0.3248, y: 0.5890 },
      { id: 'gotaalv', namn: 'Göta älv', bokstav: 'E', x: 0.1288, y: 0.8029 },
      { id: 'stockholm', namn: 'Stockholm', bokstav: 'F', x: 0.5224, y: 0.6973 }
    ],
    uppgifter: [
      { target: 'vanern',
        q: 'Sveriges största sjö heter Vänern. Var på kartan ligger Vänern?',
        bra: 'Rätt! Vänern ligger i södra Mellansverige, nära Karlstad.',
        fel2: 'Vänern är den stora sjön i södra Mellansverige, väster om mitten av kartan.' },
      { target: 'kebnekaise',
        q: 'Sveriges högsta berg heter Kebnekaise. Var ligger Kebnekaise?',
        bra: 'Rätt! Kebnekaise ligger i Lappland, långt uppe i norr.',
        fel2: 'Kebnekaise ligger i norra Sverige, i fjällen nära norska gränsen.' },
      { target: 'gotland',
        q: 'Gotland är Sveriges största ö. Var ligger Gotland?',
        bra: 'Rätt! Gotland ligger i Östersjön, öster om fastlandet.',
        fel2: 'Gotland ligger i Östersjön, en bit ut från ostkusten.' },
      { target: 'siljan',
        q: 'Siljan är en sjö i Dalarna. Var ligger Siljan?',
        bra: 'Rätt! Siljan ligger i Dalarna, ungefär i mitten av Sverige.',
        fel2: 'Siljan ligger i Dalarna, i mitten av kartan.' },
      { target: 'gotaalv',
        q: 'Göta älv rinner från Vänern ut i havet vid Göteborg. Var rinner Göta älv?',
        bra: 'Rätt! Göta älv rinner västerut från Vänern och mynnar vid Göteborg.',
        fel2: 'Göta älv ligger på västkusten och rinner ut i havet vid Göteborg.' }
    ]
  };

  /* ------------------------------------------------------------------
     NIVÅ 2 – Europa
     ------------------------------------------------------------------ */
  var niva2 = {
    nr: 2, namn: 'Europa', karta: 'europa',
    intro: 'Nivå 2. Europa. Hitta berg, hav och floder på Europas karta.',
    fel1: 'Inte rätt prick. Tänk på om platsen ligger norrut, söderut eller i mitten.',
    markorer: [
      { id: 'alperna', namn: 'Alperna', bokstav: 'A', x: 0.3800, y: 0.6350 },
      { id: 'medelhavet', namn: 'Medelhavet', bokstav: 'B', x: 0.4717, y: 0.9211, hav: true },
      { id: 'nordsjon', namn: 'Nordsjön', bokstav: 'C', x: 0.2642, y: 0.3947, hav: true },
      { id: 'donau', namn: 'Donau', bokstav: 'D', x: 0.6000, y: 0.7000 },
      { id: 'pyreneerna', namn: 'Pyrenéerna', bokstav: 'E', x: 0.2170, y: 0.7447 },
      { id: 'london', namn: 'London', bokstav: 'F', x: 0.2057, y: 0.5132 }
    ],
    uppgifter: [
      { target: 'alperna',
        q: 'Alperna är en hög bergskedja i mitten av Europa. Var ligger Alperna?',
        bra: 'Rätt! Alperna ligger i mitten av Europa, genom länder som Schweiz, Österrike och Italien.',
        fel2: 'Alperna ligger i mitten av Europa, norr om Italien.' },
      { target: 'medelhavet',
        q: 'Medelhavet är havet mellan Europa och Afrika. Var ligger Medelhavet?',
        bra: 'Rätt! Medelhavet ligger söder om Europa och norr om Afrika.',
        fel2: 'Medelhavet är havet längst ned på kartan, mellan Europa och Afrika.' },
      { target: 'nordsjon',
        q: 'Nordsjön ligger väster om Norge och Danmark. Var ligger Nordsjön?',
        bra: 'Rätt! Nordsjön ligger väster om Skandinavien, mellan Norge, Storbritannien och Danmark.',
        fel2: 'Nordsjön ligger väster om Norge och norr om Nederländerna.' },
      { target: 'donau',
        q: 'Donau är en lång flod som rinner genom flera länder. Var rinner Donau?',
        bra: 'Rätt! Donau rinner från Tyskland genom Österrike, Ungern och Rumänien och mynnar i Svarta havet.',
        fel2: 'Donau rinner genom mitten av Europa, österut mot Svarta havet.' },
      { target: 'pyreneerna',
        q: 'Pyrenéerna är bergen mellan Spanien och Frankrike. Var ligger Pyrenéerna?',
        bra: 'Rätt! Pyrenéerna bildar gräns mellan Spanien och Frankrike.',
        fel2: 'Pyrenéerna ligger längst västerut, mellan Spanien och Frankrike.' }
    ]
  };

  /* ------------------------------------------------------------------
     NIVÅ 3 – världen
     ------------------------------------------------------------------ */
  var niva3 = {
    nr: 3, namn: 'Världen', karta: 'varlden',
    intro: 'Nivå 3. Världen. Hitta öknar, floder, berg och hav på världskartan.',
    fel1: 'Inte rätt prick. Tänk på vilken världsdel platsen ligger i.',
    markorer: [
      { id: 'sahara', namn: 'Sahara', bokstav: 'A', x: 0.5000, y: 0.4050 },
      { id: 'amazonas', namn: 'Amazonfloden', bokstav: 'B', x: 0.3333, y: 0.6268 },
      { id: 'nilen', namn: 'Nilen', bokstav: 'C', x: 0.5903, y: 0.5070 },
      { id: 'himalaya', namn: 'Himalaya', bokstav: 'D', x: 0.7361, y: 0.3944 },
      { id: 'stillahavet', namn: 'Stilla havet', bokstav: 'E', x: 0.1111, y: 0.5915, hav: true },
      { id: 'anderna', namn: 'Anderna', bokstav: 'F', x: 0.3056, y: 0.8030 }
    ],
    uppgifter: [
      { target: 'sahara',
        q: 'Sahara är världens största varma öken. Var ligger Sahara?',
        bra: 'Rätt! Sahara ligger i norra Afrika och är nästan lika stor som USA.',
        fel2: 'Sahara täcker norra Afrika, norr om ekvatorn.' },
      { target: 'amazonas',
        q: 'Amazonfloden rinner genom Sydamerika. Var ligger Amazonfloden?',
        bra: 'Rätt! Amazonfloden rinner genom norra Sydamerika, genom regnskogen.',
        fel2: 'Amazonfloden ligger i Sydamerika, nära ekvatorn.' },
      { target: 'nilen',
        q: 'Nilen är en lång flod i Afrika. Var rinner Nilen?',
        bra: 'Rätt! Nilen rinner norrut genom Egypten och mynnar i Medelhavet.',
        fel2: 'Nilen rinner genom nordöstra Afrika, norrut mot Medelhavet.' },
      { target: 'himalaya',
        q: 'Himalaya är en bergskedja med världens högsta berg. Var ligger Himalaya?',
        bra: 'Rätt! Himalaya ligger i Asien, norr om Indien och Nepal.',
        fel2: 'Himalaya ligger i södra Asien, norr om Indien.' },
      { target: 'stillahavet',
        q: 'Stilla havet är världens största hav. Var ligger Stilla havet?',
        bra: 'Rätt! Stilla havet ligger mellan Asien och Amerika.',
        fel2: 'Stilla havet är det stora havet till vänster på kartan, mellan Asien och Amerika.' }
    ]
  };

  var nivaer = [niva1, niva2, niva3];

  function fraga(u) { return u.q; }
  function bra(u) { return u.bra; }
  function fel1(nv) { return nv.fel1; }
  function fel2(u) { return u.fel2; }

  var FRASER = {
    start: 'Välkommen! Hitta platserna på kartan. Tryck på rätt prick.',
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer är klara! Du kan kartan!',
    saknasLjud: 'Ljudet är av. Du kan fortsätta tyst.'
  };

  G.KF = {
    nivaer: nivaer,
    fraga: fraga, bra: bra, fel1: fel1, fel2: fel2,
    FRASER: FRASER, FIGURER: 5, FARG: FARG
  };
})();
