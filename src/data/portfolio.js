export const navItems = [
  { label: "Accueil", href: "#accueil" },
  { label: "À propos", href: "#apropos" },
  { label: "Compétences", href: "#competences" },
  { label: "Projets", href: "#projets" },
  { label: "Expériences", href: "#experiences" },
  { label: "Contact", href: "#contact" },
];

export const competencyFamilies = [
  {
    id: "concevoir",
    title: "Concevoir",
    code: "C",
    level: 2,
    objective: "Concevoir un système en fiabilisant les solutions proposées.",
    description: "Pour le Mini-Sumo, j’ai comparé les capteurs et conçu la carte avec Darren, du schéma électrique au routage sous KiCad.",
    competencies: [
      {
        code: "C.1",
        title: "Traduire un besoin en fonctions",
        label: "Je distingue le fonctionnement attendu en conduite normale et la réaction prévue en cas de perte du signal.",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          sectionTitle: "Conception de la solution",
          action: "Voir les deux cartes du kart",
          explanation: "Avec Adam, j’ai travaillé sur l’électronique du récepteur et le programme de l’émetteur. Le kart doit suivre les ordres du pilote, mais aussi couper la propulsion si la liaison infrarouge est interrompue. Dans ce cas, le récepteur ramène la commande de propulsion à 1 ms et le servomoteur conserve son angle.",
          image: {
            src: "/kah/essais/recepteur.jpg",
            alt: "Carte du récepteur embarqué sur le kart à hélice",
            caption: "Récepteur du kart · Équipe 21",
            photo: true,
          },
        },
        related: { projectTitle: "Projet Kart à Hélice", anchor: "banc", action: "Simuler une perte de signal" },
      },
      {
        code: "C.2",
        title: "Dimensionner un circuit",
        label: "Je passe des seuils de température aux valeurs de résistances, puis je vérifie le montage en simulation.",
        evidence: {
          projectTitle: "Projet Thermomètre de bain",
          sectionTitle: "Dimensionnement",
          action: "Faire varier la tension de la sonde",
          explanation: "Pour fixer les seuils à 36 et 39 °C, notre équipe devait créer deux tensions de référence. Dans le pont diviseur, nous avons obtenu les 46,1 kΩ nécessaires sur une branche en associant 43 kΩ, 3 kΩ et 100 Ω en série. La simulation sous ISIS donne bien 360 et 390 mV.",
          image: {
            src: "/tdb/tdb-seuils-isis.png",
            alt: "Pont de résistances simulé sous ISIS avec deux voltmètres aux points de référence",
            caption: "Pont de résistances · Dossier de conception, p. 22",
          },
        },
        related: { projectTitle: "Projet Thermomètre de bain", anchor: "dossier", action: "Comparer avec les relevés en étuve" },
      },
      {
        code: "C.3",
        title: "Concevoir et router une carte",
        label: "Avec Darren, j’ai dessiné le schéma électrique du Mini-Sumo sous KiCad, placé les composants et routé les pistes.",
        evidence: {
          projectTitle: "Robot Mini-Sumo",
          sectionTitle: "Carte",
          action: "Explorer la carte et ses pistes",
          explanation: "Dans notre équipe de cinq, j’ai aussi participé au dimensionnement de certains composants. Pour comparer les capteurs Sharp, j’ai examiné leur portée et leurs limites à courte distance. Le modèle retenu couvre les 40 cm demandés, mais en dessous de 10 cm la mesure devient ambiguë.",
          image: {
            src: "/rms/schema.png",
            alt: "Schéma électrique de la carte d’extension du Mini-Sumo sous KiCad",
            caption: "Carte d’extension Arduino UNO · Équipe 32 · V2.2",
          },
        },
        related: { projectTitle: "Robot Mini-Sumo", anchor: "contribution", action: "Voir ma contribution avec Darren" },
      },
      {
        code: "C.4",
        title: "Préparer la fabrication",
        label: "Je relie les repères du schéma aux plans d’implantation et de perçage pour repérer les risques au montage.",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          sectionTitle: "Vérification et conformité",
          action: "Voir l’écart relevé sur le prototype",
          explanation: "Avec Adam et Matteo, j’ai préparé le dossier de fabrication du récepteur. Sur le prototype, l’équipe a relevé un trou de fixation trop proche de la découpe, à 4,94 mm du bord. La carte se montait malgré cet écart. J’en retiens qu’il faut vérifier la position des perçages par rapport au contour avant la fabrication.",
          image: {
            src: "/kah/cartes/implantation-recepteur.png",
            alt: "Dessin d’implantation des composants du récepteur avec leurs repères",
            caption: "Plan d’implantation du récepteur · Les Héliboss",
          },
        },
        related: { projectTitle: "Projet Kart à Hélice", anchor: "visuels", action: "Consulter les plans de fabrication" },
      },
    ],
  },
  {
    id: "verifier",
    title: "Vérifier",
    code: "V",
    level: 2,
    objective: "Mettre en place un protocole de tests pour valider le fonctionnement d’un système.",
    description: "Je définis le critère de réussite avant l’essai. Je compare ensuite les mesures à ce critère et je signale les écarts.",
    competencies: [
      {
        code: "V.1",
        title: "Élaborer une procédure d’essais",
        label: "Je précise ce qu’il faut mesurer, où placer les curseurs et quel écart accepter.",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          sectionTitle: "Vérification et conformité",
          action: "Lire la mesure à l’oscilloscope",
          explanation: "Avec Adam, j’ai rédigé le protocole de mesure de la période des trames infrarouges. À l’oscilloscope, nous avons relevé 110 ms entre les débuts de deux trames. La consigne de 108 ms à ±10 % autorisait de 97,2 à 118,8 ms. Ce critère fait partie des 22 exigences sur 24 que l’équipe a validées.",
          image: {
            src: "/kah/essais/periode.png",
            alt: "Curseurs de l’oscilloscope espacés de 110 ms sur deux trames successives",
            caption: "Trames du kart · Dossier de vérification, p. 69–70",
          },
        },
        related: { projectTitle: "Projet Kart à Hélice", anchor: "documentation", action: "Consulter le dossier de vérification" },
      },
      {
        code: "V.2",
        title: "Corriger un défaut en simulation",
        label: "Je reproduis le défaut, j’en isole la cause et je rejoue le même cas après correction.",
        evidence: {
          projectTitle: "Projet Thermomètre de bain",
          sectionTitle: "Vérification et corrections",
          action: "Revoir le défaut à 37 °C",
          explanation: "À 37 °C, la simulation allumait le voyant rouge. Les entrées du comparateur chaud étaient inversées. Après les avoir corrigées, nous avons remplacé la logique NAND par une porte NOR. En rejouant le test à 370 mV, nous avons obtenu deux sorties à zéro et le voyant vert attendu.",
          image: {
            src: "/tdb/tdb-simulation-tiede.png",
            alt: "Schéma simulé du thermomètre avec le voyant vert actif pour l’état tiède",
            caption: "État tiède après correction · Simulation ISIS",
          },
        },
        related: { projectTitle: "Projet Thermomètre de bain", anchor: "dossier", action: "Comparer avec les essais en étuve" },
      },
      {
        code: "V.3",
        title: "Interpréter des mesures",
        label: "Je vérifie si le seuil choisi sépare les deux surfaces dans les conditions de l’essai.",
        evidence: {
          projectTitle: "Robot Mini-Sumo",
          sectionTitle: "Essais",
          anchor: "contraste",
          action: "Voir les mesures sur le banc",
          explanation: "Sur la maquette, l’équipe a relevé les valeurs des capteurs CNY70 entre 2 et 4 mm du sol. Le seuil de 800 se situe entre le maximum sur blanc et le minimum sur noir. Ces mesures permettent de distinguer la bordure de la piste sous l’éclairage testé.",
          table: {
            caption: "Conversion sur 10 bits · Dossier de conception, p. 18",
            columns: ["Surface", "Codes relevés"],
            rows: [
              ["Blanc", "460 à 600"],
              ["Noir", "986 à 1 023"],
            ],
          },
        },
        related: { projectTitle: "Robot Mini-Sumo", anchor: "combat", action: "Voir les combats du tournoi" },
      },
    ],
  },
  {
    id: "maintenir",
    title: "Maintenir",
    code: "M",
    level: 1,
    objective: "Intervenir sur un système pour effectuer une opération de maintenance.",
    description: "En TP, nous avons localisé une panne sur un additionneur simulé, puis vérifié la correction sur les 16 combinaisons d’entrée.",
    competencies: [
      {
        code: "M.1",
        title: "Localiser une panne simulée",
        label: "Je compare les résultats à une référence pour identifier le bloc en cause.",
        lab: {
          title: "Additionneur 2 bits",
          context: "TP de maintenance · Simulation",
          explanation: "Sur 16 additions, 12 donnaient un résultat supérieur de 2 à la valeur attendue. Cet écart correspond au poids de la retenue du premier bit. En testant le bloc qui la calcule, nous avons isolé la porte NAND015. Même avec ses deux entrées à 1, sa sortie restait à 1.",
          table: {
            caption: "Sortie de la porte NAND015 · TP du 14 octobre 2026",
            columns: ["Entrées", "00", "01", "10", "11"],
            rows: [
              ["Attendu", "1", "1", "1", "0"],
              ["En panne", "1", "1", "1", "1"],
            ],
          },
        },
      },
      {
        code: "M.2",
        title: "Vérifier et consigner la correction",
        label: "Je conserve les mêmes entrées avant et après l’intervention pour vérifier son effet.",
        lab: {
          title: "Remplacement d’une porte logique",
          context: "Même TP · Simulation",
          explanation: "Après avoir remplacé la porte dans le modèle, nous avons rejoué les 16 additions. Les 16 résultats correspondaient à la référence. Dans le compte rendu, nous avons consigné le scénario et le chemin du composant pour que le test soit reproductible.",
          steps: [
            "Copier le modèle et conserver le scénario 956.",
            "Dans FullAdder0, ouvrir HalfAdder1 et remplacer NAND015 par NAND_OK en gardant les connexions.",
            "Relancer les 16 additions et comparer chaque résultat à la référence enregistrée.",
          ],
        },
        related: { projectTitle: "Robot Mini-Sumo", anchor: "sim04", action: "Autre cas de dépannage · Mini-Sumo" },
      },
    ],
  },
  {
    id: "installer",
    title: "Installer",
    code: "I",
    context: "Spécialité EME",
    level: 1,
    objective: "Procéder à une installation ou à une mise en service en suivant un protocole.",
    description: "En TP d’énergie, j’ai participé avec mon binôme à la mise en service d’un moteur asynchrone triphasé sur banc.",
    competencies: [
      {
        code: "I.2.1",
        title: "Préparer la mise en service",
        label: "Avant le démarrage, je repère les caractéristiques du moteur sur sa plaque signalétique.",
        lab: {
          title: "Moteur asynchrone triphasé",
          context: "TP d’énergie · Banc moteur",
          explanation: "Avec mon binôme, j’ai relevé les indications de la plaque pour étudier le couplage adapté au réseau du banc. Le TP portait sur un démarrage direct à 50 Hz.",
          steps: [
            "Relever les indications de la plaque du moteur.",
            "Les comparer aux caractéristiques du réseau du banc.",
            "Identifier le couplage adapté.",
          ],
        },
        related: { projectTitle: "Projet Thermomètre de bain", anchor: "visuels", action: "Autre exemple · Contrôle des pistes avant mise sous tension" },
      },
      {
        code: "I.2.2",
        title: "Contrôler le moteur en charge",
        label: "Après le démarrage à vide, je suis l’évolution de la vitesse et du courant quand la charge augmente.",
        lab: {
          title: "Du fonctionnement à vide à l’essai en charge",
          context: "Même TP · Démarrage direct",
          explanation: "Nous avons augmenté la charge avec le frein à poudre. Entre l’essai à vide et celui à 1,5 kW, le courant est passé de 1,55 à 2,80 A. Sur le même intervalle, la vitesse a légèrement diminué, de 1 467 à 1 427 tr/min.",
          table: {
            caption: "Démarrage direct à 50 Hz · TP du 18 novembre 2026",
            columns: ["Charge", "Vitesse", "Courant"],
            rows: [
              ["À vide", "1 467 tr/min", "1,55 A"],
              ["600 W", "1 451 tr/min", "1,84 A"],
              ["1 500 W", "1 427 tr/min", "2,80 A"],
            ],
          },
        },
      },
    ],
  },
  {
    id: "manager",
    title: "Manager",
    code: "G",
    context: "En complément",
    description: "En projet, j’apprends à répartir les tâches et à suivre un budget. Mon emploi étudiant chez Burger King me demande aussi de travailler en équipe en période de forte affluence.",
    competencies: [
      {
        code: "G.1",
        title: "Se répartir le travail en équipe",
        label: "Dans l’équipe de six des Héliboss, chaque groupe s’occupait de l’électronique d’une carte et du logiciel de l’autre.",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          sectionTitle: "Apports du projet",
          action: "Voir la répartition des tâches",
          explanation: "Adam et moi avons conçu l’électronique du récepteur et programmé l’émetteur. Avec Matteo, nous avons aussi préparé le dossier de fabrication du récepteur. Nous y avons repris les repères du schéma sur le plan d’implantation pour faciliter le montage.",
          image: {
            src: "/kah/essais/recepteur.jpg",
            alt: "Carte électronique du récepteur du kart",
            caption: "Carte du récepteur · Les Héliboss",
            photo: true,
          },
        },
        related: { projectTitle: "Projet Kart à Hélice", anchor: "documentation", action: "Consulter le dossier de fabrication" },
      },
      {
        code: "G.2",
        title: "Suivre un budget et un délai",
        label: "Je compare le coût estimé au budget disponible et le temps de réalisation au délai prévu.",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          sectionTitle: "Apports du projet",
          action: "Voir le bilan de l’équipe",
          explanation: "Pour le kart et sa télécommande, notre estimation laissait une marge de 64,42 € TTC. Le dossier de vérification indique 58 heures de réalisation, dans le délai prévu. Dans un autre contexte, à la Caisse des Dépôts, j’ai analysé les écarts entre cotisations déclarées et versées.",
          table: {
            caption: "Les Héliboss · Équipe 21",
            columns: ["Budget TTC", "Montant"],
            rows: [
              ["Plafond", "160,00 €"],
              ["Coût estimé", "95,58 €"],
              ["Marge prévue", "64,42 €"],
            ],
          },
        },
      },
      {
        code: "G.3",
        title: "Organiser le réemploi des cartes",
        label: "Sur WALL·E, encore en cours, nous avons préparé l’habillage à partir du matériel disponible.",
        evidence: {
          projectTitle: "Robot WALL·E",
          sectionTitle: "Habillage",
          action: "Voir le passage du gabarit au robot",
          explanation: "Avec Simon, j’ai trié 80 cartes électroniques de récupération en huit familles. Nous avons préparé leur disposition sur un carton à taille réelle. Quand le bras s’est décollé, ce gabarit nous a permis de reprendre le montage en conservant toutes les découpes.",
          image: {
            src: "/walle/chenille.jpg",
            alt: "Circuits imprimés de récupération collés sur le flanc autour de la chenille décorative",
            caption: "Le flanc et la chenille terminés · Atelier GEII",
            position: "center 61%",
            photo: true,
          },
        },
      },
      {
        code: "G.4",
        title: "Mener un projet en autonomie",
        label: "En trois jours, j’ai réalisé seul le montage et la programmation en C++ d’un jeu sur écran tactile.",
        evidence: {
          projectTitle: "Projet Arduino",
          sectionTitle: "Programmation",
          action: "Voir la conversion dans le programme",
          explanation: "Les axes du capteur et de l’écran étaient croisés. J’ai d’abord affiché les valeurs brutes dans le moniteur série, puis utilisé map() pour les convertir en pixels. J’ai rassemblé des photos des essais et des extraits de code dans mon compte rendu.",
          image: {
            src: "/v2/arduino/reussite.jpg",
            alt: "Écran du prototype Arduino passé au vert au dixième point",
            caption: "Piano Tiles · Prototype réalisé en BUT 1",
            photo: true,
          },
        },
        related: { projectTitle: "Projet Arduino", anchor: "dossier", action: "Retrouver le compte rendu et le code" },
      },
    ],
  },
];

