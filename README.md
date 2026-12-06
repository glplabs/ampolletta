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
- `/ampolletta` shows every limit in detail, the version running in this chat and whether automatic updates are on.

The name comes from the *ampolletta*, the half-hour sandglass sailors turned at every watch.

## Examples

1. **Plan your afternoon.** You start a long task at 2 PM. The line reads `Claude · used 78% of these 5 hours · at this pace you run out around 3:28 PM · resets at 6:00 PM`: you know to finish the important part first, or wait for the reset.
2. **No surprises at the limit.** At 90% a short notice tells you, once, when the limit resets; when it runs out, another one tells you when you can start again.
3. **Make the limits last.** After hours in the same chat, a second line says `This chat is long: a new one uses less`. Opening a new session for the next task makes every message cheaper.
4. **Check the details.** Type `/ampolletta` to see both limits, their reset times and how big the current chat is.

## Requirements

- A Claude **Pro, Max, or Ultra** plan: only paid plans report usage limits. Ultra has no 5-hour limit, so the line shows the weekly one only. On other accounts the line says so.
- A recent Claude desktop app or Claude Code, on Mac, Windows or Linux. Ampolletta works wherever Claude Code runs (desktop Code tab, Terminal, VS Code); tested on Mac.
- It does not run in the regular claude.ai chat: plugins that draw on screen and read usage figures exist only in Claude Code. In the chat, your usage is under Settings › Usage.

## Install

**From the Claude desktop app, no Terminal:**

1. Open **Plugins** (in the sidebar, or **+** next to the prompt box › Plugins › Manage plugins).
2. Click **Add** › **Add marketplace** › **Add from a repository**, and enter `glplabs/ampolletta`.
3. Next to Ampolletta, click **Add to this computer**, then **Continue**. Claude warns that plugins can run code: Ampolletta only checks your system language (see below) and sends nothing about you anywhere.
4. Open a new session: the line appears above the prompt box after the first reply.
5. Type `/ampolletta auto` once, so Ampolletta keeps itself up to date (see Updates).

**From a terminal session:**

```
/plugin install ampolletta --marketplace glplabs/ampolletta
```

To remove it: **Plugins** › Ampolletta › **⋯** › remove (or `/plugin uninstall ampolletta`).

## Updates

Claude Code keeps automatic updates off for every plugin marketplace that isn't Anthropic's, and only you can turn them on: the author of a plugin can't.

- **Once:** type `/ampolletta auto` (in Italian, `/ampolletta automatico`). Ampolletta turns on automatic updates for its marketplace, the same switch as `/plugin` › Marketplaces in a terminal session. From then on new versions download by themselves and reach every chat you open afterwards. A chat that is already open keeps the version it started with, which keeps working; type `/reload-plugins` there to switch now.
- **What the line tells you:** when a new version is out and automatic updates are off, the line says so. When a chat is still running an older version than the one installed, the line says that too.
- **By hand, from the app:** **Plugins** › **Add** › **Manage marketplaces** › **⋯** next to ampolletta › **Check for updates**, then **Plugins** › Ampolletta › **Update**. Version 0.1.2 and earlier need this once to get 0.1.3.

## What it runs, reads and sends

- It reads the usage figures Claude Code already has (the same ones as the status line: the 5-hour and 7-day limits, their reset time, the size of the current chat). It does not read your messages, your files or your Claude login.
- Once per session it checks your system language, to speak Italian if your computer is in Italian and English otherwise: on a Mac it runs `/usr/bin/defaults read -g AppleLanguages`, on Windows `powershell.exe -NoProfile -Command (Get-UICulture).Name`, on Linux it reads `LANG`.
- It keeps a few numbers on your computer (recent readings of the 5-hour and weekly limits, to estimate your pace, which notices it already showed, and when it last looked for a new version).
- It reads two Claude Code files in `~/.claude/plugins`: `installed_plugins.json`, to know which version is installed, and `known_marketplaces.json`, to know whether automatic updates are on. It writes `known_marketplaces.json` only when you type `/ampolletta auto`, and changes only Ampolletta's `autoUpdate`.
- Once a day it reads the latest version number from GitHub (`raw.githubusercontent.com/glplabs/ampolletta/main/ampolletta/.claude-plugin/plugin.json`). It sends nothing about you or your usage; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turns the check off. No server, no analytics.
- The first time it starts it shows one short welcome line, once.

## Italiano

Ampolletta è un plugin gratuito di GLP Labs per Claude Code (scheda Code dell'app Claude, Terminale, VS Code). Mostra sopra la casella dove scrivi una riga piccola e grigia, `Claude · usato 32% in queste 5 ore · 18% della settimana`: è quanto hai usato dei limiti di 5 ore e di 7 giorni, gli stessi numeri che Claude mostra in Impostazioni › Utilizzo. Sopra il 70% diventa arancione e dice a che ora finisci a questo ritmo e quando si ricarica. Anche per la settimana dice quando finisce, al ritmo delle ultime 24 ore: `78% della settimana · a questo ritmo finisce giovedì verso le 15 · si ricarica sabato alle 9:00`. Avvisa solo al 90% e quando il limite è finito; quando la chat è lunga consiglia di aprirne una nuova. `/ampolletta` mostra i dettagli. Funziona dove gira Claude Code: Mac, Windows e Linux (provata su Mac). Parla italiano se il computer è in italiano. Non funziona nella chat normale di claude.ai, dove i limiti sono in Impostazioni › Utilizzo. Serve un piano Pro, Max o Ultra (con Ultra c'è solo il limite della settimana). Non legge i tuoi messaggi né il tuo accesso a Claude; in rete legge solo, una volta al giorno, il numero dell'ultima versione su GitHub, senza mandare niente di tuo.

**Installare dall'app Claude, senza Terminale:** **Plugin** (nella barra a sinistra) › **Aggiungi** › **Aggiungi marketplace** › **Aggiungi da un repository** › scrivi `glplabs/ampolletta` › accanto ad Ampolletta **Aggiungi a questo computer** › **Continua**. L'avviso che «potrebbe eseguire codice» compare per tutti i plugin di questo tipo: Ampolletta legge solo la lingua del computer e non manda niente di tuo. Poi apri una sessione nuova. Per toglierla: Plugin › Ampolletta › ⋯.

**Aggiornamenti:** per i plugin che non vengono da Anthropic, Claude Code tiene spento l'aggiornamento automatico e solo tu puoi accenderlo. Scrivi una volta `/ampolletta automatico`: da lì le versioni nuove arrivano da sole nelle chat che apri dopo. Una chat già aperta tiene la sua versione, che continua a funzionare; per passare subito alla nuova scrivi lì `/reload-plugins`. La riga avvisa quando esce una versione nuova e quando una chat è rimasta indietro; `/ampolletta` dice la versione e se l'aggiornamento automatico è acceso. A mano, dall'app: Plugin › Aggiungi › Gestisci marketplace › ⋯ accanto ad ampolletta › Verifica aggiornamenti, poi Plugin › Ampolletta › Aggiorna (serve una volta a chi ha la 0.1.2 o prima, per avere la 0.1.3).

## Support

Questions and bugs: open an issue on GitHub or write from [glplabs.eu](https://glplabs.eu).

## License

Apache License 2.0 — see [LICENSE](LICENSE). «Ampolletta» and «GLP Labs» are names of GLP Labs: a modified copy needs a name of its own.
