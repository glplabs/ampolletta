# Changelog

## 0.1.7 — December 20, 2026

- Ready for Claude's plugin directory. Installed from the directory (or any marketplace other than `glplabs/ampolletta`), Ampolletta never goes online and shows no update notices of its own: updates come through Claude. It only says *type /reload-plugins* when a chat is still running an older version than the one installed.
- Installed from GitHub, nothing changes for you: once a day it reads the latest version number, and while automatic updates are off the line tells you when a new version is out. `/ampolletta` now explains how to turn automatic updates on from `/plugin`.
- Ampolletta no longer writes any Claude Code file. The `/ampolletta auto` command, which turned automatic updates on by writing to `known_marketplaces.json`, is gone; if you turned them on that way, they stay on.
- The manifest now declares the one host Ampolletta can contact, `raw.githubusercontent.com`, and only for GitHub installs. The README explains both ways to install and what Ampolletta reads, for each.
- Tests: 28 automatic tests pass (the 24 from 0.1.6, with the update tests rewritten, plus tests for directory installs in Italian and English, a chat left behind in a directory install, a development folder, automatic updates already on, and a check that Ampolletta writes no file). `claude plugin validate --profile directory --strict` passes.

## 0.1.6 — December 11, 2026

- Clear for everyone, not just for people who know AI: every message now says what it means and whether you need to do something. `/ampolletta` starts with one line that says how things stand: *All good: you still have room, nothing to do*, *Heads up: a limit is about to run out…*, or *A limit has run out: you can use Claude again when it resets*. Below the limits, *What it means* explains in plain words the 5-hour limit, the 7-day limit and the percentages.
- The notices say what to do: at 90% *Do the important things first*; when a limit runs out, when you can use Claude again. The long-chat line says why (*it uses up the limits faster*) and what to do (*open a new one for your next task*). The chat size says *of what Claude can keep in mind* instead of *of the chat's memory*.
- Update messages in plain words: *version 0.1.7 is installed: type /reload-plugins to use it in this chat*; *version 0.1.7 is out: to get it, type /plugin, pick Ampolletta, then “Update”*. When automatic updates are off in the Claude Code settings, Ampolletta tells you what to ask your AI instead of naming the setting. When all is up to date, `/ampolletta` says *All good: you have the latest version.*
- The version is always visible: it's the last line of `/ampolletta` (`Version 0.1.6`), read from the plugin itself.
- The guide has two new parts, in English and Italian: *What to do when…* (grey line, orange line, 90%, limit reached, long chat, new version) and *Words you'll see* (5-hour and 7-day limits, resets, plan, token, context, plugin, marketplace, `/reload-plugins`).
- Tests: 24 automatic tests pass (the 22 from 0.1.5, rewritten for the new messages, plus two on what `/ampolletta` says when all is well or a limit has run out, in Italian and English). `claude plugin validate` passes with no warnings in Claude Code 2.1.332 and 2.1.345.

## 0.1.5 — December 8, 2026

- Since Claude Code 2.1.334 a plugin can be told twice that a session started. Ampolletta now does its start-up work once per session anyway: one welcome line, one look at GitHub, one check every 10 minutes.
- Checked against the Claude Code news of December 2026, nothing else changes. The long-chat tip stays the same with the new way Claude Code 2.1.336 counts the chat's size (on the auto-compact limit instead of the whole window): it still appears from 150,000 tokens, or earlier when the chat fills 60% of its memory. `/ampolletta` is a command of the plugin, not a skill, so it always answers in the chat. Installing from the app and updating don't change.
- Tests: 22 automatic tests pass (the 21 from 0.1.4 plus one on a double start). `claude plugin validate` passes with no warnings in Claude Code 2.1.332 and 2.1.335.

## 0.1.4 — December 7, 2026

- Fix: the daily check of the latest version no longer passes a time limit option that Claude Code 2.1.332 and earlier don't know. With those versions `claude plugin validate` gave a warning and the check might not run; now it works the same in every version.
- Tests: the 21 automatic tests pass. `claude plugin validate` passes with no warnings in Claude Code 2.1.332 and 2.1.335.