export const projects = [
  {
    title: "Projet Kart à Hélice",
    category: "SAE S2",
    description:
      "Conception d'un kart miniature télécommandé par infrarouge, de l'analyse du besoin jusqu'à la vérification des choix techniques.",
    metrics: ["Liaison NEC", "Émetteur / récepteur", "Commande PWM"],
    detail: {
      subtitle: "Kart à Hélice télécommandé",
      summary:
        "Projet de semestre autour d'un kart miniature propulsé par une hélice et piloté à distance. L'objectif était de partir d'un cahier des charges client, de concevoir une solution complète, puis de justifier les choix techniques avant la phase de fabrication et de vérification.",
      heroVisual: {
        src: "/kah/kah-recepteur-architecture-electronique-1.png",
        alt: "Architecture électronique du récepteur du kart à hélice",
        caption:
          "Architecture électronique du récepteur : acquisition infrarouge, traitement, énergie et actionneurs.",
      },
      facts: [
        { label: "Cadre", value: "SAE S2 - BUT GEII" },
        { label: "Équipe", value: "Les HeliBoss - EQ21" },
        { label: "Durée", value: "Semestre 2" },
        { label: "Contrainte", value: "Prototype sous 160 euros TTC" },
      ],
      overview: [
        "Le produit vise un usage en intérieur, avec une mécanique et une motorisation adaptées au modèle réduit. La communication entre la télécommande et le kart repose sur une liaison infrarouge au protocole NEC.",
        "Le système est composé de deux parties : un émetteur qui lit les commandes utilisateur, encode les données et envoie les trames IR ; un récepteur embarqué qui décode ces trames, vérifie leur validité et commande les actionneurs du kart.",
      ],
      visuals: [
        {
          src: "/kah/kah-emetteur-plan-1.png",
          alt: "Plan mécanique de la carte émetteur",
          caption: "Plan de la carte émetteur",
        },
        {
          src: "/kah/kah-recepteur-algorigramme-1.png",
          alt: "Algorigramme de traitement du récepteur",
          caption: "Logique de traitement du récepteur",
        },
        {
          src: "/kah/kah-recepteur-schema-detaille-1.jpg",
          alt: "Schéma électrique détaillé du récepteur",
          caption: "Schéma électrique final du récepteur",
        },
      ],
      competencies: [
        {
          code: "C.1",
          family: "Concevoir",
          label:
            "Traduire le cahier des charges en fonctions à tester.",
        },
        {
          code: "C.2",
          family: "Concevoir",
          label: "Choisir les composants du récepteur.",
        },
        {
          code: "C.3",
          family: "Concevoir",
          label:
            "Concevoir le schéma du récepteur et préparer son implantation.",
        },
        {
          code: "C.4",
          family: "Concevoir",
          label: "Préparer les plans de fabrication du récepteur.",
        },
        {
          code: "V.1",
          family: "Vérifier",
          label: "Vérifier la période des trames infrarouges.",
        },
        {
          code: "G.1",
          family: "Manager",
          label: "Partager les tâches et préparer le dossier de fabrication.",
        },
        {
          code: "G.2",
          family: "Manager",
          label: "Comparer le coût estimé et le délai aux objectifs du projet.",
        },
      ],
      documents: [
        {
          title: "Cahier des charges",
          type: "CDC",
          description:
            "Document client de référence : objectifs du produit, exigences et critères de vérification.",
          href: "/kah/docs/kah-cdc.pdf",
          filename: "KAH_CDC_V2-2.pdf",
        },
        {
          title: "Dossier de conception",
          type: "DDC",
          description:
            "Dossier technique du projet : architecture, choix de composants, dimensionnements et conformité.",
          href: "/kah/docs/kah-ddc.pdf",
          filename: "KAH_DDC_EQ21-4.pdf",
        },
      ],
      sections: [
        {
          title: "Analyse du besoin",
          body:
            "Le projet a commencé par l'analyse du cahier des charges : comprendre les fonctions attendues, les contraintes de coût, de délai, d'autonomie et de sécurité, puis organiser le système en blocs simples à expliquer.",
          competencies: ["C.1", "G.1"],
          items: [
            "Kart miniature destiné à un usage intérieur.",
            "Transmission infrarouge au protocole NEC entre l'émetteur et le récepteur.",
            "Contraintes principales : autonomie, sécurité en perte de signal, budget et dimensions.",
          ],
        },
        {
          title: "Conception de la solution",
          body:
            "La solution a été construite autour d'un couple émetteur / récepteur. L'émetteur récupère les ordres utilisateur, le récepteur les décode puis commande le moteur, la direction et le klaxon.",
          image: {
            src: "/kah/kah-emetteur-plan-1.png",
            alt: "Plan de la carte émetteur",
            caption: "Exemple de conception : placement des composants sur la carte émetteur.",
          },
          competencies: ["C.2", "C.3"],
          items: [
            "Télécommande avec potentiomètres pour la vitesse et la direction, bouton de klaxon et LEDs infrarouges.",
            "Récepteur autour d'un ATmega328P, d'un capteur TSOP4438, d'un ESC, d'un servomoteur et d'indicateurs lumineux.",
            "Choix justifiés avec les datasheets, les contraintes électriques, l'ergonomie et le coût.",
          ],
        },
        {
          title: "Traitement embarqué",
          body:
            "La partie informatique embarquée transforme les actions de l'utilisateur en données exploitables. La puissance moteur est codée sur 3 bits, la direction sur 5 bits, puis les informations sont envoyées dans une trame NEC.",
          image: {
            src: "/kah/kah-recepteur-algorigramme-1.png",
            alt: "Algorigramme du récepteur",
            caption: "Algorigramme du récepteur : validation de trame, contrôle équipe, sécurité et actionneurs.",
          },
          competencies: ["C.2", "C.3"],
          items: [
            "Décodage de la trame NEC et vérification de l'adresse de l'équipe.",
            "Génération des signaux PWM pour le contrôleur brushless et le servomoteur.",
            "Mise en sécurité automatique : moteur à zéro si la trame est absente ou invalide.",
          ],
        },
        {
          title: "Vérification et conformité",
          body:
            "La vérification a consisté à relier les exigences client aux preuves attendues : analyse documentaire, calculs, simulations, mesures et essais. L'objectif était de montrer que chaque choix technique répondait bien au cahier des charges.",
          image: {
            src: "/kah/kah-recepteur-schema-detaille-1.jpg",
            alt: "Schéma électrique détaillé du récepteur",
            caption: "Schéma détaillé utilisé comme base pour la fabrication et la vérification.",
          },
          competencies: ["V.1", "C.4"],
          items: [
            "Vérification des dimensions des cartes et de l'intégration mécanique dans le châssis.",
            "Contrôle des contraintes temporelles du protocole NEC et des signaux PWM.",
            "Matrice de conformité pour suivre les exigences émetteur, récepteur, coût et délai.",
          ],
        },
        {
          title: "Apports du projet",
          body:
            "Ce projet m'a surtout fait travailler sur une démarche complète : partir d'un besoin client, proposer une architecture, dimensionner une solution, la documenter et prouver qu'elle respecte les exigences.",
          competencies: ["C.4", "G.1", "G.2"],
          items: [
            "Électronique : lecture de datasheets, choix de composants, schémas et dimensionnement.",
            "Informatique embarquée : acquisition, codage de données, protocole NEC, PWM et sécurité logicielle.",
            "Gestion de projet : répartition des tâches, suivi du budget, planning et rédaction d'un dossier de conception.",
          ],
        },
      ],
    },
  },
  {
    title: "Projet Thermomètre de bain",
    category: "SAE S1",
    description:
      "Conception d'un thermomètre de bain pour bébé capable d'indiquer si l'eau est trop froide, correcte ou trop chaude.",
    metrics: ["Capteur LM35DZ", "Seuils 36 et 39 °C", "Budget < 20 €"],
    detail: {
      subtitle: "Thermomètre de bain pour bébé",
      summary:
        "Projet de SAE S1 centré sur la conception d'une carte électronique simple et lisible : mesurer la température de l'eau, comparer cette mesure à deux seuils, puis afficher l'état de l'eau avec trois voyants lumineux.",
      heroVisual: {
        src: "/tdb/tdb-architecture.png",
        alt: "Architecture fonctionnelle du thermomètre de bain",
        caption:
          "Architecture fonctionnelle du produit : acquisition de température, traitement logique, énergie et affichage par LEDs.",
      },
      facts: [
        { label: "Cadre", value: "SAE S1 - BUT GEII" },
        { label: "Équipe", value: "EQ21" },
        { label: "Durée", value: "40 h de développement" },
        { label: "Contrainte", value: "Prototype sous 20 euros TTC" },
      ],
      overview: [
        "Le besoin client était de développer un accessoire de bain pour bébé, peu coûteux, autonome et capable d'indiquer rapidement si l'eau est trop froide, adaptée ou trop chaude.",
        "La solution repose sur une chaîne électronique complète : un capteur LM35DZ mesure la température, un pont diviseur génère les seuils de référence, deux comparateurs et une porte logique déterminent l'état de l'eau, puis trois LEDs donnent l'information à l'utilisateur.",
      ],
      visuals: [
        {
          src: "/tdb/tdb-schema-final.png",
          alt: "Schéma électrique final du thermomètre de bain",
          caption: "Schéma électrique final",
        },
        {
          src: "/tdb/tdb-routage.png",
          alt: "Routage de la carte thermomètre de bain",
          caption: "Routage de la carte",
        },
        {
          src: "/tdb/tdb-simulation-tiede.png",
          alt: "Simulation de l'état eau tiède du thermomètre de bain",
          caption: "Simulation d'un état de température",
        },
      ],
      competencies: [
        {
          code: "C.1",
          family: "Concevoir",
          label:
            "Traduire le cahier des charges en fonctions à tester.",
        },
        {
          code: "C.2",
          family: "Concevoir",
          label: "Dimensionner le pont de résistances.",
        },
        {
          code: "C.3",
          family: "Concevoir",
          label:
            "Router les deux faces de la carte sous ARES.",
        },
        {
          code: "C.4",
          family: "Concevoir",
          label: "Préparer les plans d’implantation et de perçage.",
        },
        {
          code: "V.1",
          family: "Vérifier",
          label: "Comparer les seuils relevés en étuve aux valeurs attendues.",
        },
        {
          code: "V.2",
          family: "Vérifier",
          label: "Identifier et corriger les non-conformités observées en simulation.",
        },
        {
          code: "G.1",
          family: "Manager",
          label: "Travailler à quatre sur les différentes étapes du projet.",
        },
        {
          code: "G.2",
          family: "Manager",
          label: "Estimer le coût des composants.",
        },
      ],
      documents: [
        {
          title: "Cahier des charges",
          type: "CDC",
          description:
            "Document client : besoin, exigences de température, autonomie, coût et méthodes de vérification.",
          href: "/tdb/docs/tdb-cdc.pdf",
          filename: "TDB_CDC_V1.pdf",
        },
        {
          title: "Dossier de conception",
          type: "DDC",
          description:
            "Dossier technique : architecture, choix de composants, calculs de seuils, simulations et matrice de conformité.",
          href: "/tdb/docs/tdb-ddc.pdf",
          filename: "TDB_DDC_EQ21.pdf",
        },
      ],
      sections: [
        {
          title: "Analyse du besoin",
          body:
            "Le projet part d'un cahier des charges client pour un thermomètre de bain destiné aux nouveau-nés. Le produit doit détecter une eau trop froide, correcte ou trop chaude, tout en restant autonome, simple à utiliser et peu coûteux.",
          competencies: ["C.1", "G.1"],
          items: [
            "Eau froide si la température est inférieure à 36 °C.",
            "Eau chaude si la température est supérieure à 39 °C.",
            "Autonomie minimale de 24 h avec un accumulateur LiPo 2S.",
          ],
        },
        {
          title: "Conception de la solution",
          body:
            "La conception a été organisée en blocs fonctionnels. Le capteur LM35DZ convertit la température en tension, le pont diviseur fixe les deux seuils, puis les comparateurs et la logique déterminent quel voyant doit s'allumer.",
          image: {
            src: "/tdb/tdb-schema-final.png",
            alt: "Schéma électrique final du thermomètre de bain",
            caption: "Schéma final : acquisition, traitement, énergie et action.",
          },
          competencies: ["C.2", "C.3"],
          items: [
            "Capteur LM35DZ choisi pour sa plage de mesure compatible avec le besoin.",
            "Seuils convertis en tensions : 360 mV pour 36 °C et 390 mV pour 39 °C.",
            "Trois LEDs indiquent directement l'état de l'eau : bleu, vert ou rouge.",
          ],
        },
        {
          title: "Dimensionnement",
          body:
            "La partie détaillée a permis de justifier les valeurs retenues. Les résistances du pont diviseur ont été calculées puis normalisées, les résistances des LEDs ont été ajustées pour respecter l'intensité lumineuse demandée, et l'alimentation a été dimensionnée pour tenir l'autonomie.",
          image: {
            src: "/tdb/tdb-nomenclature.png",
            alt: "Nomenclature des composants du thermomètre de bain",
            caption: "Nomenclature utilisée pour suivre les composants et le coût.",
          },
          competencies: ["C.3", "G.2"],
          items: [
            "Courant total estimé à 7,382 mA dans le cas le plus défavorable.",
            "Capacité minimale calculée à environ 213 mAh avec marge de sécurité.",
            "Choix d'un accumulateur LiPo 2S de 350 mAh pour respecter l'autonomie au plus faible coût.",
          ],
        },
        {
          title: "Vérification et corrections",
          body:
            "Les simulations ont servi à vérifier que les états froid, tiède et chaud étaient bien détectés. Une erreur d'inversion sur les entrées des comparateurs a été identifiée, puis corrigée, et la logique NAND initiale a été remplacée par une porte NOR plus simple à exploiter.",
          image: {
            src: "/tdb/tdb-simulation-tiede.png",
            alt: "Simulation de l'état eau tiède",
            caption: "Simulation de vérification : détection de l'état eau tiède.",
          },
          competencies: ["V.1", "V.2", "C.4"],
          items: [
            "Vérification des seuils de comparaison autour de 36 °C et 39 °C.",
            "Correction de la logique de traitement après observation en simulation.",
            "Matrice de conformité pour relier les exigences du CDC aux preuves du DDC.",
          ],
        },
        {
          title: "Apports du projet",
          body:
            "Ce projet m'a permis de comprendre une première démarche de conception complète en électronique : lire un besoin client, transformer ce besoin en fonctions, dimensionner les composants, simuler le comportement et justifier les choix dans un dossier technique.",
          competencies: ["C.4", "G.1", "G.2"],
          items: [
            "Électronique analogique : capteur, pont diviseur, comparateurs et adaptation des seuils.",
            "Vérification : simulations, recherche d'erreurs et correction de non-conformités.",
            "Gestion de projet : coût des composants, respect du délai et rédaction documentaire.",
          ],
        },
      ],
    },
  },
  {
    title: "Projet Arduino",
    category: "Activité d’ouverture et de personnalisation · Semestre 2",
    description:
      "En trois jours, j’ai programmé un jeu tactile sur Arduino. Chaque appui sur la bonne case fait descendre les blocs et ajoute un point.",
    metrics: ["Arduino", "Écran TFT tactile", "C++"],
    detail: {
      summary:
        "J’ai réalisé ce projet seul en trois jours, du montage de l’écran tactile sur la carte Arduino à la programmation du jeu en C++. Pour reconnaître un appui sur la bonne case, j’ai dû convertir les mesures du capteur en pixels.",
      facts: [
        { label: "Cadre", value: "BUT 1 GEII · Semestre 2" },
        { label: "Durée", value: "3 jours" },
        { label: "Support", value: "Écran TFT · 240 × 320 px" },
        { label: "Programmation", value: "C++ · Arduino" },
      ],
      documents: [
        {
          title: "Compte rendu du projet Arduino",
          type: "Dossier",
          description: "PDF · 7 pages avec captures du code",
          href: "/arduino/docs/aop-arduino-piano-tiles.pdf",
        },
        {
          title: "Programme Arduino",
          type: "Code source",
          description: "INO · Transcrit depuis les pages 5 à 7",
          href: "/arduino/docs/PianoTiles.ino",
          filename: "PianoTiles.ino",
        },
      ],
      links: [
        {
          title: "Mon retour d’expérience",
          type: "Publication",
          description: "LinkedIn · Bilan des trois jours",
          href: "https://www.linkedin.com/feed/update/urn:li:activity:7449399751571251200/",
        },
      ],
      sections: [
        { title: "Contexte du projet Arduino" },
        { title: "Principe du jeu" },
        { title: "Programmation" },
        { title: "Vérification et difficultés" },
        { title: "Valorisation et apports" },
      ],
    },
  },
];

