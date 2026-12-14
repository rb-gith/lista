'use strict';

/* All the words in Lista, in English and Italian.
   a_… are the ready-made shop areas. */
const TEXT = {
  en: {
    title: 'Lista',
    menu: 'Menu',
    back: 'Back',
    addPlaceholder: 'Add something…',
    addBtn: 'Add',
    toBuy: '{} to buy',
    nothingToBuy: 'Nothing to buy',
    allBought: 'All bought!',
    emptyList: 'Write what you need in the box above. Each thing goes to its area by itself.',
    tapTip: 'Tap the circle when it’s in the trolley. Tap the name to open it.',
    clearBought: 'Clear {} bought',
    cleared: 'Bought items cleared',
    undo: 'Undo',
    movedTo: '{} → {}',
    change: 'Change',
    moveTitle: 'Where does “{}” go?',
    alreadyOn: '“{}” is already on the list',
    backOnList: '“{}” is back on the list',
    tick: 'Bought',
    openItem: 'Open {}',
    // Item page
    item: 'Item',
    cancel: 'Cancel',
    save: 'Save',
    name: 'Name',
    namePlaceholder: 'Milk',
    nameError: 'Write a name first',
    area: 'Area',
    note: 'Note',
    notePlaceholder: 'How many, which brand…',
    deleteItem: 'Delete item',
    deleted: '“{}” deleted',
    saved: 'Saved',
    saveFailed: "Couldn't save. Try again.",
    // Areas
    areas: 'Areas',
    areasNote: 'Put them in the order you walk through your shop. “Other” always stays last, for things Lista doesn’t know yet.',
    newArea: 'New area',
    renameArea: 'Rename area',
    areaName: 'Area name',
    areaPlaceholder: 'Pet food',
    areaError: 'Write a name first',
    moveUp: 'Move {} up',
    rename: 'Rename',
    deleteArea: 'Delete {}',
    confirmDeleteArea: 'Delete the area “{}”? Its {} items move to Other.',
    confirmDeleteAreaEmpty: 'Delete the area “{}”?',
    // Suggestions
    suggestions: 'Suggestions',
    suggestionsNote: 'Lista remembers what you’ve added before ({} things) to suggest it as you type, and where you moved things, to put them there next time.',
    forget: 'Forget suggestions',
    confirmForget: 'Forget every suggestion and every area Lista has learnt from you? Your list stays.',
    forgotten: 'Suggestions forgotten',
    // Menu
    language: 'Language',
    backup: 'Backup',
    backupNote: 'Your list lives only on this phone. Save a backup now and then, to keep it safe or move it to a new phone.',
    backupLast: 'Last backup: {}.',
    exportBackup: 'Save backup',
    importBackup: 'Restore backup',
    backupSaved: 'Backup saved',
    backupFailed: "Couldn't make the backup",
    notBackup: "This file isn't a Lista backup",
    confirmImport: 'Replace your list, areas and suggestions with the ones in this backup?',
    backupRestored: 'Backup restored',
    resetList: 'Delete my list',
    resetNote: "Deletes your list, your areas, your suggestions and what Lista has learnt, and starts again from scratch. This can't be undone: save a backup first.",
    confirmReset: "Delete everything and start again? This can't be undone.",
    resetDone: 'Started again',
    privacy: 'No account, no ads, nothing sent anywhere.',
    storageError: "This phone's storage can't be opened, so the list can't be saved. Check that the browser isn't in private mode.",
    madeBy: 'made by gionzana',
    coffee: '☕ buy me a coffee',
    moreApps: 'find more',
    moreAppsLink: 'apps by me',
    // Ready-made areas
    a_fruit: 'Fruit and veg',
    a_bakery: 'Bread and bakery',
    a_dairy: 'Dairy and eggs',
    a_meat: 'Meat and fish',
    a_pantry: 'Pantry',
    a_frozen: 'Frozen',
    a_drinks: 'Drinks',
    a_home: 'Home and cleaning',
    a_care: 'Personal care',
    a_other: 'Other',
  },
  it: {
    title: 'Lista',
    menu: 'Menu',
    back: 'Indietro',
    addPlaceholder: 'Aggiungi qualcosa…',
    addBtn: 'Aggiungi',
    toBuy: 'Da comprare: {}',
    nothingToBuy: 'Niente da comprare',
    allBought: 'Preso tutto!',
    emptyList: 'Scrivi qui sopra quello che ti serve. Ogni cosa va da sola nel suo reparto.',
    tapTip: 'Tocca il cerchio quando è nel carrello. Tocca il nome per aprirlo.',
    clearBought: 'Togli le {} comprate',
    cleared: 'Cose comprate tolte',
    undo: 'Annulla',
    movedTo: '{} → {}',
    change: 'Cambia',
    moveTitle: 'Dove va “{}”?',
    alreadyOn: '“{}” è già in lista',
    backOnList: '“{}” è di nuovo in lista',
    tick: 'Preso',
    openItem: 'Apri {}',
    item: 'Cosa',
    cancel: 'Annulla',
    save: 'Salva',
    name: 'Nome',
    namePlaceholder: 'Latte',
    nameError: 'Scrivi prima un nome',
    area: 'Reparto',
    note: 'Nota',
    notePlaceholder: 'Quanti, che marca…',
    deleteItem: 'Elimina',
    deleted: '“{}” eliminato',
    saved: 'Salvato',
    saveFailed: 'Non riesco a salvare. Riprova.',
    areas: 'Reparti',
    areasNote: 'Mettili nell’ordine in cui giri per il negozio. “Altro” resta sempre in fondo, per le cose che Lista non conosce ancora.',
    newArea: 'Nuovo reparto',
    renameArea: 'Rinomina reparto',
    areaName: 'Nome del reparto',
    areaPlaceholder: 'Animali',
    areaError: 'Scrivi prima un nome',
    moveUp: 'Sposta {} in alto',
    rename: 'Rinomina',
    deleteArea: 'Elimina {}',
    confirmDeleteArea: 'Eliminare il reparto “{}”? Le sue {} cose vanno in Altro.',
    confirmDeleteAreaEmpty: 'Eliminare il reparto “{}”?',
    suggestions: 'Suggerimenti',
    suggestionsNote: 'Lista ricorda quello che hai già aggiunto ({} cose) per suggerirlo mentre scrivi, e dove hai spostato le cose, per metterle lì la prossima volta.',
    forget: 'Dimentica i suggerimenti',
    confirmForget: 'Dimenticare tutti i suggerimenti e i reparti che Lista ha imparato da te? La lista resta.',
    forgotten: 'Suggerimenti dimenticati',
    language: 'Lingua',
    backup: 'Backup',
    backupNote: 'La lista resta solo su questo telefono. Ogni tanto salva un backup, per tenerla al sicuro o passarla a un nuovo telefono.',
    backupLast: 'Ultimo backup: {}.',
    exportBackup: 'Salva backup',
    importBackup: 'Ripristina backup',
    backupSaved: 'Backup salvato',
    backupFailed: 'Non riesco a fare il backup',
    notBackup: 'Questo file non è un backup di Lista',
    confirmImport: 'Sostituire la lista, i reparti e i suggerimenti con quelli del backup?',
    backupRestored: 'Backup ripristinato',
    resetList: 'Elimina la mia lista',
    resetNote: 'Elimina la lista, i reparti, i suggerimenti e quello che Lista ha imparato, e ricomincia da zero. Non si può annullare: salva prima un backup.',
    confirmReset: 'Eliminare tutto e ricominciare? Non si può annullare.',
    resetDone: 'Ricominciato da zero',
    privacy: 'Niente account, niente pubblicità, niente inviato da nessuna parte.',
    storageError: 'Non riesco ad aprire la memoria del telefono, quindi la lista non può essere salvata. Controlla che il browser non sia in navigazione privata.',
    madeBy: 'creata da gionzana',
    coffee: '☕ offrimi un caffè',
    moreApps: 'trova altre',
    moreAppsLink: 'mie app',
    a_fruit: 'Frutta e verdura',
    a_bakery: 'Pane e forno',
    a_dairy: 'Latticini e uova',
    a_meat: 'Carne e pesce',
    a_pantry: 'Dispensa',
    a_frozen: 'Surgelati',
    a_drinks: 'Bevande',
    a_home: 'Casa e pulizia',
    a_care: 'Cura della persona',
    a_other: 'Altro',
  },
};

