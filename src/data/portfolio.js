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
    description:
      "Partir d'un besoin, imaginer une réponse technique et la formaliser jusqu'au dossier de conception.",
    competencies: [
      {
        code: "C.1",
        title: "Identifier les fonctions demandées",
        label:
          "J'identifie les fonctions demandées à la lecture du cahier des charges.",
        description:
          "Cette sous-compétence consiste à comprendre le besoin sans choisir immédiatement une technologie : fonctions attendues, contraintes, critères de réussite et limites du système.",
        level: "Mobilisée dans les SAE de 1re année",
        evidence: {
          projectTitle: "Projet Thermomètre de bain",
          projectCategory: "SAE S1",
          sectionTitle: "Analyse du besoin",
          image: {
            src: "/tdb/tdb-architecture.png",
            alt: "Architecture fonctionnelle du thermomètre de bain",
            caption:
              "Le besoin est traduit en quatre fonctions : acquérir, traiter, alimenter et informer.",
          },
          explanation:
            "À partir du cahier des charges, j'ai isolé les trois états à détecter, les seuils de 36 et 39 C, l'autonomie minimale de 24 h et la contrainte de coût. Cette lecture a permis de construire l'architecture fonctionnelle avant de choisir les composants.",
          points: [
            "Repérage des exigences mesurables",
            "Séparation du besoin et de la solution",
            "Organisation du système en fonctions",
          ],
        },
      },
      {
        code: "C.2",
        title: "Proposer une solution technique",
        label:
          "Je propose une solution technique pour répondre à une fonction.",
        description:
          "Il s'agit d'associer à chaque fonction une technologie, un composant ou un principe de fonctionnement cohérent avec les contraintes du projet.",
        level: "Mobilisée dans les SAE et l'AOP Arduino",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          projectCategory: "SAE S2",
          sectionTitle: "Conception de la solution",
          image: {
            src: "/kah/kah-recepteur-architecture-electronique-1.png",
            alt: "Architecture électronique du récepteur du kart à hélice",
            caption:
              "Une solution technique est associée à chaque fonction du récepteur.",
          },
          explanation:
            "Pour le kart, j'ai participé au choix des solutions techniques du récepteur : un capteur TSOP4438 pour recevoir les trames infrarouges, un ATmega328P pour les décoder et les traiter, puis un ESC, un servomoteur et des indicateurs lumineux pour commander les actions du kart.",
          points: [
            "Choix d'une liaison infrarouge NEC",
            "Association capteurs, traitement et actionneurs",
            "Prise en compte du coût et de l'intégration",
          ],
        },
      },
      {
        code: "C.3",
        title: "Affiner une solution",
        label:
          "J'affine une solution technique en m'appuyant sur un maquettage numérique et/ou matériel.",
        description:
          "La solution proposée est dimensionnée et améliorée grâce aux calculs, simulations, datasheets, schémas et essais sur le matériel.",
        level: "Mobilisée dans les trois projets",
        evidence: {
          projectTitle: "Projet Thermomètre de bain",
          projectCategory: "SAE S1",
          sectionTitle: "Dimensionnement",
          image: {
            src: "/tdb/tdb-seuils-isis.png",
            alt: "Simulation ISIS du pont diviseur de tension des seuils",
            caption:
              "Simulation ISIS du pont diviseur : les sorties mesurées valident les seuils de 390 mV et 360 mV.",
          },
          explanation:
            "Dans la partie CDT_SEUILS du dossier, j'ai dimensionné le pont diviseur de tension chargé de créer les deux seuils de température. À partir de Vcc = 5 V et d'un courant de pont retenu à 0,1 mA, les calculs donnent R1 = 46 100 ohms, R2 = 300 ohms et R3 = 3 600 ohms. R1 a ensuite été normalisée avec trois résistances en série, puis la simulation ISIS a permis de vérifier les deux sorties attendues : 0,39 V pour le seuil chaud et 0,36 V pour le seuil froid.",
          points: [
            "Choix du courant Ipont à 0,1 mA",
            "Calcul et normalisation des résistances",
            "Vérification ISIS des seuils 0,36 V et 0,39 V",
          ],
        },
      },
      {
        code: "C.4",
        title: "Rédiger le dossier de conception",
        label: "Je rédige un dossier de conception et de fabrication.",
        description:
          "Le travail de conception est rendu exploitable grâce à un document structuré qui rassemble architectures, choix, calculs, schémas, nomenclature et preuves de conformité.",
        level: "Mobilisée dans les deux SAE",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          projectCategory: "SAE S2",
          sectionTitle: "Apports du projet",
          image: {
            src: "/kah/kah-ddc-responsabilite.png",
            alt: "Page de responsabilité documentaire du DDC du kart à hélice",
            caption:
              "Extrait du DDC du kart à hélice : responsabilité documentaire et rédaction collective du dossier.",
          },
          explanation:
            "Pour le kart à hélice, le DDC et le DDF ont été rédigés en groupe. L'objectif était de rassembler dans des documents clairs toutes les informations utiles au projet : analyse du besoin, architectures, choix techniques, schémas, dimensionnements, nomenclature, fabrication et vérifications. Ce travail permet de garder une trace complète et exploitable de la conception.",
          points: [
            "Rédaction collective du DDC et du DDF",
            "Organisation des choix et preuves techniques",
            "Documents exploitables par l'équipe projet",
          ],
        },
      },
    ],
  },
  {
    id: "verifier",
    title: "Vérifier",
    code: "V",
    description:
      "Définir des essais, confronter le résultat aux exigences et corriger les écarts observés.",
    competencies: [
      {
        code: "V.1",
        title: "Élaborer une procédure d'essais",
        label: "J'applique, j'élabore et je rédige une procédure d'essais.",
        description:
          "Vérifier demande de définir ce qui doit être testé, dans quelles conditions, avec quel résultat attendu et quelle preuve conserver.",
        level: "Mobilisée dans les SAE et l'AOP Arduino",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          projectCategory: "SAE S2",
          sectionTitle: "Vérification et conformité",
          image: {
            src: "/kah/kah-ddv-essai-klaxon.png",
            alt: "Extrait du DDV du kart à hélice présentant l'essai klaxon",
            caption:
              "Extrait du DDV : procédure de l'essai klaxon du récepteur avec objectif, moyens et protocole.",
          },
          explanation:
            "Dans le DDV du kart à hélice, chaque essai est relié à une exigence du cahier des charges. Pour l'essai klaxon du récepteur, la procédure précise l'objectif, le matériel utilisé, le branchement de l'oscilloscope, les réglages à appliquer et les valeurs à relever. L'essai permet ensuite de vérifier que le buzzer respecte bien la fréquence de 4 kHz et le rapport cyclique attendus.",
          points: [
            "Procédure d'essai rédigée dans le DDV",
            "Mesure à l'oscilloscope du signal klaxon",
            "Comparaison aux tolérances du cahier des charges",
          ],
        },
      },
      {
        code: "V.2",
        title: "Corriger une non-conformité",
        label:
          "J'identifie et je corrige les non-conformités d'un prototype.",
        description:
          "Lorsqu'un résultat ne correspond pas au comportement attendu, il faut localiser la cause, modifier la solution puis vérifier que la correction fonctionne.",
        level: "Mobilisée en simulation et sur prototype",
        evidence: {
          projectTitle: "Projet Thermomètre de bain",
          projectCategory: "SAE S1",
          sectionTitle: "Vérification et corrections",
          image: {
            src: "/tdb/tdb-simulation-tiede.png",
            alt: "Simulation de l'état tiède du thermomètre de bain",
            caption:
              "La simulation a révélé puis permis de corriger une erreur dans la logique de comparaison.",
          },
          explanation:
            "Les premiers essais simulés n'affichaient pas correctement les trois états. J'ai identifié une inversion des entrées des comparateurs et une logique NAND peu adaptée, puis corrigé le montage avec une porte NOR avant de rejouer les cas froid, tiède et chaud.",
          points: [
            "Observation d'un comportement incorrect",
            "Recherche de la cause dans le schéma",
            "Correction puis nouvelle vérification",
          ],
        },
      },
    ],
  },
  {
    id: "manager",
    title: "Manager",
    code: "G",
    description:
      "Documenter le travail, organiser les moyens du projet et intégrer progressivement ses enjeux responsables.",
    competencies: [
      {
        code: "G.1",
        title: "Produire des documents professionnels",
        label:
          "Je rédige et j'archive différents documents professionnels.",
        description:
          "Cette sous-compétence couvre les comptes rendus, dossiers techniques, supports de présentation et publications qui rendent un travail compréhensible et réutilisable.",
        level: "Mobilisée dans tous les projets",
        evidence: {
          projectTitle: "Projet Kart à Hélice",
          projectCategory: "SAE S2",
          sectionTitle: "Apports du projet",
          image: {
            src: "/kah/kah-ddv-revisions-references.png",
            alt: "Extrait du DDV du kart à hélice avec suivi des révisions et documents de référence",
            caption:
              "Extrait du DDV : suivi des révisions, documents de référence et table des matières du dossier.",
          },
          explanation:
            "Sur le projet Kart à Hélice, les livrables techniques ont été structurés comme de vrais documents professionnels. Le DDV contient un suivi des révisions, les références vers le CDC, le DDC et les DDF, ainsi qu'une table des matières qui organise les essais et les preuves. Ce type de document permet de garder une trace claire du travail réalisé et de rendre le projet compréhensible pour l'équipe, les enseignants et le client.",
          points: [
            "Suivi des révisions documentaires",
            "Référencement du CDC, DDC et DDF",
            "Organisation claire du dossier de vérification",
          ],
        },
      },
      {
        code: "G.2",
        title: "Gérer les moyens du projet",
        label:
          "J'effectue des tâches administratives : devis, commandes et suivi d'un budget.",
        description:
          "À mon niveau de formation, cela consiste surtout à établir une nomenclature, comparer les composants et vérifier que la solution respecte le budget fixé.",
        level: "Premières mises en pratique en SAE",
        evidence: {
          projectTitle: "Projet Thermomètre de bain",
          projectCategory: "SAE S1",
          sectionTitle: "Dimensionnement",
          image: {
            src: "/tdb/tdb-nomenclature.png",
            alt: "Nomenclature et coût des composants du thermomètre",
            caption:
              "La nomenclature sert à suivre les références, quantités et coûts du prototype.",
          },
          explanation:
            "Pour le thermomètre, j'ai participé à la nomenclature et au choix de composants compatibles avec un prototype à moins de 20 euros. Le dimensionnement de l'accumulateur a aussi recherché le meilleur compromis entre autonomie et coût.",
          points: [
            "Suivi des références et quantités",
            "Respect d'un budget inférieur à 20 euros",
            "Arbitrage coût / performance",
          ],
        },
      },
      {
        code: "G.3",
        title: "Adopter une démarche responsable",
        label:
          "Je privilégie une démarche éthique face aux enjeux économiques, réglementaires et environnementaux.",
        description:
          "Amorcée en BUT1, cette compétence continue de se développer en BUT2. J'intègre progressivement la sécurité de l'utilisateur, la sobriété de la solution et l'usage raisonné des ressources dans mes choix.",
        level: "En cours d'acquisition",
        evidence: {
          projectTitle: "Projet Thermomètre de bain",
          projectCategory: "SAE S1",
          sectionTitle: "Dimensionnement",
          image: {
            src: "/tdb/tdb-architecture.png",
            alt: "Architecture du thermomètre de bain",
            caption:
              "Une architecture simple répond au besoin avec peu de composants et une faible consommation.",
          },
          explanation:
            "Le thermomètre concerne la sécurité d'un bébé : les seuils doivent donc être lisibles et fiables. J'ai aussi travaillé sur une solution simple, peu coûteuse et consommant peu d'énergie, avec une batterie dimensionnée au besoin plutôt que surdimensionnée.",
          points: [
            "Prise en compte de la sécurité d'usage",
            "Réduction du nombre de composants",
            "Dimensionnement raisonné de l'énergie",
          ],
        },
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
    metrics: ["Projet semestre", "Émetteur / récepteur", "Validation CDC"],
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
            "Identifier les fonctions demandées à partir du cahier des charges.",
        },
        {
          code: "C.2",
          family: "Concevoir",
          label: "Proposer une solution technique pour chaque fonction.",
        },
        {
          code: "C.3",
          family: "Concevoir",
          label:
            "Affiner la solution avec schémas, calculs, datasheets et maquettes.",
        },
        {
          code: "C.4",
          family: "Concevoir",
          label: "Rédiger le dossier de conception et de fabrication.",
        },
        {
          code: "V.1",
          family: "Vérifier",
          label: "Préparer et appliquer une démarche de vérification.",
        },
        {
          code: "G.1",
          family: "Manager",
          label: "Rédiger des documents professionnels et supports de projet.",
        },
        {
          code: "G.2",
          family: "Manager",
          label: "Suivre le budget, les coûts et l'organisation du projet.",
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
    metrics: ["Mesure température", "Seuils 36 / 39 C", "Budget < 20 euros"],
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
            "Identifier les fonctions demandées à partir du cahier des charges.",
        },
        {
          code: "C.2",
          family: "Concevoir",
          label: "Proposer une solution technique pour mesurer, traiter et signaler.",
        },
        {
          code: "C.3",
          family: "Concevoir",
          label:
            "Affiner la solution avec calculs de seuils, simulations et schémas.",
        },
        {
          code: "C.4",
          family: "Concevoir",
          label: "Rédiger le dossier de conception et les preuves de conformité.",
        },
        {
          code: "V.1",
          family: "Vérifier",
          label: "Préparer une démarche de vérification par exigences.",
        },
        {
          code: "V.2",
          family: "Vérifier",
          label: "Identifier et corriger les non-conformités observées en simulation.",
        },
        {
          code: "G.1",
          family: "Manager",
          label: "Rédiger des documents professionnels de suivi de projet.",
        },
        {
          code: "G.2",
          family: "Manager",
          label: "Suivre le budget, les composants et les délais du projet.",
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
            "Le projet part d'un cahier des charges client pour un thermomètre de bain destiné aux nouveaux-nés. Le produit doit détecter une eau trop froide, correcte ou trop chaude, tout en restant autonome, simple à utiliser et peu coûteux.",
          competencies: ["C.1", "G.1"],
          items: [
            "Eau froide si la température est inférieure à 36 C.",
            "Eau chaude si la température est supérieure à 39 C.",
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
            "Seuils convertis en tensions : 360 mV pour 36 C et 390 mV pour 39 C.",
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
            "Vérification des seuils de comparaison autour de 36 C et 39 C.",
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
    category: "AOP",
    description:
      "Création d'un jeu type Piano Tiles sur Arduino avec écran TFT tactile, logique de score et détection des zones de pression.",
    metrics: ["Arduino", "Écran TFT tactile", "Jeu interactif"],
    detail: {
      subtitle: "Piano Tiles sur Arduino",
      summary:
        "AOP Arduino choisi pour compléter la formation GEII par un projet court, pratique et centré sur la programmation embarquée. En trois jours, l'objectif était de recréer un jeu type Piano Tiles sur un écran TFT tactile piloté par Arduino.",
      heroVisual: {
        src: "/arduino/arduino-jeu-1.png",
        alt: "Partie de Piano Tiles sur écran TFT tactile Arduino",
        caption:
          "Jeu en cours sur l'écran TFT tactile : détection de la case noire et mise à jour du score.",
      },
      facts: [
        { label: "Cadre", value: "AOP Arduino - BUT GEII" },
        { label: "Durée", value: "3 jours" },
        { label: "Support", value: "Arduino + écran TFT tactile" },
        { label: "Objectif", value: "Programmer un jeu interactif de A à Z" },
      ],
      overview: [
        "Contrairement aux SAE, qui sont des projets obligatoires et importants dans la moyenne du BUT GEII, les AOP sont des modules choisis pour compléter la formation. J'ai choisi l'AOP Arduino pour travailler davantage la programmation embarquée et l'interaction avec un matériel concret.",
        "Le projet consistait à développer un jeu inspiré de Piano Tiles : le joueur doit appuyer sur la case noire située en bas de l'écran au bon moment. Chaque appui correct augmente le score et fait défiler les blocs ; un appui au mauvais endroit provoque la défaite.",
      ],
      visuals: [
        {
          src: "/arduino/arduino-menu.png",
          alt: "Menu de lancement du jeu Piano Tiles Arduino",
          caption: "Menu de lancement",
        },
        {
          src: "/arduino/arduino-jeu-2.png",
          alt: "Interface de jeu Piano Tiles sur Arduino",
          caption: "Partie en cours",
        },
        {
          src: "/arduino/arduino-bien-joue.png",
          alt: "Écran bien joué du jeu Piano Tiles Arduino",
          caption: "Écran de progression",
        },
      ],
      competencies: [
        {
          code: "C.2",
          family: "Concevoir",
          label: "Proposer une logique de jeu adaptée au support Arduino.",
        },
        {
          code: "C.3",
          family: "Concevoir",
          label:
            "Affiner la solution par tests sur écran tactile et ajustements du programme.",
        },
        {
          code: "V.1",
          family: "Vérifier",
          label: "Tester le comportement du jeu selon les appuis utilisateur.",
        },
        {
          code: "V.2",
          family: "Vérifier",
          label:
            "Identifier et corriger les problèmes de coordonnées tactiles.",
        },
        {
          code: "I.1.1",
          family: "Intégrer",
          label:
            "Mettre en service un système embarqué avec écran tactile et bibliothèques.",
        },
        {
          code: "G.1",
          family: "Manager",
          label: "Présenter le projet dans un compte rendu et une publication.",
        },
      ],
      documents: [
        {
          title: "Compte rendu AOP Arduino",
          type: "AOP",
          description:
            "Compte rendu remis pour l'AOP : description du jeu, écrans principaux et extraits de code.",
          href: "/arduino/docs/aop-arduino-piano-tiles.pdf",
          filename: "AOP ARDUINO - PIANO TILES.pdf",
        },
      ],
      sections: [
        {
          title: "Contexte de l'AOP",
          body:
            "L'AOP Arduino est un module complémentaire choisi dans le parcours de formation. Le format court oblige à aller rapidement à l'essentiel : comprendre le matériel, tester les bibliothèques disponibles et construire une application jouable en peu de temps.",
          competencies: ["I.1.1", "G.1"],
          items: [
            "Projet réalisé sur trois jours.",
            "Prise en main d'un écran TFT tactile et de ses bibliothèques.",
            "Objectif personnel : renforcer la programmation embarquée avec un résultat visible et interactif.",
          ],
        },
        {
          title: "Principe du jeu",
          body:
            "Le jeu reprend le principe de Piano Tiles. Des cases noires défilent sur plusieurs colonnes et le joueur doit appuyer sur la bonne zone au bas de l'écran. Chaque réussite ajoute un point, tandis qu'un appui au mauvais endroit termine la partie.",
          image: {
            src: "/arduino/arduino-jeu-1.png",
            alt: "Partie de Piano Tiles sur Arduino",
            caption: "Interface de jeu avec les blocs noirs et le score en direct.",
          },
          competencies: ["C.2", "C.3"],
          items: [
            "Menu de lancement demandant de toucher l'écran pour commencer.",
            "Score affiché en direct pendant la partie.",
            "Écran de défaite rouge avec le score atteint lorsque le joueur se trompe.",
          ],
        },
        {
          title: "Programmation",
          body:
            "La difficulté principale était de faire fonctionner ensemble l'affichage, le tactile et la logique du jeu. Il fallait gérer les zones de pression, faire défiler les cases, mettre à jour le score et changer d'écran selon l'état de la partie.",
          image: {
            src: "/arduino/arduino-code.png",
            alt: "Extrait de code du jeu Piano Tiles Arduino",
            caption: "Extrait du programme Arduino utilisé pour gérer la logique du jeu.",
          },
          competencies: ["C.3", "I.1.1"],
          items: [
            "Gestion de l'écran TFT tactile et des coordonnées de pression.",
            "Détection des appuis corrects ou incorrects selon la position de la case.",
            "Création des états du jeu : menu, partie, défaite et transition de réussite.",
          ],
        },
        {
          title: "Vérification et difficultés",
          body:
            "Les tests ont surtout porté sur la précision du tactile. Il fallait vérifier que l'appui était détecté dans la bonne colonne, au bon moment, et que les transitions d'écran ne bloquaient pas la partie.",
          image: {
            src: "/arduino/arduino-perdu.png",
            alt: "Écran de défaite du jeu Piano Tiles Arduino",
            caption: "Écran de défaite affiché après un appui incorrect.",
          },
          competencies: ["V.1", "V.2"],
          items: [
            "Comprendre le mapping des coordonnées tactiles.",
            "Vérifier que la pression correspondait bien à la zone attendue.",
            "Corriger la logique de défilement, d'erreur et de score au fil des essais.",
          ],
        },
        {
          title: "Valorisation et apports",
          body:
            "Ce projet m'a permis de programmer un jeu complet de A à Z sur un support embarqué. Je l'ai aussi valorisé dans une publication LinkedIn, en expliquant les objectifs, les difficultés rencontrées et les compétences travaillées.",
          links: [
            {
              title: "Voir le post LinkedIn",
              type: "Valorisation",
              description:
                "Publication qui présente l'AOP Arduino, l'objectif Piano Tiles, les difficultés rencontrées et le retour d'expérience.",
              href: "https://www.linkedin.com/feed/update/urn:li:activity:7449399751571251200/",
            },
          ],
          competencies: ["G.1", "C.3", "V.2"],
          items: [
            "Programmation embarquée : logique de jeu, conditions, affichage et interaction.",
            "Autonomie : comprendre rapidement une bibliothèque et l'adapter à un besoin.",
            "Communication : expliquer clairement le projet, les choix et les difficultés.",
          ],
        },
      ],
    },
  },
];

export const experiences = [
  {
    period: "Juin - Août 2025 · Depuis Juin 2026",
    title: "Équipier polyvalent",
    company: "Burger King",
    location: "Eysines",
    logo: "/logos/experiences/burger-king.svg",
    logoAlt: "Logo Burger King",
    website: "https://www.burgerking.fr/",
    status: "En poste actuellement",
    missions: [
      "Travail en équipe dans un environnement dynamique.",
      "Gestion des périodes de forte affluence.",
      "Conciliation d'un emploi étudiant avec le BUT GEII, impliquant organisation et gestion du temps.",
    ],
  },
  {
    period: "1er août 2024 - 31 août 2024",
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
