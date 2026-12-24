# Portfolio GEII de Loann Gerbore

[Consulter le portfolio](https://loanngerbore.vercel.app/)

## Développement

Utiliser Node.js 22.12 ou supérieur et lancer `npm ci`, puis `npm run dev`.
La première exécution télécharge le CyberCV original depuis les publications GitHub et vérifie son intégrité. La vidéo reste en dehors de Git. Pour utiliser un autre hébergement, définir la variable d’environnement `VITE_CYBERCV_URL`.

## Vérification et déploiement

- `node --test tests/*.test.js` vérifie les fonctionnalités du site.
- `npm run build` produit le site statique dans `dist`.
- `npm run preview` sert cette version localement.

La branche `main` alimente le site de production sur Vercel. La fiche de WALL·E reste en préparation. Seul son aperçu est public.