## 0.1.3 — December 6, 2026

- Automatic updates with one command: type `/ampolletta auto` (`/ampolletta automatico` in Italian) once. Claude Code keeps automatic updates off for marketplaces that aren't Anthropic's and only the user can turn them on; the command flips the same switch as `/plugin` › Marketplaces. From then on new versions arrive by themselves in the chats you open next.
- `/ampolletta` shows the version running in the chat and whether automatic updates are on.
- The line tells you when a new version is out (and automatic updates are off), and when a chat still runs an older version than the one installed: `Ampolletta · this chat runs 0.1.3, 0.1.4 is installed: type /reload-plugins`.
- Once a day Ampolletta reads the latest version number from GitHub. It sends nothing about you; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turns the check off.
- Tests: 21 automatic tests pass (the 13 from 0.1.2 plus 8 on versions and automatic updates: new version, a chat left behind, the command turning updates on without touching anything else in the file, updates already on, turned off in settings, not installed from the marketplace, English, test versions). Also tried in the real Claude Code engine with a separate configuration. `claude plugin validate` passes.

## 0.1.2 — December 6, 2026

- Forecast for the weekly limit too: above 70%, the line says when the week runs out at your pace, if that comes before the reset: `Claude · used 12% of these 5 hours · 78% of the week · at this pace it runs out Thursday around 3 PM · resets Saturday at 9:00 AM`. The pace is the one of the last 24 hours, so the forecast doesn't jump at every message; right after installing, or early in the week, it uses the average since the week started. If both forecasts apply, the line keeps the sooner one; `/ampolletta` shows both.
- Claude Ultra: texts now say "Pro, Max, or Ultra". Ultra has no 5-hour limit: the line shows the weekly one only (`Claude · used 12% of the week`).
- Tests: 13 automatic tests pass (the 10 from 0.1.1 plus the weekly forecast in Italian and English, at the 24-hour pace and at the weekly average, and two forecasts together). `claude plugin validate` passes.

## 0.1.1 — November 30, 2026

