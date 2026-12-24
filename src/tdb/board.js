// TDB-EQ21. X right, Y down as seen from the components. Dimensions in mm.
// Registration against the ARES screenshot (1192 × 745), DDF pp. 7–9.
export const pcb = { width: 100, height: 60 };
export const mm = (x, y) => [(x - 107) / 10.14, (y - 98) / (608 / 60)];
export const lamps = [
  { key: "hot", y: 20, color: "#ff5241", name: "Rouge" },
  { key: "warm", y: 30, color: "#51e49f", name: "Vert" },
  { key: "cold", y: 40, color: "#54aaff", name: "Bleu" },
];
export const circuits = [
  { name: "Sonde", ref: "U3 · LM35DZ", point: [8, 36, 1],
    title: "Convertir la chaleur",
    text: "Le capteur dépasse du bord gauche. Chaque degré supplémentaire ajoute 10 mV à la tension envoyée aux deux comparateurs." },
  { name: "Seuils", ref: "R11 · R12 · R13 · R2 · R3", point: [30, 34, 1],
    title: "Fixer deux repères",
    text: "Cinq résistances en série divisent le 5 V. Deux points du montage fournissent les références de 360 et 390 mV." },
  { name: "Logique", ref: "U1 · MCP6002 / U2 · 74HC02", point: [52, 49, 1],
    title: "Déduire le tiède",
    text: "U1 compare la tension de la sonde aux deux seuils. Si aucune des deux limites n’est franchie, la porte NOR de U2 commande le vert." },
  { name: "Voyants", ref: "R4 à R6 · D1 à D3", point: [82, 49, 1],
    title: "Rendre le résultat visible",
    text: "Changez la température pour suivre la piste de chaque voyant allumé. Une résistance en série limite le courant dans chaque LED." },
  { name: "Énergie", ref: "J1 · SW1 · U6 · C1 · C2", point: [65, 12, 1],
    title: "Stabiliser la tension",
    text: "La batterie LiPo 2S alimente la carte par J1 et l’interrupteur. Le régulateur LM78L05 fournit le 5 V nécessaire au pont et aux circuits." },
];

// Selected signal paths retraced on the routing screenshot, grouped by function.
// Each pair is [component side, solder side]. The actual masks remain underneath.
// Nets on the two layers meet at the same via coordinates. Keep the two
// ends of each resistor separate. Only selected signals are highlighted.
const sensor = "M218 382H305L328 359H550L567 342L620 395H644";
const blue = "M644 418L665 439V521H700";
const red = "M567 394H599L607 402V525L626 544H700 M641 523V543";
const green = "M700 491V462L707 455";
export const outputs = [
  ["M641 523V488L711 418H752L867 301", red+" M970 301H1039"],
  ["M707 455H773L825 402H867", green+" M970 402H1039"],
  ["M665 521V650L687 672H790L810 651V561L867 504", blue+" M970 504H1039"],
];
export const traces = [
  ["", sensor],
  ["M340 514H360L560 314H664L670 320",
    "M301 281V262L290 251 M393 251H370L340 281 M340 410V382H553L567 369 M340 514V545 M644 369L670 343V320"],
  ["", [blue,red,green].join(" ")],
  [0,1].map(side=>outputs.map(path=>path[side]).join(" ")),
  ["M506 191L607 293H675L711 328V383L627 468H516",
    "M725 159H857L883 133H923V191 M949 159V222L926 245H654L624 215H582L558 191 M506 191L472 156H401 M401 156L372 185H324L228 281H198 M516 468H540L567 441V418 M711 383V425L776 490"],
];
export const formatTemp = mv => (mv / 10).toFixed(1).replace(".", ",") + " °C";
