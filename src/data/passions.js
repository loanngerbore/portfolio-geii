function photo(id, alt, caption) {
  return {
    src: `/passions/photos/${id}.jpg`,
    preview: `/passions/apercus/${id}.jpg`,
    large: `/passions/${id}.jpg`,
    alt,
    caption,
  };
}

// Les photos se lisent par deux sur la page, et une à une dans la visionneuse.
export const photography = [
  photo(8423, "Silhouettes sur la plage devant le reflet orangé du soleil", "Lacanau Océan"),
  photo(8269, "Artiste au micro, bras levé sous un projecteur blanc", "Concert Favé"),
  photo(2650, "Lac turquoise au pied des montagnes, entre deux sapins", "Val d’Aoste, Italie"),
  photo(9279, "Portrait en noir et blanc d’un artiste, mains jointes dans un faisceau de lumière", "Concert La Mano"),
  photo(6652, "Voiliers dans une crique bordée de pins et de palmiers", "Croatie"),
  photo(8679, "Rappeur au micro sous les lumières rouges, tout près du public", "Concert La Rvfleuze"),
  photo(9005, "Piste de ski et chalets en contrebas d’une forêt enneigée", "Guzet-sur-Neige, Pyrénées"),
  photo(2521, "Deux voitures de sport photographiées en noir et blanc dans un parking", "Parking souterrain, Italie"),
  photo(2770, "Reflet du soleil entre les ponts et une barque sur le fleuve", "Venise, Italie"),
  photo(6636, "Deux balançoires dans l’eau transparente à Milna", "Milna, Croatie"),
  photo(2704, "Étal de fruits et légumes sur une barque amarrée le long d’un canal", "Marché de Venise, Italie"),
  photo(2355, "Des groupes de promeneurs au bord de l’eau au coucher du soleil", "Lacanau Océan"),
];

export const football = [
  photo(9236, "Grand tifo et fumigènes rouges dans le virage sud des Girondins de Bordeaux", "Girondins de Bordeaux · Matmut Atlantique"),
  photo(1706, "Supporters tenant leurs écharpes au-dessus de la tribune", "Girondins de Bordeaux · Matmut Atlantique"),
  photo(4297, "Vue derrière le but face aux tribunes éclairées en rouge", "Girondins de Bordeaux · Matmut Atlantique"),
  photo(2924, "Les deux équipes alignées sur la pelouse sous le ciel du soir", "France – Argentine · JO de Paris 2024 · Matmut Atlantique"),
];
