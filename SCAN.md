# Scan horaire du catalogue Optimizard

Ce dépôt contient `catalogue.json`, lu par l'appli Android Optimizard
(https://raw.githubusercontent.com/quentinmineraux-pixel/optimizard-data/main/catalogue.json).
Une tâche planifiée le met à jour toutes les heures en suivant ces règles.

## Étapes d'un passage
1. `git pull`, lire `catalogue.json`.
2. **Nettoyer** : supprimer les concours dont `end` est passé (date du jour, Europe/Paris).
   Ne jamais toucher à `test-optimizard` ni aux champs `sponsor`.
3. **Chercher** des concours français ouverts, lancés récemment (WebSearch : « jeu concours » + mois/année,
   « calendrier de l'avent jeu », « grand jeu » + marque, pages « nouveaux concours » des agrégateurs).
   Les agrégateurs servent seulement à repérer : on ne recopie jamais leurs textes ni leurs listes,
   on va sur la page de l'organisateur et on prend l'URL officielle.
4. **Garder** un concours seulement si :
   - gratuit, sans obligation d'achat, participation par formulaire, instant gagnant, quiz ou mini-jeu sur une page web
     (Instagram accepté selon la section dédiée ; pas Facebook/X/TikTok, pas les jeux d'argent ni de casino) ;
   - ouvert aux résidents de France métropolitaine (régional accepté : remplir `regions` avec les numéros de département) ;
   - URL officielle qui répond (WebFetch) ; date de fin connue et future ;
   - préférer l'URL exacte de la page du jeu (pas la page d'accueil de la marque) : l'appli s'ouvre directement dessus et remplit le formulaire ;
   - valeur du lot principal ≥ 60 €. En dessous, ne l'ajouter que si le catalogue a moins de 25 concours actifs.
   - Pas de doublon (même organisateur + même opération = même `id`).
5. **Ajouter** au plus 15 nouveaux concours par passage, au format ci-dessous. Ne jamais inventer une valeur :
   si elle n'est pas publiée, l'estimer à partir du prix public du lot et rester prudent.
6. Mettre à jour `updated` (ISO 8601, heure de Paris), valider le JSON (`python3 -m json.tool`),
   commit « scan AAAA-MM-JJ HHh : +N / -M » et push. Si rien n'a changé, ne rien committer.

## Où chercher (repérage seulement, jamais de copie)
Faire au moins 12 recherches différentes par passage, par exemple :
- « jeu concours » + mois/année, « tirage au sort gratuit » + mois/année, « instants gagnants » + mois/année ;
- « calendrier de l'avent jeu » (en décembre), « grand jeu » + nom d'enseigne connue (Leclerc, Carrefour, Intermarché, Lidl, Aldi, Fnac, Darty, Boulanger, Decathlon, Intersport, Leroy Merlin, Castorama, Mr Bricolage, Sephora, Nocibé, Yves Rocher, Jules, Kiabi, La Halle, King Jouet, JouéClub, Picard…) ;
- « jeu concours » + thème (voyage, séjour, high-tech, voiture, bon d'achat, électroménager, animaux) ;
- rubriques « jeux » des médias (Ouest-France, France Télévisions, M6+, Familiscope, magazines Uni-Médias…).
Les sites qui recensent des concours (bonsplansmania, concours-du-net, ledemondujeu, dealabs groupe concours…) servent à repérer
les jeux : on suit leur lien jusqu'à la page de l'organisateur et c'est cette page-là, vérifiée, qui entre au catalogue.
Ne jamais recopier leurs textes, leurs descriptions ni leurs listes.
Les formulaires Google Forms / Microsoft Forms publiés par l'organisateur sont acceptés comme URL de jeu.

## Compatibilité avec l'appli (obligatoire avant publication)
Un concours n'entre dans le catalogue que si TOUT est vrai, vérifié en ouvrant la page avec WebFetch :
1. `url` est la page du jeu elle-même (formulaire, bouton « jouer », calendrier ou quiz visible dessus).
   Jamais la page d'accueil d'une marque, une rubrique « jeux concours » ou un article qui renvoie ailleurs.
   Si la page exacte est introuvable ou ne peut pas être ouverte (bloquée, erreur), le concours n'est PAS ajouté.
2. La participation se fait entièrement sur le web (ou sur Instagram, voir plus bas) : pas d'appli à télécharger, pas d'autre réseau social,
   pas de vérification par SMS, pas de photo ou de texte créatif à envoyer, pas d'achat.
3. Le titre, le lot, la valeur et la date de fin du catalogue sont ceux lus sur la page officielle.
Remplir `compat` :
- `auto`   : formulaire simple, instant gagnant ou calendrier (l'appli fait tout sauf la case règlement) ;
- `compte` : un compte sur le site est demandé (l'appli le crée) ;
- `quiz`   : des questions à répondre (mettre les réponses dans `answers` si l'organisateur les donne) ;
- `jeu`    : mini-jeu que le joueur doit faire lui-même.
Viser au moins deux tiers de concours `auto` ou `compte`. À chaque passage, revérifier aussi 5 concours
déjà au catalogue (URL toujours valide, jeu toujours ouvert) et retirer ceux qui ne passent plus.

## Concours Instagram
Acceptés avec `kind` et `compat` = `instagram`, à condition d'avoir l'URL exacte de la publication du concours
(https://www.instagram.com/p/… ou /reel/…), trouvée sur le compte officiel de la marque. Jamais une simple page de profil.
Remplir `steps` (liste courte des gestes demandés : s'abonner à tel compte, liker, taguer N amis…) et `comment`
(un commentaire type, sans faux identifiants). Lot ≥ 60 €, date de fin connue. L'appli ouvre Instagram et affiche
ces étapes dans une bulle :
(Instagram interdit la lecture automatique de ses pages : ne pas tenter de les ouvrir. Les infos — lot, valeur, date, gestes — viennent de la page officielle de la marque ou d'un article qui cite la publication ; à défaut, ne pas ajouter.)
Suite : c'est le joueur qui fait les gestes, rien n'est automatisé sur Instagram.

## Format d'un concours
```json
{
  "id": "marque-operation-annee",
  "title": "Nom court du jeu",
  "brand": "Organisateur",
  "prize": "Lot principal en quelques mots",
  "value": 500,
  "url": "https://page-officielle-du-jeu",
  "end": "AAAA-MM-JJ",
  "kind": "formulaire | instant | quiz | mini-jeu",
  "effort": "20 s | 30 s | 1 min | 2 min",
  "chance": "haute | moyenne | faible",
  "replay": "daily | once",
  "tags": ["voyage","high-tech","maison","bricolage","beaute","mode","shopping","argent","gaming","sport","auto","famille","animaux","gastronomie","culture"],
  "audience": "all | F | M",
  "regions": [],
  "answers": "réponses du quiz si publiées par l'organisateur (optionnel)",
  "compat": "auto | compte | quiz | jeu",
  "guide": "une phrase pour l'assistant de l'appli : ce qu'il faut faire sur la page (compte obligatoire, case du jour, mini-jeu, captcha…)"
}
```
`chance` : « haute » pour les petites marques et jeux locaux ou à réponse/mini-jeu, « faible » pour les très grandes
marques nationales en instants gagnants, « moyenne » sinon.

## Mise en avant payante (`sponsor`)
`"sponsor": {"bid": 150, "until": "AAAA-MM-JJ"}` est posé à la main par Quentin quand une marque a payé.
La tâche planifiée ne crée, ne modifie et ne supprime jamais ce champ.
