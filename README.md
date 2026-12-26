# Battito

Studio musicale da telefono per rock, jazz e blues: un gruppo che suona brani sempre nuovi, un editor per comporre, strumenti dal vivo, registrazione della voce, accordatore, spartito, lezioni e libreria. Impostazioni per testo, contrasto, animazioni, mancini e nomi delle note; cestino di 30 giorni e copia di sicurezza. Si installa sulla schermata Home e funziona senza internet. Brani e registrazioni restano sul dispositivo.

**Apri:** https://dbosk900.github.io/battito/

## Installarlo su iPhone

1. Apri l'indirizzo in Safari e aspetta la scritta "Pronto anche senza internet".
2. Tocca Condividi, poi Aggiungi alla schermata Home.

## File

- `index.html`, `app.js`: schermate. `motore.js`: composizione e suono. `spartito.js`: notazione. `dal.js`, `cattura.js`: strumenti dal vivo, voce, accordatore. `maestro.js`: lezioni, esercizi e aiutante. `mp3.js`: esportazione.
- `suoni/`: strumenti campionati, estratti con `estrai.py`.
- `crea_app.py`: rigenera `docs/`, la versione installabile pubblicata con GitHub Pages (`python3 crea_app.py`).

## Licenze di terzi

Suoni FluidR3 di Frank Wen (MIT), conversione MP3 lamejs (LGPL-3.0), segni musicali Bravura (SIL OFL): testi in `suoni/`. Caratteri Figtree e Shrikhand (SIL OFL): testi in `app/caratteri/`.