export const experiences = [
  {
    period: "Juin à août 2025",
    currentPeriod: { dateTime: "2026-06", label: "En poste depuis juin 2026" },
    contract: "Contrat étudiant",
    title: "Équipier polyvalent",
    company: "Burger King",
    location: "Eysines",
    logo: "/logos/experiences/burger-king.svg",
    logoAlt: "Logo Burger King",
    website: "https://www.burgerking.fr/",
    summary: "Je travaille en parallèle de mon BUT GEII, en organisant mon temps entre les cours et mes horaires de travail.",
    missions: [
      "Travail en équipe dans un environnement dynamique.",
      "Gestion des périodes de forte affluence.",
    ],
  },
  {
    period: "Du 1er au 31 août 2024",
    title: "Agent occasionnel",
    company: "Caisse des Dépôts",
    location: "Bordeaux",
    logo: "/logos/experiences/caisse-des-depots.svg",
    logoAlt: "Logo du Groupe Caisse des Dépôts",
    website: "https://www.caissedesdepots.fr/",
    missions: [
      "Contrôle de la conformité des cotisations employeurs avec les déclarations sociales.",
      "Analyse des écarts entre les montants déclarés et versés.",
    ],
  },
  {
    period: "Décembre 2021",
    title: "Stagiaire en grande distribution",
    company: "Super U",
    location: "Lacanau",
    logo: "/logos/experiences/super-u.png",
    logoAlt: "Logo Super U",
    website: "https://www.magasins-u.com/",
    missions: ["Mise en rayon et gestion des produits."],
  },
];
