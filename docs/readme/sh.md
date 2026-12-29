# Coding Agents Template

<p align="center"><a href="../../README.md">English</a> | <a href="./zh.md">简体中文</a> | <a href="./ru.md">Русский</a> | <a href="./es.md">Español</a> | <b>Srpskohrvatski</b></p>

> Skup pravila za AI agente koji pišu kôd. Osnovna pravila iz datoteke `AGENTS.md`, opis stanja projekta, standardi za pojedine tehnologije i skripte za automatsku provjeru određuju kako agenti pišu kôd, održavaju dokumentaciju i predaju izmjene u Git.

## Sadržaj

1. [O projektu](#1-o-projektu)
2. [Prvi koraci](#2-prvi-koraci)
3. [Prilagođavanje projektu](#3-prilagođavanje-projektu)
4. [Svakodnevni rad](#4-svakodnevni-rad)
5. [Standardi pisanja koda](#5-standardi-pisanja-koda)
6. [Povezivanje s alatima](#6-povezivanje-s-alatima)
7. [Kako doprinijeti projektu](#7-kako-doprinijeti-projektu)
8. [Česta pitanja](#8-česta-pitanja)
9. [Zahvale](#9-zahvale)
10. [Licenca](#10-licenca)

---

## 1. O projektu

Repozitorij sadrži predloške pravila ponašanja za AI agente, dokumentaciju o stanju projekta, standarde pisanja koda za pojedine tehnologije te skripte za postavljanje i provjeru bez vanjskih zavisnosti. Dokumenti i skripte međusobno su nezavisni. Možete pokrenuti skriptu za postavljanje cijelog skupa ili preuzeti samo potrebne datoteke.

Ako nije drugačije navedeno, naziv `AGENTS.md` označava datoteku koju ste iz predloška izradili u ciljnom projektu.

### 1.1 Sadržaj repozitorija

- **Predlošci** u direktoriju `templates/` imaju polja koja popunjavate u svom projektu.
  - [templates/AGENTS.md.example](../../templates/AGENTS.md.example) određuje postupak rada, usklađivanje dokumentacije, pravila za commit i pisanje koda, zabrane i naredbu `CCC` / `3C`. Skripta ga sprema kao `AGENTS.md`.
  - [templates/CODEBASE_STATE.md.example](../../templates/CODEBASE_STATE.md.example) služi za opis strukture direktorija, tehnologija, arhitekture, registara ruta, komponenti, servisa, spremišta stanja, dozvola i tipova te pravila za varijable okruženja. Skripta ga sprema kao `CODEBASE_STATE.md`.
  - [templates/CHANGELOG.example](../../templates/CHANGELOG.example) je predložak dnevnika izmjena prema formatu Keep a Changelog 1.1.0. Skripta ga sprema kao `CHANGELOG`.
- **Prateća dokumentacija** automatski se kopira u ciljni projekt, uz izuzetak naveden ispod. Sadržaj možete zadržati za primjer, prilagoditi ili ukloniti.
  - [docs/DECISION_LOG.md](../DECISION_LOG.md) bilježi odluke o arhitekturi, promjene zavisnosti i razloge za prihvaćene kompromise.
  - [docs/TROUBLESHOOTING.md](../TROUBLESHOOTING.md) navodi poznate probleme i njihova rješenja.
  - [docs/extras/SKILLS_RECOMMENDED.md](../extras/SKILLS_RECOMMENDED.md) sadrži popis neobaveznih vještina za rad s dokumentacijom i provjeru commita.
  - [PERSONA.md](../../PERSONA.md) određuje stil razgovora s agentom. Skripta je podrazumijevano ne kopira. Možete je uključiti, urediti ili izbrisati.
- **Ostali direktoriji i datoteke koje nastaju po potrebi**
  - `docs/WIP.md` nastaje po potrebi za praćenje otvorenih zadataka i rada koji se nastavlja kroz više sesija.
  - [code-standards/](../../code-standards/) sadrži standarde po jezicima i razvojnim okvirima.
  - [script/](../../script/) sadrži skripte za postavljanje, Git hookove i hookove za pozive alata agenta. Ne zahtijevaju vanjske pakete.

### 1.2 Osnovne mogućnosti

- **Izbor tehnologije.** Opća pravila (`§0`, `§1`, `§3`) vrijede za sve jezike i razvojne okvire. Pojedinosti o projektu i jeziku dodajete u `§2` i `code-standards/`.
- **Potvrda i granice rada.** Pravila prema RFC-u 2119 zahtijevaju najavu i potvrdu korisnika prije izmjene postojećih datoteka. Dok radi na novoj funkcionalnosti, agent odgađa uređivanje dokumentacije. Postupak `CCC` / `3C` obuhvaća usklađivanje dokumentacije i predaju izmjena.
- **Automatske provjere.** Git hookovi i hookovi za pozive alata provjeravaju commit, blokiraju čitanje osjetljivih datoteka i pokreću linter na izmijenjenoj datoteci bez dodatnih paketa za npm ili Python.
- **Nezavisna upotreba.** Skriptom možete postaviti cijeli skup ili ručno kopirati pojedine dokumente i skripte.

---

## 2. Prvi koraci

Dokumenti i skripte ne zavise jedni od drugih. Možete postaviti cijeli skup ili preuzeti pojedine datoteke.

### 2.1 Skripta za postavljanje

Klonirajte repozitorij pa pokrenite `script/setup.sh` ili `script/setup.ps1`. Skripta kopira predloške i dokumente s popisa [setup-files](../../setup-files) u direktorij novog ili postojećeg projekta.

- Stvara `AGENTS.md`, `CODEBASE_STATE.md`, `CHANGELOG` i prateće datoteke.
- Preskače postojeće datoteke osim ako izričito uključite opciju za prepisivanje.
- Kopira `PERSONA.md` samo ako to zatražite opcijom ili odgovorom na pitanje skripte.

U interaktivnom načinu rada skripta pita za ciljni direktorij i želite li kopirati `PERSONA.md`.

```bash
sh script/setup.sh        # macOS / Linux / Git Bash
./script/setup.ps1        # Windows PowerShell
```

Sve možete zadati i jednom naredbom.

```bash
sh script/setup.sh --target ../your-project --persona --force
./script/setup.ps1 -Target ..\your-project -Persona -Force
```

| Opcija (sh / PowerShell) | Namjena |
| --- | --- |
| `--target` / `-Target` | Ciljni direktorij projekta. Ako ga izostavite, skripta će vas pitati za putanju. |
| `--persona` / `-Persona` | Kopira i `PERSONA.md`. |
| `--force` / `-Force` | Prepisuje postojeće datoteke u ciljnom direktoriju. |

U datoteci [setup-files](../../setup-files) svaki red sadrži jednu putanju ili obrazac (glob). Komentari počinju znakom `#`. Popis trenutno obuhvaća `/templates/*.example`, `/docs/*.md`, `/docs/extras` i `PERSONA.md`.

### 2.2 Uključivanje Git hookova i hookova za pozive alata

> Popis `setup-files` podrazumijevano uključuje samo predloške i dokumentaciju. Prvo kopirajte direktorij `script/` iz ovog repozitorija u korijenski direktorij ciljnog projekta. U ciljnom projektu nakon `git init` pokrenite sljedeće naredbe.

macOS / Linux / Git Bash

```bash
# Uključi samo Git hookove
sh script/install-hooks.sh

# Uključi Git hookove i podesi hookove za pozive alata za odabrane klijente
# Opcije: antigravity | claude | cursor | all (više klijenata odvojite zarezima)
sh script/install-hooks.sh --agent all
```

Windows PowerShell

```powershell
# Uključi samo Git hookove
./script/install-hooks.ps1

# Uključi Git hookove i podesi hookove za pozive alata
./script/install-hooks.ps1 -Agent all
```

#### Git hookovi bez vanjskih zavisnosti

Instalacijska skripta postavlja `core.hooksPath` na `script/git` i time uključuje dva hooka.

- **`script/git/pre-commit`**
  - Ne dopušta da isti commit sadrži usklađivanje dokumentacije (`AGENTS.md`, `CODEBASE_STATE.md`, `CHANGELOG`, `PERSONA.md`, `docs/*`) i izmjene koda ili skripti.
  - Blokira slučajno dodane datoteke `.env` / `.env.*`, uz izuzetke `*.example`, `*.sample` i `*.template`.
  - Provjerava imaju li novi zapisi u datoteci `CHANGELOG` datum i vrijeme u obliku `YYYY-MM-DD HH:MM`. Odbija zapise koji počinju oznakom vrste commita poput `feat:` ili `fix:`.
  - Automatski pokreće `./node_modules/.bin/lint-staged` ako je instaliran.
- **`script/git/commit-msg`**
  - Zahtijeva poruke na engleskom i odbija kineske, japanske i korejske znakove (CJK).
  - Zabranjuje završne retke `Co-authored-by:`.
  - Provjerava naslov prema formatu Conventional Commits `<type>(<scope>): <lowercase description>`. Podržava `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `perf`, `test` i `build`, kao i naslove koje generira Git (`Merge`, `Revert`, `fixup!`, `squash!`).
  - Odbija naslov koji završava tačkom `.` i upozorava ako je duži od 72 znaka.

#### Hookovi za pozive alata (PreToolUse / PostToolUse)

Koriste samo ugrađene module iz Node.js >= 18. Uz opciju `--agent` / `-Agent` instalacijska skripta poziva `script/agent/install.mjs` da upiše postavke hookova ili ih spoji s postojećim postavkama odabranih klijenata.

| Klijent | Datoteka s postavkama |
| --- | --- |
| `antigravity` | `.agents/hooks.json` |
| `claude` | `.claude/settings.json` |
| `cursor` | `.cursor/hooks.json` |

Paket sadrži dvije skripte za provjeru poziva alata i jedinične testove.

- **`script/agent/guard.mjs`** (PreToolUse)
  - Blokira čitanje stvarnih konfiguracijskih datoteka alatima za čitanje ili naredbama ljuske (`.env*`, `.yml`, `.yaml`, `.toml`, `.ini`, `.properties`, `.conf`, `.json` i `*config*` koje nisu izvorni kôd). Dopušta `*.example*`, `*.sample*`, `*.template*` i `package.json`.
  - Blokira nepotvrđene naredbe za instalaciju paketa (`npm`, `pnpm`, `yarn`, `bun`, `pip`, `uv`, `poetry`, `cargo`, `go get` i druge). Za izričitu dozvolu postavite `CCC_ALLOW_INSTALL=1`.
  - Blokira dodavanje svih izmjena odjednom (`git add .`, `git add -A`, `git add --all`, `git add *`) i destruktivne naredbe (`rm -rf /`, `git push --force` / `-f`).
- **`script/agent/post-edit.mjs`** (PostToolUse)
  - Nakon izmjene ili upisa datoteke tipa `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.vue` ili `.svelte` pokreće `eslint --quiet` na toj datoteci i vraća rezultate ako postoji `./node_modules/.bin/eslint`.
- **`script/agent/guard.test.mjs`** (jedinični testovi)
  - Naredbom `node --test script/agent/guard.test.mjs` provjerite ponašanje skripti `guard.mjs` i `install.mjs`.

### 2.3 Nakon postavljanja

1. Popunite polja `TODO` u odjeljku `§2` datoteke `AGENTS.md` prema [uputama u §3](#3-prilagođavanje-projektu) i preuzmite odgovarajuća pravila iz [§5](#5-standardi-pisanja-koda).
2. U `CODEBASE_STATE.md` unesite pregled direktorija, tabelu tehnologija, opis arhitekture i pravila projekta.
3. Zabilježite poznate probleme u `docs/TROUBLESHOOTING.md`, a dosadašnje tehničke odluke u `docs/DECISION_LOG.md`.
4. Po želji instalirajte vještine s [popisa preporuka](../extras/SKILLS_RECOMMENDED.md), npr. skup `ccc`, `changelog-principle` i `humanizer-zh`.

---

## 3. Prilagođavanje projektu

### 3.1 Podešavanje AGENTS.md

Datoteka `AGENTS.md` ima sedam odjeljaka (`§0`–`§6`).

| Odjeljak | Sadržaj | Prilagođavanje |
| --- | --- | --- |
| `§0 General Rules` | Ciklus rada, odgađanje izmjena dokumentacije i pokretanje usklađivanja, pravila za commit, dijagrame i učitavanje vještina | Obično ostaje nepromijenjen |
| `§1 Language-Agnostic, General Coding Rules` | Opseg rada, nepromjenjive veze imena i vrijednosti, jedna odgovornost, petlje i API modula koji objedinjuju izvoze | Dopunite ili zamijenite prema jeziku |
| `§2 Project and Stack-Specific Rules` | Uloga i tehnologije projekta (`2.1`), integracija s razvojnim okvirom (`2.2`), imenovanje (`2.3`) | **Obavezno** popunite polja `TODO` |
| `§3 Forbidden` | Sigurnost izmjena, ograničenja za dokumentaciju i Git, zabrane vezane za kôd, arhitekturu i izvršavanje naredbi | Dopunite po potrebi |
| `§4 Quick Commands` | Naredba `CCC` / `3C` za usklađivanje dokumentacije i commit | Obično ostaje nepromijenjen |
| `§5 Documentation Map` | Pregled datoteka `CODEBASE_STATE.md`, `docs/*` i `CHANGELOG` | Po potrebi prilagodite putanje |
| `§6 Agent Persona` | Neobavezno uključivanje `@PERSONA.md` | Uklonite ako ne koristite |

Prvo zamijenite tri oznake `TODO` u `§2` prema ovom primjeru.

```markdown
## §2. Project and Stack-Specific Rules

### 2.1 Role and Context

You are an AI coding assistant maintaining [project_name] — a Vue 3 + TypeScript web application.

### 2.2 Framework Integration Rules

- **2.2.1 Strict UI separation:** Components render UI only; keep business logic out of component files except component-local state.
- **2.2.2 Services and stores:** Route all API calls through `src/services/`; store cross-component state in Pinia stores under `src/store/`.

### 2.3 Naming Conventions

- **2.3.1 Files:** `kebab-case` (e.g., `user-profile.vue`, `api-service.ts`).
- **2.3.2 Components:** `PascalCase` (e.g., `UserProfile`, `BaseButton`).
- **2.3.3 Routes:** `kebab-case` paths (`/user/profile-detail`); `PascalCase` route names (`UserProfile`).
- **2.3.4 Composables and stores:** `camelCase` with `use` prefix (`useUserStore`), source files in `kebab-case` without prefix (`user-store.ts`).
- **2.3.5 Services and constants:** Services in `kebab-case` (`user-api.ts`); constants in `UPPER_SNAKE_CASE`.
```

Pravila za pojedine jezike već postoje u direktoriju `code-standards/` (vidi [§5](#5-standardi-pisanja-koda)). Prema jezicima projekta njima dopunite ili zamijenite pravila u `§1` / `§2` datoteke `AGENTS.md`.

> Predložak `AGENTS.md` napisan je na engleskom da bi različiti modeli što sličnije tumačili upute i trošili manje tokena konteksta. Ako tim radije koristi kineski, prilagodite uputu u prvom redu datoteke.

### 3.2 Podešavanje CODEBASE_STATE.md

Popunite odjeljke `§1`–`§13` datoteke `CODEBASE_STATE.md` prema projektu. Uklonite nepotrebne odjeljke i primjere iz predloška (blokove `Eg.`).

- **`§1 Directory Map`** prikazuje hijerarhiju glavnih direktorija. Ne nabrajajte svaku datoteku.
- **`§2 Tech Stack`** sadrži tabelu tehnologija kao u sljedećem primjeru.

```markdown
## 2. Tech Stack

| Layer        | Choice | Notes |
| ------------ | ------ | ----- |
| UI framework | Vue 3  | SFC + `<script setup lang="ts">` |
| Language     | TypeScript | Strict mode, no `any` |
| Bundler      | Vite 5 | `@` → `./src` |
| Styling      | Tailwind CSS | Utility-first |
| State        | Pinia  | `src/store/` |
| HTTP Client  | Axios  | `src/services/` |
```

- **`§3 Architecture Overview`** opisuje arhitekturu sistema. Po potrebi dodajte dijagrame u blokovima koda Mermaid.
- **Registri `§4`–`§9`** redom navode `Routes`, `Components`, `Services`, `Stores`, `Permissions` i `Types`. Agenti prije pisanja koda mogu provjeriti koja su imena već zauzeta. Uklonite registre koje ne koristite.
- **Tehnička pravila `§10`–`§13`** obuhvaćaju CSS, putanje i zahtjeve API-ja, razgraničenje globalnog i lokalnog stanja komponenti te datoteke s varijablama okruženja i način njihovog učitavanja.

### 3.3 Predložak za stil razgovora

[PERSONA.md](../../PERSONA.md) je neobavezan predložak za stil razgovora s agentom. Skripta ga kopira samo uz `--persona` / `-Persona`. Odjeljak `§6` datoteke `AGENTS.md` uključuje ga putem `@PERSONA.md`.

Prilagodite ton i granice komunikacije svom timu. Ako ne želite podešavati stil razgovora, uklonite `§6` iz `AGENTS.md` i datoteku `PERSONA.md` iz ciljnog projekta.

---

## 4. Svakodnevni rad

Postupak odgovara odjeljcima `§0`, `§1`, `§3` i `§4` datoteke `AGENTS.md`. Prema RFC-u 2119 oznake **MUST** / **MUST NOT** znače obavezu ili zabranu. **SHOULD** / **SHOULD NOT** su snažne preporuke od kojih svako odstupanje treba obrazložiti. Tekst bez oznake i **MAY** daju neobavezne smjernice.

### 4.1 Provjere, najava i potvrda prije izmjena

- **Ciklus ReAct i zastoj (`§0.1.7`).** Agent razmatra sljedeći korak, djeluje i promatra rezultat. Postupak prilagođava izvornom kodu, rezultatima alata i odgovorima korisnika. Ako nakon dva pokušaja istim pristupom ne može dalje, mora stati i objasniti situaciju.
- **Najava izmjena i potvrda korisnika (`§1.1.1`, `§1.1.2`).**
  - Dopušteni načini rada su `confirming` (razjašnjavanje zahtjeva), `coding` (razvoj i ispravke), `boilerplating` (postavljanje strukture i predložaka) i `first-glimpse review` (prvi pregled bez izmjena).
  - Prije izmjene ili stvaranja datoteke agent mora pročitati relevantne postojeće datoteke, prikazati blok s poljima `MODE` i `FILES` i konkretan plan izmjena te u pravilu pričekati izričito odobrenje korisnika.
  - Čekanje se može preskočiti samo ako je korisnik tačno odredio datoteke i izmjene bez preostalih odluka o izvedbi ili izričito zatražio da se odmah krene s radom. Izmjene moraju ostati u odobrenim ili zadanim granicama.
- **Provjere prije pisanja koda (`§0.1.6`).** Prekopirajte ovaj popis u plan i provjerite svaku stavku.
  - Agent je naveo način rada i ciljne datoteke te predstavio konkretan plan koji je korisnik odobrio, osim ako su dokazivo ispunjeni uvjeti izuzetka iz `§1.1.2` (`§1.1.1`, `§1.1.2`).
  - U `docs/WIP.md` i `CODEBASE_STATE.md` provjereni su dijelovi projekta na kojima se radi i struktura direktorija.
  - U izvornom kodu provjereni su postojeći ključevi, rute, spremišta stanja i servisi da se imena ne bi ponavljala. Kôd ima prednost pred dokumentacijom.
  - U `docs/DECISION_LOG.md` provjerene su odluke o arhitekturi i zavisnostima. Prije promjene pristupa treba prijaviti neslaganja.
  - Postojeće ciljne datoteke pročitane su prije uređivanja (`§3.1.3`).
  - Izmjene su ograničene na odobrene datoteke i opseg rada (`§3.1.1`). Tokom razvoja funkcionalnosti ne mijenjaju se `CODEBASE_STATE.md`, `CHANGELOG`, `docs/*` ni `AGENTS.md` (`§3.2.1`).
- **Podagenti (`§0.1.8`).** Podagenti su dopušteni, ali po mogućnosti izbjegavajte one koji nasljeđuju kontekst sesije (fork). Ako obim posla zahtijeva podagente, a korisnik ih nije tražio, prethodno zatražite dozvolu.

### 4.2 Ograničenja tokom razvoja

- **Opseg rada (`§1.1.1`, `§3.1`).** Ne preuređujte niti mijenjajte nepovezani kôd na svoju ruku. Ako korisnik traži samo istraživanje ili objašnjenje, ne mijenjajte datoteke.
- **Zavisnosti i postavke (`§1.1.4`, `§3.1.4`, `§3.4.2`).** Prije dodavanja zavisnosti navedite imena paketa i pričekajte potvrdu. Razloge zabilježite u `docs/DECISION_LOG.md`. Ne čitajte stvarne konfiguracijske datoteke poput `.env`, `.yaml` ili `.yml`. Dopušteni su samo `*.example`, `package.json` i konfiguracijske datoteke razvojnog okvira.
- **Izmjene registara (`§1.1.3`, `§3.3.5`).** Kad uklonite rutu, spremište stanja ili servis, pri usklađivanju dokumentacije premjestite zapis na kraj odgovarajuće tabele i precrtajte ga. Nemojte ga izbrisati bez traga. Ne mijenjajte imena izvezenih simbola ni putanje API-ja bez obavijesti.

### 4.3 Usklađivanje dokumentacije i commit uz CCC / 3C

Tokom razvoja odgodite izmjene projektne dokumentacije. Kad završi zadatak, agent predlaže pokretanje `CCC` / `3C`. Korisnik ga može pokrenuti i zahtjevom poput `"sync the docs"`, `"prep for commit"` ili `"fill in the changelog"`. Tri koraka uvijek slijede ovim redom.

1. **Changelog.** Ažurirajte `CHANGELOG` prema formatu Keep a Changelog 1.1.0. Prvo učitajte `ccc-changelog` / `changelog-principle` i prođite popis provjera. Preskočite ovaj korak ako ste mijenjali samo dokumentaciju ili preuredili kôd bez vidljivih promjena za korisnika.
2. **Codebase.** Ažurirajte `CODEBASE_STATE.md`, `docs/DECISION_LOG.md` i `docs/WIP.md` samo ako se promijenila struktura direktorija, raspored modula, javni API ili odluka o arhitekturi.
3. **Commit.** Slijedite Conventional Commits 1.0.0. Pišite na engleskom, u imperativu, malim slovima i bez završne tačke. Za svaku nezavisnu namjeru napravite zaseban commit. **Odvojite izmjene koda od usklađivanja dokumentacije** (prvo kôd, zatim `docs:`). Uz `git add` navedite tačne putanje. Ne koristite `git add .` / `git add -A` ni završne retke `Co-authored-by:`. Prije predaje alatom za pitanja zatražite potvrdu svih poruka odjednom.

### 4.4 Vještine i dijagrami

- **Upravljanje vještinama (`§0.5`).** Uređujte samo izvornu datoteku `.agents/skills/<name>/SKILL.md`. Vještine učitavajte ugrađenim mehanizmom agenta. Ne čitajte `SKILL.md` direktno alatima za čitanje datoteka i ne uređujte instalirane kopije. [Popis preporučenih vještina](../extras/SKILLS_RECOMMENDED.md) uključuje `ccc`, `ccc-commit`, `ccc-changelog`, `ccc-codebase`, `changelog-principle`, `humanizer`, `humanizer-zh` i `qu-ai-wei`.
- **Formati dijagrama (`§0.4`).** Za dijagrame toka, arhitekture i slijeda te ostale dijagrame s blokovima i vezama koristite Mermaid. ASCII koristite samo za prikaz stabla direktorija. Ostale dijagrame spremite kao zasebne SVG datoteke i povežite ih iz dokumentacije.

---

## 5. Standardi pisanja koda

### 5.1 Pravila po jezicima

Direktorij `code-standards/` sadrži nezavisne skupove pravila po jezicima i razvojnim okvirima. Uključite ih prema [uputama za AGENTS.md u §3.1](#31-podešavanje-agentsmd).

| Jezik ili razvojni okvir | Datoteka | Stanje | Obuhvat |
| --- | --- | --- | --- |
| TypeScript | [code-standards/typescript.md](../../code-standards/typescript.md) | Dostupno | Zabrana `var` i `any`, tipovi za Props/Emits, funkcije s jednom odgovornošću i praznim redovima između logičkih cjelina, dokumentacijski komentari i upućivanje na specifikaciju u kodu, `LiteralUnion<T>`, prolazak kroz nizove i objekte i obična petlja `for` |
| Java | [code-standards/java.md](../../code-standards/java.md) | Dostupno | Prednost za `final`, eksplicitni javni tipovi, zaštita od vrijednosti null (`Optional`), metode s jednom odgovornošću i praznim redovima između koraka, Javadoc i upućivanje na specifikaciju u kodu, Stream, `entrySet()`, obična petlja `for`, granice i imenovanje paketa |
| Spring Boot | [code-standards/spring-boot.md](../../code-standards/spring-boot.md) | Dostupno | Slojevi `Controller → Manager → Service → DAO`, jedinstven oblik odgovora, vezivanje podataka uz `@RequestParam` i `@RequestBody`, podjela na Entity i DTO, verzije API-ja, provjere na serveru i pravila čitanja postavki |
| Vue 3 | [code-standards/vue3.md](../../code-standards/vue3.md) | U pripremi | Datoteka postoji, pravila još nisu unesena |

Primjena

1. Izaberite odgovarajuću datoteku u `code-standards/`. Njenim pravilima dopunite ili zamijenite `§1` (opća pravila) ili `§2` (projekt i tehnologije) u datoteci `AGENTS.md` svog projekta.
2. Za drugi jezik dodajte u `code-standards/` datoteku s imenom u obliku `kebab-case`, npr. `python.md` ili `go.md`.

### 5.2 Predlošci za pojedine tehnologije

U direktoriju [templates/](../../templates/) trenutno su opći predlošci koji ne zahtijevaju određenu tehnologiju. Tabela prikazuje i planirane predloške.

| Tehnologija | Putanja | Stanje | Napomena |
| --- | --- | --- | --- |
| Opći predložak | [templates/](../../templates/) | Dostupno | Osnovni predlošci za sve tehnologije (`AGENTS.md.example`, `CODEBASE_STATE.md.example`, `CHANGELOG.example`) |
| Vue 3 | `templates/vue3/` | U planu | Pravila za Vue 3 + TypeScript + Vite + Pinia |
| React | `templates/react/` | U planu | Bit će dodano naknadno |
| Svelte | `templates/svelte/` | U planu | Bit će dodano naknadno |
| Node.js | `templates/nodejs/` | U planu | Bit će dodano naknadno |

Dok ti predlošci ne budu spremni, kopirajte opće predloške [skriptom iz §2.1](#21-skripta-za-postavljanje) i dodajte pravila iz `code-standards/`.

---

## 6. Povezivanje s alatima

Datoteka `AGENTS.md` slijedi otvoreni format [AGENTS.md](https://agents.md/). Većina klijenata čita je direktno uz osnovne postavke. Za ostale slijede posebne upute.

### 6.1 Osnovne postavke

Stavite `AGENTS.md` u korijenski direktorij repozitorija. Ako repozitorij sadrži više paketa, svaki paket može imati i vlastiti `AGENTS.md`. Prednost ima onaj najbliži datoteci koju uređujete.

### 6.2 Claude Code

Novije verzije alata Claude Code direktno čitaju `AGENTS.md` ako projekt nema `CLAUDE.md`. Starije čitaju samo `CLAUDE.md`. Napravite datoteku `.claude/CLAUDE.md` sa samo jednim redom.

```markdown
@AGENTS.md
```

### 6.3 Gemini CLI

`.gemini/settings.json`:

```json
{ "context": { "fileName": "AGENTS.md" } }
```

### 6.4 Aider

`.aider.conf.yml`:

```yaml
read: AGENTS.md
```

### 6.5 Klijenti koji podržavaju hookove za pozive alata

Za Antigravity, Claude Code i Cursor [instalacijska skripta iz §2.2](#22-uključivanje-git-hookova-i-hookova-za-pozive-alata) može automatski izraditi postavke hookova ili ih spojiti s postojećim postavkama.

---

## 7. Kako doprinijeti projektu

Možete prijaviti problem (Issue) ili poslati prijedlog izmjena (Pull Request).

### 7.1 Gdje možete pomoći

- **Jezični standardi.** Proširite postojeća pravila ili dodajte pravila za druge programske jezike.
- **Predlošci za tehnologije.** Pripremite predloške za određene kombinacije tehnologija.
- **Opći predlošci i dokumentacija.** Poboljšajte predloške, popis preporučenih vještina i višejezičnu dokumentaciju.
- **Skripte i hookovi.** Poboljšajte podršku za različite platforme, provjere i pokrivenost testovima za skripte za postavljanje, Git hookove i hookove za pozive alata.

### 7.2 Pravila repozitorija i predaje izmjena

- **Bez vanjskih zavisnosti.** U `script/git/` i `script/agent/` ne dodajte vanjske pakete za npm ili Python. Za Node.js >= 18 koristite samo ugrađene ESM module. Skripte ljuske moraju imati završetke redova LF i za svaki slučaj uklanjati znakove `\r`. Nove skripte za postavljanje ili instalaciju trebale bi imati verzije za `sh` i PowerShell.
- **Usklađenost predložaka.** Zajednička pravila rada moraju se podudarati u projektu i općim predlošcima. Predlošci moraju ostati nezavisni od izbora tehnologije.
- **Jezik i imenovanje.** Pišite `AGENTS.md` i tekst predložaka na engleskom. Za datoteke protokola u korijenskom direktoriju koristite `UPPER_SNAKE_CASE`, a za standarde i skripte `kebab-case`.
- **Poruke commita.** Pišite na engleskom prema Conventional Commits 1.0.0, bez završne tačke i redaka `Co-authored-by:`. Izmjene koda i skripti predajte odvojeno od usklađivanja dokumentacije (`AGENTS.md`, `CHANGELOG`, `docs/*` i slično).
- **Lokalna provjera.** Prije commita uključite lokalne Git hookove naredbom `sh script/install-hooks.sh` ili `./script/install-hooks.ps1`. Ako mijenjate `script/agent/`, pokrenite `node --test script/agent/guard.test.mjs` i provjerite prolaze li testovi.

---

## 8. Česta pitanja

### 8.1 Moram li popuniti sve odjeljke datoteke AGENTS.md?

Ne. Zadržite opća pravila i popunite polja `TODO` u `§2` prema projektu. Neobavezne module koje ne koristite možete ukloniti.

### 8.2 Može li sam AGENTS.md spriječiti agenta da čita .env ili preda osjetljive datoteke?

Ne može to pouzdano spriječiti. `AGENTS.md` daje upute modelu, a za dosljednu provedbu zabrana potrebne su i programske provjere. Uključite [Git hookove i hookove za pozive alata iz §2.2](#22-uključivanje-git-hookova-i-hookova-za-pozive-alata) da blokirate čitanje osjetljivih postavki, nepotvrđene instalacije zavisnosti, dodavanje svih izmjena naredbom `git add` i slučajnu predaju datoteka `.env`.

### 8.3 Zašto predložak zahtijeva engleski u AGENTS.md i porukama commita?

Ista uputa na engleskom zauzima manje tokena konteksta nego na kineskom. Engleski u `AGENTS.md` smanjuje i razlike u tumačenju uputa među modelima i alatima.

Poruke na engleskom odgovaraju provjerama u `script/git/commit-msg`.

Ako projekt zahtijeva pravila ili poruke na kineskom, prilagodite `AGENTS.md` i odgovarajuće hookove.

### 8.4 Jesu li vještine iz docs/extras/SKILLS_RECOMMENDED.md obavezne?

Ne. Agenti i bez njih slijede pravila iz `AGENTS.md`. Za sve provjere formata poruka commita i dnevnika izmjena u postupku `CCC` / `3C` preporučujemo skup `ccc` i `changelog-principle`.

---

## 9. Zahvale

Predložak se temelji na otvorenom formatu [AGENTS.md](https://agents.md/). Poruke commita slijede [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/), a dnevnik izmjena [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

---

## 10. Licenca

[MIT + NO CLAUDE License (MITNC-1.0)](../../LICENSE)
