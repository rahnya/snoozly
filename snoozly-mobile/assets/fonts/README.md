# Polices Snoozly

Pour activer la vraie typographie, télécharge les `.ttf` ci-dessous et place-les dans ce dossier.

**Sans ces fichiers, l'app démarre quand même** (en utilisant les polices système).

## Téléchargement express (commande)

```bash
cd assets/fonts

# League Spartan
curl -L -o ls.zip "https://fonts.google.com/download?family=League%20Spartan"
unzip -j ls.zip "static/*.ttf" && rm ls.zip

# Manrope
curl -L -o m.zip "https://fonts.google.com/download?family=Manrope"
unzip -j m.zip "static/*.ttf" && rm m.zip

# Cormorant Garamond
curl -L -o cg.zip "https://fonts.google.com/download?family=Cormorant%20Garamond"
unzip -j cg.zip "*.ttf" && rm cg.zip
```

## Fichiers nécessaires (13 fichiers `.ttf`)

**League Spartan** (titres, logo) :
- `LeagueSpartan-Regular.ttf`
- `LeagueSpartan-Medium.ttf`
- `LeagueSpartan-SemiBold.ttf`
- `LeagueSpartan-Bold.ttf`

**Manrope** (UI texte) :
- `Manrope-Light.ttf`
- `Manrope-Regular.ttf`
- `Manrope-Medium.ttf`
- `Manrope-SemiBold.ttf`
- `Manrope-Bold.ttf`

**Cormorant Garamond** (italique éditorial) :
- `CormorantGaramond-Regular.ttf`
- `CormorantGaramond-Italic.ttf`
- `CormorantGaramond-Medium.ttf`
- `CormorantGaramond-LightItalic.ttf`

## Si tu veux démarrer SANS télécharger les polices

Édite `src/theme/typography.js` et remplace `fontMap` par :

```js
export const fontMap = {};
```

L'app utilisera les polices système (l'identité visuelle sera moins forte mais tout marchera).
