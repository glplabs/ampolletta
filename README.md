# Ampolletta

**Claude's usage limits, always in view, in plain words.** · *I limiti di Claude sempre in vista, in parole semplici.*

![Ampolletta](ampolletta/.claude-plugin/icon.png)

Ampolletta is a free plugin by [GLP Labs](https://glplabs.eu) for Claude Code: the Code tab of the Claude desktop app, the Terminal and VS Code. It adds one quiet line above the box where you type:

```
Claude · used 32% of these 5 hours · 18% of the week
```

- The percentages are how much of your plan's 5-hour and 7-day limits you have **used**, the same numbers Claude shows in Settings › Usage.
- Above 70% the line turns orange and tells you when you'll run out at your current pace and when the limit resets: `Claude · used 78% of these 5 hours · at this pace you run out around 3:28 PM · resets at 6:00 PM`.
- The weekly limit gets its own forecast too, at the pace of the last 24 hours: `78% of the week · at this pace it runs out Thursday around 3 PM · resets Saturday at 9:00 AM`. If both forecasts apply, the line keeps the sooner one.
- A short notice appears only twice: at 90% and when a limit is reached, with the reset time.
- When a chat gets long, a second line suggests starting a new one: long chats use up the limits faster.
- `/ampolletta` says first whether all is well or what to do, then shows every limit in detail, explains what the numbers mean, tells GitHub installs whether automatic updates are on, and ends with the version running in this chat (`Version 0.1.7`).

The name comes from the *ampolletta*, the half-hour sandglass sailors turned at every watch.

## Examples

1. **Plan your afternoon.** You start a long task at 2 PM. The line reads `Claude · used 78% of these 5 hours · at this pace you run out around 3:28 PM · resets at 6:00 PM`: you know to finish the important part first, or wait for the reset.
2. **No surprises at the limit.** At 90% a short notice tells you, once, when the limit resets; when it runs out, another one tells you when you can start again.
3. **Make the limits last.** After hours in the same chat, a second line says `This chat is long and uses up the limits faster: open a new one for your next task`. Opening a new session for the next task makes every message cheaper.
4. **Check the details.** Type `/ampolletta` to see both limits, their reset times and how big the current chat is.

## What to do when…

- **The line is grey:** all good, nothing to do. `/ampolletta` says *All good: you still have room*.
- **The line turns orange (70% or more):** a limit is getting close. Do the important things first; if the line says when you'll run out, that's the time to plan around. Or wait: at the time shown after *resets* the limit starts again from zero.
- **A notice says you've used 90%:** same as above, with less room left.
- **It says *limit reached*:** Claude won't take new requests until the time shown after *resets*. Nothing is lost: when the limit resets, carry on where you left off.
- **It says *This chat is long*:** finish what you're doing, then open a new chat for the next task. A long chat makes Claude re-read everything at every message, which uses the limits faster.
- **It says *type /reload-plugins*, or (GitHub installs only) that a new version is out:** do exactly what the line says. Ampolletta keeps working in the meantime.

## Words you'll see

- **5-hour limit**: how much you can use Claude in a 5-hour stretch. It starts again from zero by itself at the time shown.
- **7-day limit (week)**: how much you can use Claude in a week, across all your chats. It also resets by itself.
- **Resets**: the moment a limit starts again from zero.
- **Plan (Pro, Max, Ultra)**: the paid Claude subscriptions. Only these report usage limits, so only with these Ampolletta has numbers to show.
- **Token**: a small piece of text, roughly part of a word. Claude counts everything it reads and writes in tokens.
- **What Claude can keep in mind (context)**: how much of the chat Claude can hold at once. When it fills up, the chat gets slow and costly: time for a new one.
- **Plugin**: an add-on for Claude Code. Ampolletta is one.
- **Marketplace**: the list a plugin is installed from: Claude's plugin directory, or `glplabs/ampolletta` on GitHub.
- **`/reload-plugins`**: makes an open chat use the newest installed plugins, without reopening the app.

## Requirements

- A Claude **Pro, Max, or Ultra** plan: only paid plans report usage limits. Ultra has no 5-hour limit, so the line shows the weekly one only. On other accounts the line says so.
- A recent Claude desktop app or Claude Code, on Mac, Windows or Linux. Ampolletta works wherever Claude Code runs (desktop Code tab, Terminal, VS Code); tested on Mac.
- It does not run in the regular claude.ai chat: plugins that draw on screen and read usage figures exist only in Claude Code. In the chat, your usage is under Settings › Usage.

## Install

**From Claude's plugin directory:** if you find Ampolletta there, install it from there. Updates then reach you through Claude, by themselves, and Ampolletta never contacts GitHub.

**From GitHub, in the Claude desktop app, no Terminal:**

1. Open **Plugins** (in the sidebar, or **+** next to the prompt box › Plugins › Manage plugins).
2. Click **Add** › **Add marketplace** › **Add from a repository**, and enter `glplabs/ampolletta`.
3. Next to Ampolletta, click **Add to this computer**, then **Continue**. Claude warns that plugins can run code: Ampolletta only checks your system language (see below) and sends nothing about you anywhere.
4. Open a new session: the line appears above the prompt box after the first reply.
5. Turn on automatic updates for the ampolletta marketplace, so it keeps itself up to date (see Updates).

**From GitHub, in a terminal session:**

```
/plugin install ampolletta --marketplace glplabs/ampolletta
```

To remove it: **Plugins** › Ampolletta › **⋯** › remove (or `/plugin uninstall ampolletta`).

## Updates

- **Installed from Claude's plugin directory:** nothing to do. Updates come through Claude. Ampolletta shows no update notices of its own, only *type /reload-plugins* when a chat is still running an older version than the one installed.
- **Installed from GitHub (`glplabs/ampolletta`):** Claude Code keeps automatic updates off for marketplaces that aren't Anthropic's, and only you can turn them on. In a terminal session type `/plugin`, open the **Marketplaces** tab, pick ampolletta and turn auto-update on; in the app, **Plugins** › **Add** › **Manage marketplaces** › **⋯** next to ampolletta. From then on new versions download by themselves and reach every chat you open afterwards; in a chat that is already open, type `/reload-plugins`. While auto-update is off, the line tells you when a new version is out, and `/ampolletta` says how to turn it on.
- **By hand, from the app:** **Plugins** › **Add** › **Manage marketplaces** › **⋯** next to ampolletta › **Check for updates**, then **Plugins** › Ampolletta › **Update**.
- Up to version 0.1.6 the command `/ampolletta auto` turned auto-update on by writing to a Claude Code file. Since 0.1.7 that command is gone and Ampolletta writes no Claude Code file: if you turned it on that way, it stays on.

## What it runs, reads and sends

- **This plugin is a mod: it loads its own code inside Claude Code.** To turn it off, disable the plugin under `/plugin`.
- It reads the usage figures Claude Code already has (the same ones as the status line: the 5-hour and 7-day limits, their reset time, the size of the current chat). It does not read your messages, your files or your Claude login.
- Once per session it checks your system language, to speak Italian if your computer is in Italian and English otherwise: on a Mac it runs `/usr/bin/defaults read -g AppleLanguages`, on Windows `reg query "HKCU\Control Panel\International" /v LocaleName` (read only), on Linux it reads `LANG`.
- It keeps a few numbers on your computer (recent readings of the 5-hour and weekly limits, to estimate your pace, which notices it already showed, and when it last looked for a new version).
- It reads, and never writes, Claude Code files in `~/.claude/plugins`: `installed_plugins.json`, to know where it was installed from and which version is installed. Only for GitHub installs it also reads `known_marketplaces.json` and the `extraKnownMarketplaces` setting, to know whether automatic updates are on.
- Installed from Claude's plugin directory, it never goes online. Installed from GitHub, once a day it reads the latest version number from GitHub (`raw.githubusercontent.com/glplabs/ampolletta/main/ampolletta/.claude-plugin/plugin.json`, the only host in its manifest). It sends nothing about you or your usage; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turns the check off. No server, no analytics.
- It reads a few environment variables: `HOME`, `USERPROFILE` and `CLAUDE_CONFIG_DIR` to find the Claude Code folder, `LANG` and `AMPOLLETTA_LANG` for the language, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` to skip the version check.
- It adds the `/ampolletta` command and draws its line above the box where you type; it shows its notices as short pop-up messages. It changes no settings.
- The first time it starts it shows one short welcome line, once.

## Italiano

Ampolletta è un plugin gratuito di GLP Labs per Claude Code (scheda Code dell'app Claude, Terminale, VS Code). Ampolletta è una «mod»: carica il proprio codice dentro Claude Code. Per spegnerla si disattiva il plugin in `/plugin`. Mostra sopra la casella dove scrivi una riga piccola e grigia, `Claude · usato 32% in queste 5 ore · 18% della settimana`: è quanto hai usato dei limiti di 5 ore e di 7 giorni, gli stessi numeri che Claude mostra in Impostazioni › Utilizzo. Sopra il 70% diventa arancione e dice a che ora finisci a questo ritmo e quando si ricarica. Anche per la settimana dice quando finisce, al ritmo delle ultime 24 ore: `78% della settimana · a questo ritmo finisce giovedì verso le 15 · si ricarica sabato alle 9:00`. Avvisa solo al 90% e quando il limite è finito; quando la chat è lunga consiglia di aprirne una nuova. `/ampolletta` mostra i dettagli. Funziona dove gira Claude Code: Mac, Windows e Linux (provata su Mac). Parla italiano se il computer è in italiano. Non funziona nella chat normale di claude.ai, dove i limiti sono in Impostazioni › Utilizzo. Serve un piano Pro, Max o Ultra (con Ultra c'è solo il limite della settimana). Non legge i tuoi messaggi né il tuo accesso a Claude; non scrive nessun file di Claude Code. Se l'hai installata dalla libreria dei plugin di Claude non va mai in rete; se l'hai installata da GitHub legge solo, una volta al giorno, il numero dell'ultima versione su GitHub (raw.githubusercontent.com), senza mandare niente di tuo.

**Installare dalla libreria dei plugin di Claude:** se trovi Ampolletta lì, installala da lì: gli aggiornamenti arrivano da soli tramite Claude e Ampolletta non va mai su GitHub.

**Installare da GitHub, dall'app Claude, senza Terminale:** **Plugin** (nella barra a sinistra) › **Aggiungi** › **Aggiungi marketplace** › **Aggiungi da un repository** › scrivi `glplabs/ampolletta` › accanto ad Ampolletta **Aggiungi a questo computer** › **Continua**. L'avviso che «potrebbe eseguire codice» compare per tutti i plugin di questo tipo: Ampolletta legge solo la lingua del computer e non manda niente di tuo. Poi apri una sessione nuova. Per toglierla: Plugin › Ampolletta › ⋯.

**Cosa fare quando…**

- **La riga è grigia:** tutto a posto, non devi fare niente. `/ampolletta` scrive *Tutto a posto: hai ancora margine*.
- **La riga diventa arancione (70% o più):** un limite si avvicina. Fai prima le cose importanti; se la riga dice a che ora finisci, organizzati su quell'ora. Oppure aspetta: all'ora scritta dopo *si ricarica* il limite riparte da zero.
- **Un avviso dice che sei al 90%:** come sopra, con meno margine.
- **Dice *limite finito*:** Claude non prende nuove richieste fino all'ora scritta dopo *si ricarica*. Non si perde niente: quando si ricarica riprendi da dove eri.
- **Dice *Questa chat è lunga*:** finisci quello che stai facendo, poi apri una chat nuova per il lavoro dopo. In una chat lunga Claude rilegge tutto a ogni messaggio, e i limiti finiscono prima.
- **Dice *scrivi /reload-plugins* o (solo se l'hai installata da GitHub) che è uscita una versione nuova:** fai esattamente quello che dice la riga. Intanto Ampolletta continua a funzionare.

`/ampolletta` dice per prima cosa se è tutto a posto o cosa fare, poi mostra i limiti uno per uno, spiega cosa vogliono dire i numeri, a chi l'ha installata da GitHub dice se l'aggiornamento automatico è acceso, e in fondo scrive la versione che usa questa chat (`Versione 0.1.7`).

**Parole che incontri:**

- **Limite di 5 ore**: quanto puoi usare Claude in 5 ore. All'ora indicata riparte da zero da solo.
- **Limite di 7 giorni (settimana)**: quanto puoi usare Claude in una settimana, sommando tutte le chat. Anche questo si ricarica da solo.
- **Si ricarica**: il momento in cui un limite riparte da zero.
- **Piano (Pro, Max, Ultra)**: gli abbonamenti a pagamento di Claude. Solo questi comunicano i limiti d'uso, quindi solo con questi Ampolletta ha dei numeri da mostrare.
- **Token**: un pezzetto di testo, più o meno una parte di parola. Claude conta in token tutto quello che legge e scrive.
- **Quanto Claude riesce a tenere a mente (contesto)**: quanta parte della chat Claude riesce a tenere presente insieme. Quando si riempie la chat diventa lenta e consuma di più: è il momento di aprirne una nuova.
- **Plugin**: un'aggiunta per Claude Code. Ampolletta è un plugin.
- **Marketplace**: l'elenco da cui si installa un plugin: la libreria dei plugin di Claude, oppure `glplabs/ampolletta` su GitHub.
- **`/reload-plugins`**: fa usare a una chat aperta i plugin installati più nuovi, senza riaprire l'app.

**Aggiornamenti:** se l'hai installata dalla libreria dei plugin di Claude non devi fare niente: gli aggiornamenti arrivano tramite Claude e Ampolletta non mostra avvisi sulle versioni, solo *scrivi /reload-plugins* quando una chat è rimasta indietro. Se l'hai installata da GitHub, Claude Code tiene spento l'aggiornamento automatico e solo tu puoi accenderlo: scrivi `/plugin`, vai ai marketplace, scegli ampolletta e accendi l'aggiornamento automatico (dall'app: Plugin › Aggiungi › Gestisci marketplace › ⋯ accanto ad ampolletta). Da lì le versioni nuove arrivano da sole nelle chat che apri dopo; in una chat già aperta scrivi `/reload-plugins`. Finché è spento, la riga avvisa quando esce una versione nuova e `/ampolletta` dice come accenderlo. A mano, dall'app: Plugin › Aggiungi › Gestisci marketplace › ⋯ accanto ad ampolletta › Verifica aggiornamenti, poi Plugin › Ampolletta › Aggiorna. Fino alla 0.1.6 il comando `/ampolletta automatico` accendeva l'aggiornamento scrivendo in un file di Claude Code; dalla 0.1.7 il comando non c'è più e Ampolletta non scrive nessun file di Claude Code: se l'avevi acceso così, resta acceso.

## Support

Questions and bugs: open an issue on GitHub or write from [glplabs.eu](https://glplabs.eu).

## License

Apache License 2.0 — see [LICENSE](LICENSE). «Ampolletta» and «GLP Labs» are names of GLP Labs: a modified copy needs a name of its own.
