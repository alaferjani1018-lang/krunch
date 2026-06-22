# 🍔 Krunch — Piattaforma ordini online (V1)

Piattaforma di ordini per i miei ristoranti, stile Uber Eats ma dedicata solo ai miei locali.
Stack: **Next.js 14 (App Router) · React · Tailwind CSS · Supabase**. Deploy su **Vercel**.

Questo è il **V1**: il flusso completo cliente → ordine salvato → gestione dall'admin.
Pagamenti SumUp e notifiche SMS/push sono previsti per V2/V3.

---

## ✨ Cosa fa già

**Lato cliente**
- Home in dark mode con logo, hero, ricerca e filtri per categoria
- Lista ristoranti (copertina, nome, categoria, tempo, valutazione, aperto/chiuso)
- Scheda ristorante con hero, info (preparazione, consegna/ritiro, ordine minimo, costo consegna) e menu per categorie con foto
- Carrello (aggiungi, modifica quantità, rimuovi, totale) salvato nel browser
- Checkout: scelta **consegna o ritiro**, **fascia oraria** (oggi/domani), dati cliente (nome, telefono, indirizzo se consegna, note)
- Ordine salvato nel database + pagina di conferma con numero ordine

**Lato admin** (`/admin`, protetto da login)
- Dashboard ordini **in tempo reale** con notifica visiva + suono all'arrivo di un nuovo ordine
- Colonne per stato: Nuovi → In preparazione → Pronti → Consegnati (+ Annulla)
- Gestione **menu e prezzi senza codice**: crea/modifica/elimina ristoranti, categorie e prodotti, con upload immagini

---

## 🚀 Messa online in ~20 minuti

Ti servono 3 account gratuiti: **GitHub**, **Supabase**, **Vercel**.

### 1) Crea il progetto Supabase
1. Vai su [supabase.com](https://supabase.com) → **New project**. Scegli una password per il database e una regione vicina (es. Frankfurt).
2. Aspetta ~2 minuti che il progetto sia pronto.

### 2) Crea le tabelle
1. In Supabase apri **SQL Editor** → **New query**.
2. Copia tutto il contenuto di [`supabase/schema.sql`](supabase/schema.sql), incollalo e premi **Run**.
3. (Opzionale, consigliato per partire) Apri un'altra query, incolla [`supabase/seed.sql`](supabase/seed.sql) e premi **Run** per avere 3 ristoranti di esempio.

> Lo schema crea anche il bucket immagini `krunch-images` e tutte le regole di sicurezza (RLS). Non devi configurare altro a mano.

### 3) Crea il tuo utente admin
Il login admin usa l'autenticazione di Supabase (non c'è registrazione nel sito, così nessuno può crearsi un accesso).
1. In Supabase vai su **Authentication → Users → Add user**.
2. Inserisci la tua **email** e una **password**. Spunta "Auto Confirm User".
3. Questi saranno i dati con cui accedi a `/admin`.

### 4) Prendi le chiavi API
In Supabase: **Project Settings → API**. Ti servono:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 5) Metti il codice su GitHub
```bash
cd krunch
git init
git add .
git commit -m "Krunch V1"
# crea un repo vuoto su github.com, poi:
git remote add origin https://github.com/TUO-USERNAME/krunch.git
git branch -M main
git push -u origin main
```

### 6) Deploy su Vercel
1. Vai su [vercel.com](https://vercel.com) → **Add New → Project** → importa il repo `krunch`.
2. Nella sezione **Environment Variables** aggiungi:

| Nome | Valore |
|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | la tua Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | la tua anon key |
| `NEXT_PUBLIC_BRAND_NAME` | `Krunch` |
| `NEXT_PUBLIC_SITE_URL` | l'URL finale (es. `https://krunch.vercel.app`) — puoi aggiungerlo dopo il primo deploy |

3. Premi **Deploy**. Dopo ~1 minuto il sito è online.

Fatto. La home è su `/`, il pannello su `/admin`.

---

## 💻 Sviluppo in locale (opzionale)

```bash
npm install
cp .env.local.example .env.local   # poi inserisci le tue chiavi Supabase
npm run dev                        # apri http://localhost:3000
```

---

## 🗂️ Struttura del progetto

```
src/
├── app/
│   ├── page.tsx                  Home (lista ristoranti)
│   ├── restaurant/[slug]/        Scheda ristorante + menu
│   ├── checkout/                 Checkout (consegna/ritiro, orari, dati)
│   ├── order/[id]/               Conferma ordine
│   ├── api/orders/route.ts       Creazione ordine (ricalcolo prezzi lato server)
│   ├── admin/
│   │   ├── login/                Login admin
│   │   └── (protected)/          Area protetta
│   │       ├── page.tsx          Dashboard ordini realtime
│   │       └── menu/             Gestione menu/ristoranti
│   ├── sitemap.ts / robots.ts    SEO
├── components/                   UI (card, carrello, board ordini, ecc.)
├── context/CartContext.tsx       Stato carrello
├── lib/supabase/                 Client Supabase (browser/server/middleware)
└── middleware.ts                 Protezione rotte /admin
supabase/
├── schema.sql                    Tabelle + sicurezza + storage
└── seed.sql                      Dati di esempio
```

---

## 🔧 Come gestisco il mio locale (senza codice)

1. Vado su `/admin`, faccio login.
2. **Menu & Ristoranti**: aggiungo un ristorante, carico copertina e hero, imposto ordine minimo, costo consegna, orari di prep, aperto/chiuso.
3. Aggiungo **categorie** (Burgers, Pizze, Bevande…) e **prodotti** con foto e prezzo.
4. Gli ordini arrivano in tempo reale nella tab **Ordini**: cambio stato con un tap.

---

## 🛣️ Prossimi step (roadmap)

- **V2 — Pagamenti**: integrazione SumUp (carta, Apple/Google Pay) al checkout.
- **V3 — Notifiche & extra**: SMS (Twilio) e/o push (Firebase), statistiche vendite, storico clienti.

Aggiungiamo questi pezzi quando iniziano ad arrivare ordini veri — non prima.

---

## ⚠️ Note tecniche

- **Sicurezza prezzi**: il totale è sempre ricalcolato lato server in `api/orders` partendo dai prezzi nel database, mai dal browser.
- **Pagina conferma ordine**: usa una funzione Postgres sicura (`get_order_confirmation`) così il cliente vede solo il proprio ordine, senza esporre la tabella ordini.
- **Immagini**: l'admin carica su Supabase Storage (bucket pubblico `krunch-images`) oppure incolla un URL.
- I dati di esempio usano immagini Unsplash come placeholder: sostituiscile dall'admin con le foto reali.
# krunch