- The line now says what the percentages mean: `Claude · used 32% of these 5 hours · 18% of the week` (it used to read `now 32% · week 18%`, which didn't say whether it was used or left). With only the weekly limit: `Claude · used 12% of the week`. The numbers are the same ones Claude shows in Settings › Usage.
- `/ampolletta` labels are simply "5-hour limit" and "7-day limit".
- Tests: 10 automatic tests pass (Italian and English; terminal, desktop app, VS Code and mobile; Windows in Italian; account without limits; new case with only the weekly limit). `claude plugin validate` passes.

## 0.1.0 — November 29, 2026

- First release: the line above the prompt box, the orange line above 70% with the forecast and the reset time, notices at 90% and when the limit is reached, the long-chat tip, the `/ampolletta` command, Italian and English.
- Tested live in the Claude app (Code tab) and in the Terminal on Mac; installed from the app by a user.

---

## Versioni (italiano)

### 0.1.7 — 20 dicembre 2026

- Pronta per la libreria dei plugin di Claude. Se l'hai installata dalla libreria (o da un marketplace diverso da `glplabs/ampolletta`), Ampolletta non va mai in rete e non mostra avvisi suoi sugli aggiornamenti: arrivano tramite Claude. Dice solo *scrivi /reload-plugins* quando una chat è rimasta indietro rispetto alla versione installata.
- Se l'hai installata da GitHub non cambia niente: una volta al giorno legge il numero dell'ultima versione e, finché l'aggiornamento automatico è spento, la riga avvisa quando ne esce una nuova. `/ampolletta` ora spiega come accenderlo da `/plugin`.
- Ampolletta non scrive più nessun file di Claude Code. Il comando `/ampolletta automatico`, che accendeva l'aggiornamento automatico scrivendo in `known_marketplaces.json`, non c'è più; se l'avevi acceso così, resta acceso.
- Il manifest dichiara l'unico indirizzo che Ampolletta può contattare, `raw.githubusercontent.com`, e solo per chi l'ha installata da GitHub. La guida spiega i due modi di installarla e cosa legge Ampolletta in ciascun caso.
- Prove: 28 prove automatiche passate (le 24 della 0.1.6, con quelle sugli aggiornamenti riscritte, più prove sull'installazione dalla libreria in italiano e in inglese, una chat rimasta indietro con la libreria, la cartella di prova, l'aggiornamento automatico già acceso e un controllo che non scriva nessun file). `claude plugin validate --profile directory --strict` passato.

### 0.1.6 — 11 dicembre 2026

- Chiara per tutti, non solo per chi conosce le AI: ogni messaggio dice cosa vuol dire e se bisogna fare qualcosa. `/ampolletta` comincia con una riga che dice com'è la situazione: *Tutto a posto: hai ancora margine, non devi fare niente*, *Attenzione: un limite sta per finire…* oppure *Un limite è finito: potrai riprendere a usare Claude quando si ricarica*. Sotto i limiti, *Cosa vuol dire* spiega in parole semplici il limite di 5 ore, quello di 7 giorni e le percentuali.
- Gli avvisi dicono cosa fare: al 90% *Fai prima le cose importanti*; a limite finito, quando puoi riprendere. La riga della chat lunga dice perché (*consuma i limiti più in fretta*) e cosa fare (*per il prossimo lavoro aprine una nuova*). La grandezza della chat dice *di quanto Claude riesce a tenere a mente* invece di *della memoria della chat*.
- Avvisi sugli aggiornamenti in parole semplici: *è installata la versione 0.1.7: scrivi /reload-plugins per usarla in questa chat*; *è uscita la versione 0.1.7: per averla scrivi /plugin, scegli Ampolletta e poi «Aggiorna»*. Se l'aggiornamento automatico è spento nelle impostazioni di Claude Code, Ampolletta dice cosa chiedere alla propria AI invece di nominare l'impostazione. Quando è tutto aggiornato, `/ampolletta` scrive *Tutto a posto: hai l'ultima versione.*
- La versione è sempre in vista: è l'ultima riga di `/ampolletta` (`Versione 0.1.6`), letta dal plugin stesso.
- Nella guida, in italiano e in inglese, due parti nuove: *Cosa fare quando…* (riga grigia, riga arancione, 90%, limite finito, chat lunga, versione nuova) e *Parole che incontri* (limiti di 5 ore e di 7 giorni, si ricarica, piano, token, contesto, plugin, marketplace, `/reload-plugins`).
- Prove: 24 prove automatiche passate (le 22 della 0.1.5, riscritte con i messaggi nuovi, più due su cosa dice `/ampolletta` quando è tutto a posto e quando un limite è finito, in italiano e in inglese). `claude plugin validate` passato senza avvisi con Claude Code 2.1.332 e 2.1.345.

### 0.1.5 — 8 dicembre 2026

- Da Claude Code 2.1.334 un plugin può ricevere due volte l'avviso che la sessione è partita. Ora Ampolletta fa comunque il lavoro dell'avvio una volta sola: un solo benvenuto, una sola lettura da GitHub, un solo controllo ogni 10 minuti.
- Controllata con le novità di Claude Code di dicembre 2026; non cambia altro. Il consiglio sulla chat lunga resta giusto anche col nuovo modo in cui Claude Code 2.1.336 conta la grandezza della chat (sul limite dell'auto-compattazione invece che su tutta la finestra): compare sempre da 150.000 token, o prima se la chat riempie il 60% della sua memoria. `/ampolletta` è un comando del plugin, non una skill, quindi risponde sempre nella chat. Installazione dall'app e aggiornamenti non cambiano.
- Prove: 22 prove automatiche passate (le 21 della 0.1.4 più una sull'avvio doppio). `claude plugin validate` passato senza avvisi con Claude Code 2.1.332 e 2.1.335.

### 0.1.4 — 7 dicembre 2026

- Correzione: il controllo quotidiano dell'ultima versione non passa più un'opzione sul tempo massimo che Claude Code 2.1.332 e precedenti non conoscono. Con quelle versioni `claude plugin validate` dava un avviso e il controllo poteva non partire; ora funziona allo stesso modo in tutte le versioni.
- Prove: le 21 prove automatiche passate. `claude plugin validate` passato senza avvisi con Claude Code 2.1.332 e 2.1.335.

### 0.1.3 — 6 dicembre 2026

- Aggiornamento automatico con un comando: scrivi una volta `/ampolletta automatico`. Per i marketplace che non sono di Anthropic Claude Code tiene spento l'aggiornamento automatico e solo l'utente può accenderlo; il comando fa la stessa cosa dell'interruttore di `/plugin` › Marketplaces. Da lì le versioni nuove arrivano da sole nelle chat che apri dopo.
- `/ampolletta` dice la versione che gira nella chat e se l'aggiornamento automatico è acceso.
- La riga avvisa quando esce una versione nuova (con l'aggiornamento automatico spento) e quando una chat usa ancora una versione più vecchia di quella installata: `Ampolletta · questa chat usa la 0.1.3, è installata la 0.1.4: scrivi /reload-plugins`.
- Una volta al giorno Ampolletta legge su GitHub il numero dell'ultima versione. Non manda niente di tuo; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` spegne il controllo.
- Prove: 21 prove automatiche passate (le 13 della 0.1.2 più 8 su versioni e aggiornamenti: versione nuova, chat rimasta indietro, il comando che accende l'aggiornamento senza toccare il resto del file, già acceso, spento nelle impostazioni, non installata dal marketplace, inglese, versioni di prova). Provata anche nel motore vero di Claude Code con una configurazione separata. `claude plugin validate` passato.

### 0.1.2 — 6 dicembre 2026

- Previsione anche per il limite della settimana: sopra il 70% la riga dice quando finisce la settimana a questo ritmo, se succede prima della ricarica: `Claude · usato 12% in queste 5 ore · 78% della settimana · a questo ritmo finisce giovedì verso le 15 · si ricarica sabato alle 9:00`. Il ritmo è quello delle ultime 24 ore, così la previsione non salta a ogni messaggio; appena installata, o all'inizio della settimana, usa la media dall'inizio della settimana. Se servono tutte e due le previsioni, la riga tiene la più vicina; `/ampolletta` le mostra tutte e due.
- Claude Ultra: i testi dicono «Pro, Max o Ultra». Ultra non ha il limite di 5 ore: la riga mostra solo quello della settimana (`Claude · usato 12% della settimana`).
- Prove: 13 prove automatiche passate (le 10 della 0.1.1, più la previsione della settimana in italiano e in inglese, col ritmo delle 24 ore e con la media della settimana, e due previsioni insieme). `claude plugin validate` passato.

### 0.1.1 — 30 novembre 2026

- La riga dice cosa sono i numeri: `Claude · usato 32% in queste 5 ore · 18% della settimana` (prima era `adesso 32% · settimana 18%`, che non diceva se era usato o rimasto). Con il solo limite settimanale: `Claude · usato 12% della settimana`. Sono gli stessi numeri che Claude mostra in Impostazioni › Utilizzo.
- In `/ampolletta` le voci sono semplicemente «Limite di 5 ore» e «Limite di 7 giorni».
- Prove: 10 prove automatiche passate (italiano e inglese; Terminale, app, VS Code e mobile; Windows in italiano; account senza limiti; caso nuovo con il solo limite settimanale). `claude plugin validate` passato.

### 0.1.0 — 29 novembre 2026

- Prima versione: la riga sopra la casella, arancione sopra il 70% con la previsione e la ricarica, gli avvisi al 90% e a limite finito, il consiglio della chat lunga, il comando `/ampolletta`, italiano e inglese.
- Provata dal vivo nell'app Claude (scheda Code) e nel Terminale su Mac; installata dall'app da utente.
