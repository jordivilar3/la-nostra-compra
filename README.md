# Piset SuperCompres (PWA + Supabase)

Aplicació web instal·lable (PWA) i de codi obert per portar la llista de la compra compartida entre dues persones, sincronitzada en temps real amb **Supabase**.

## Contingut del projecte

- `index.html`, `styles.css`, `app.js` — L'app web completa (Vanilla HTML/CSS/JS, sense frameworks pesats).
- `config.js` — On poses la URL i la clau pública del teu projecte de Supabase.
- `supabase_setup.sql` — Script SQL d'un sol clic per crear les taules, permisos i el temps real.
- `manifest.json`, `sw.js`, `icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` — Suport per instal·lar-la a la pantalla d'inici del mòbil.

---

## Posada en marxa en 4 passos

### 1. Crear el projecte a Supabase (gratuït)
1. Ves a [supabase.com](https://supabase.com/) i crea un compte (o entra amb GitHub/Google).
2. Fes clic a **New project** (tria el pla gratuït i la regió d'Europa més propera, com Frankfurt o Londres/Irlanda).
3. Quan acabi de crear-se, ves al menú **SQL Editor** → **New query**.
4. Copia tot el contingut de `supabase_setup.sql`, enganxa'l i prem **Run**.

### 2. Copiar les claus a `config.js`
1. A Supabase, ves a **Project Settings → API** (o botó **Connect**).
2. Copia:
   - **Project URL** (ex. `https://abcdefgh.supabase.co`)
   - **Publishable key** (`sb_publishable_...`) o l'antiga **anon key** (`eyJ...`).
   - ⚠️ **NO copiïs mai** la clau `secret` / `service_role`.
3. Obre `config.js` i enganxa-les:
   ```js
   window.APP_CONFIG = {
     SUPABASE_URL: 'https://abcdefgh.supabase.co',
     SUPABASE_KEY: 'sb_publishable_...',
     DEFAULT_LIST_CODE: '', // Opcional, ex: 'casa-k7x2m9p4'
   };
   ```

### 3. Publicar la web gratis (tria una opció)
- **Opció A (la més fàcil, 30 segons): Netlify Drop**
  1. Ves a [app.netlify.com/drop](https://app.netlify.com/drop).
  2. Arrossega la carpeta `la-nostra-compra` sencera.
  3. Ja tindràs una URL `https://....netlify.app` funcionant!
- **Opció B: GitHub Pages**
  1. Puja aquesta carpeta a un repositori de GitHub.
  2. Ves a **Settings → Pages** → selecciona la branca `main` i carpeta `/ (root)`.
  3. En un minut la tindràs publicada a `https://el-teu-usuari.github.io/la-nostra-compra/`.
- **Opció C: Cloudflare Pages / Vercel**
  - Connecta el repositori de GitHub o puja la carpeta directament (no cal cap comanda de *build*).

### 4. Instal·lar-la als dos mòbils i connectar-vos
1. Obre la URL al teu mòbil.
2. Si no has posat `DEFAULT_LIST_CODE`, prem **Mode local / Connectar**, genera un codi secret (ex. `compra-k7x2m9p4`) i desa.
3. Prem **Compartir → Copiar** a l'enllaç d'invitació (`?llista=compra-...`) i envia'l a la teva parella per WhatsApp. Quan l'obri, quedarà connectada automàticament!
4. Afegeix-la a la pantalla d'inici:
   - **Android (Chrome):** menú `⋮` → **Afegir a la pantalla d'inici / Instal·lar app**.
   - **iPhone (Safari):** botó **Compartir** → **Afegir a la pantalla d'inici**.

---

## Nota sobre la pausa de 7 dies (Supabase gratuït)
Al pla gratuït de Supabase, si passa una setmana sencera sense cap consulta a la base de dades, el projecte es pausa fins que el reactives des del panell web (no es perd cap dada).
Si la feu servir cada setmana, no es pausarà mai. Si marxeu de vacances i voleu evitar-ho, la reactivació és d'1 clic a Supabase Studio — o bé, si la pengeu a GitHub, podeu afegir una *GitHub Action* programada cada 4 dies que faci una petita lectura `GET` a la taula pública.

## Seguretat avançada (opcional)
Per comoditat al súper, aquesta versió fa servir un **codi secret compartit** (`list_code`), suficient per a una llista de compra personal si uses un codi aleatori llarg (no la comparteixis públicament).
Si en algun moment vols **autenticació estricta** a nivell de base de dades:
1. Activa **Supabase Auth** (Email + Password o Google) i crea els vostres dos usuaris.
2. Desactiva els registres públics (*Disable sign ups*).
3. Canvia les polítiques RLS de `supabase_setup.sql` perquè comprovin `auth.uid() is not null` (i opcionalment una llista blanca dels vostres dos correus).