/* Words Lista recognises, in both languages, and the area they go to.
   Plurals of most words are found by themselves; phrases are matched whole. */
const WORDS = {
  fruit: `fruit frutta apple mela banana arancia orange lemon limone lime pear pera grapes uva strawberry fragola
    kiwi peach pesca nectarine nettarina apricot albicocca plum prugna susina cherry ciliegia melon melone watermelon anguria
    cocomero avocado mango pineapple ananas berries blueberries mirtilli raspberries lamponi blackberries figs fichi
    clementine clementina mandarin mandarino grapefruit pompelmo pomegranate melograno dates datteri
    vegetables veg verdura verdure tomato tomatoes pomodoro pomodorini potato potatoes patata onion cipolla garlic aglio
    shallot scalogno carrot carota salad insalata lettuce lattuga rocket rucola spinach spinaci zucchini courgette zucchina
    aubergine eggplant melanzana peppers peperone cucumber cetriolo broccoli cauliflower cavolfiore cabbage cavolo
    kale verza mushrooms funghi celery sedano leek porro fennel finocchio asparagus asparagi
    fagiolini peas piselli pumpkin zucca beetroot barbabietola radish ravanelli radicchio
    artichoke carciofo herbs erbe basil basilico parsley prezzemolo coriander coriandolo mint menta rosemary rosmarino
    sage salvia thyme timo chives erba-cipollina ginger zenzero chilli peperoncino;
    green-beans; sweet-potato; patate-dolci; frutti-di-bosco; spring-onions; cherry-tomatoes; corn-on-the-cob`,
  bakery: `bread pane bun rolls panino baguette croissant cornetto brioche focaccia pita piadina tortillas wraps
    bagel muffin grissini breadsticks pancarre crackers cake torta crostata pastries pasticcini doughnut ciambella;
    sliced-bread; pan-carre; pizza-base; base-pizza`,
  dairy: `milk latte yogurt yoghurt cheese formaggio parmesan parmigiano grana mozzarella burrata ricotta mascarpone
    gorgonzola feta cheddar emmental gruyere fontina pecorino scamorza provola taleggio stracchino squacquerone
    butter burro cream panna eggs egg uova uovo kefir skyr quark margarine margarina philadelphia buttermilk;
    cream-cheese; cottage-cheese; sour-cream; panna-da-cucina; panna-montata`,
  meat: `meat carne chicken pollo beef manzo pork maiale ham prosciutto salami salame sausage salsiccia wurstel
    mince macinato bacon pancetta speck turkey tacchino veal vitello lamb agnello steak bistecca burger hamburger
    cutlets cotolette fettine meatballs polpette bresaola mortadella coppa affettati
    fish pesce salmon salmone cod merluzzo prawns shrimp gamberi gamberetti mussels cozze clams vongole
    branzino orata trout trota squid calamari seafood;
    sea-bass; minced-meat; cold-cuts; frutti-di-mare; petto-di-pollo; chicken-breast`,
  pantry: `pasta spaghetti penne fusilli rigatoni farfalle linguine tagliatelle lasagne gnocchi tortellini ravioli
    rice riso flour farina sugar zucchero salt sale pepe pepper oil olio vinegar aceto coffee caffe tea te tisana
    honey miele jam marmellata confettura nutella cereals cereali muesli granola oats avena biscuits cookies biscotti
    rusks chocolate cioccolato cioccolata cocoa cacao passata pelati sugo pesto ragu beans fagioli chickpeas ceci
    lentils lenticchie tuna tonno sardines sardine anchovies acciughe tins scatolette yeast lievito spices spezie
    oregano curry paprika cinnamon cannella nutmeg noce-moscata stock brodo dado mayonnaise maionese ketchup mustard senape
    nuts noci almonds mandorle hazelnuts nocciole peanuts arachidi pistachios pistacchi crisps chips patatine snacks
    olives olive capers capperi couscous quinoa polenta corn mais popcorn vanilla vaniglia breadcrumbs pangrattato
    cornflakes porridge syrup sciroppo;
    fette-biscottate; tomato-sauce; olive-oil; soy-sauce; salsa-di-soia; baking-powder; lievito-per-dolci; peanut-butter; tea-bags; bustine-di-te`,
  frozen: `frozen surgelati surgelato surgelata surgelate congelato congelati gelato gelati ghiaccio ice ghiaccioli;
    ice-cream; ice-lollies; fish-fingers; bastoncini-di-pesce; frozen-pizza; pizza-surgelata; frozen-peas`,
  drinks: `water acqua juice succo wine vino beer birra coke cola soda lemonade limonata aranciata tonic
    prosecco spumante champagne gin vodka whisky rum aperol campari chinotto gassosa kombucha smoothie;
    sparkling-water; still-water; acqua-frizzante; acqua-naturale; orange-juice; coca-cola; ginger-ale; red-wine; white-wine`,
  home: `detergent detersivo laundry bucato softener ammorbidente bleach candeggina tissues fazzoletti kleenex
    sponges spugne spugna foil alluminio stagnola batteries pile bulb lightbulb lampadina candles candele matches fiammiferi
    napkins tovaglioli gloves guanti sgrassatore anticalcare scottex dishwasher lavastoviglie lavatrice
    bags sacchetti sacchi cleaner;
    washing-up-liquid; dish-soap; washing-powder; toilet-paper; carta-igienica; kitchen-roll; paper-towels;
    carta-da-cucina; carta-forno; baking-paper; cling-film; pellicola; bin-bags; rubbish-bags; sacchi-spazzatura;
    dishwasher-tablets; pastiglie-lavastoviglie; light-bulb; cat-food; dog-food; crocchette; lettiera; cat-litter`,
  care: `soap sapone shampoo conditioner balsamo bagnoschiuma toothpaste dentifricio toothbrush spazzolino
    deodorant deodorante razor rasoio razors lamette tampons tamponi assorbenti pads plasters cerotti medicine medicine
    paracetamol aspirin aspirina tachipirina ibuprofen vitamins vitamine nappies diapers pannolini wipes salviette
    salviettine makeup trucco mascara lipstick rossetto mouthwash collutorio lotion crema sunscreen cotone;
    shower-gel; body-wash; shaving-cream; schiuma-da-barba; cotton-wool; cotton-buds; cotton-fioc; hand-cream;
    crema-mani; crema-solare; sun-cream; face-cream; dental-floss; filo-interdentale; sanitary-pads; body-lotion`,
};
