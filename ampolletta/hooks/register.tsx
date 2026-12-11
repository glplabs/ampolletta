// Ampolletta · i limiti di Claude sempre in vista.
// Una riga sopra la casella dove si scrive, due avvisi brevi (90% e limite finito)
// e un consiglio quando la chat è lunga. Legge solo i numeri che Claude Code ha già
// (gli stessi della riga di stato). L'unica cosa che va in rete: una volta al giorno
// legge su GitHub il numero dell'ultima versione, senza mandare niente.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit, SessionContextUsage } from 'claude-code'

import type { Lang, Reading, Versions, Window } from '../types'

const reading = atom({ plugin: 'ampolletta', key: 'reading' } as const, null)
const language = atom({ plugin: 'ampolletta', key: 'lang' } as const, 'en')
const hasTurn = atom({ plugin: 'ampolletta', key: 'hasTurn' } as const, false)
const versions = atom({ plugin: 'ampolletta', key: 'versions' } as const, {} as Versions)

/** Sopra questa soglia la riga diventa arancione e mostra la previsione. */
const WARN_AT = 70
/** L'avviso breve parte qui. */
const ALERT_AT = 90
/** Oltre questi token la chat è «lunga». */
const LONG_CHAT_TOKENS = 150_000
const LONG_CHAT_PERCENT = 60
const HOUR = 3_600_000
const DAY = 24 * HOUR

// ---------------------------------------------------------------------------
// Testi

const WEEKDAYS: Record<Lang, string[]> = {
  it: ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}

function clock(ms: number, lang: Lang): string {
  const d = new Date(ms)
  const m = String(d.getMinutes()).padStart(2, '0')
  if (lang === 'it') return `${d.getHours()}:${m}`
  const h = d.getHours() % 12 || 12
  return `${h}:${m} ${d.getHours() < 12 ? 'AM' : 'PM'}`
}

/** «alle 18:00», «domani alle 9:00», «lunedì alle 9:00». */
function when(ms: number, now: number, lang: Lang): string {
  const d = new Date(ms)
  const today = new Date(now)
  const days = Math.round(
    (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() -
      new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
      (24 * HOUR),
  )
  const t = clock(ms, lang)
  if (lang === 'it') {
    if (days <= 0) return `alle ${t}`
    if (days === 1) return `domani alle ${t}`
    return `${WEEKDAYS.it[d.getDay()]} alle ${t}`
  }
  if (days <= 0) return `at ${t}`
  if (days === 1) return `tomorrow at ${t}`
  return `${WEEKDAYS.en[d.getDay()]} at ${t}`
}

/**
 * Per la previsione della settimana basta l'ora tonda: «giovedì verso le 15»,
 * «domani verso l’una», «oggi verso mezzanotte». EN: «Thursday around 3 PM».
 */
function roughly(ms: number, now: number, lang: Lang): string {
  const d = new Date(Math.round(ms / HOUR) * HOUR)
  const today = new Date(now)
  const days = Math.round(
    (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() -
      new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
      DAY,
  )
  const h = d.getHours()
  if (lang === 'it') {
    const day = days <= 0 ? 'oggi' : days === 1 ? 'domani' : WEEKDAYS.it[d.getDay()]
    const hour = h === 0 ? 'mezzanotte' : h === 1 ? 'l’una' : `le ${h}`
    return `${day} verso ${hour}`
  }
  const day = days <= 0 ? 'today' : days === 1 ? 'tomorrow' : WEEKDAYS.en[d.getDay()]
  const hour = h === 0 ? 'midnight' : h === 12 ? 'noon' : `${h % 12} ${h < 12 ? 'AM' : 'PM'}`
  return `${day} around ${hour}`
}

const pct = (n: number) => `${Math.round(n)}%`

const TEXT = {
  it: {
    now: (p: string) => `usato ${p} in queste 5 ore`,
    week: (p: string, first: boolean) => (first ? `usato ${p} della settimana` : `${p} della settimana`),
    finish: (w: string) => `a questo ritmo finisci verso le ${w}`,
    weekFinish: (w: string) => `a questo ritmo finisce ${w}`,
    resets: (w: string) => `si ricarica ${w}`,
    over: 'limite finito',
    longChat: 'Questa chat è lunga e consuma i limiti più in fretta: per il prossimo lavoro aprine una nuova',
    waiting: 'i limiti di Claude compaiono qui dopo la sua prima risposta',
    noLimits: 'con questo account Claude non comunica i limiti d’uso: li mostra solo con i piani Pro, Max o Ultra',
    toast90: (label: string, w: string) =>
      `Ampolletta · hai usato il 90% del limite di ${label}: si ricarica ${w}. Fai prima le cose importanti.`,
    toastOver: (label: string, w: string) =>
      `Ampolletta · hai finito il limite di ${label}: potrai riprendere a usare Claude ${w}.`,
    nowLong: 'queste 5 ore',
    weekLong: 'questa settimana',
    cmdDescription: 'Ampolletta: quanto hai usato dei limiti di Claude e cosa fare',
    cmdTitle: 'Ampolletta · quanto hai usato dei limiti di Claude',
    cmdNow: 'Limite di 5 ore',
    cmdWeek: 'Limite di 7 giorni',
    cmdOther: (k: string) => `Altro limite (${k})`,
    cmdMissing: 'Claude non l’ha ancora comunicato',
    cmdUsed: (p: string) => `usato ${p}`,
    cmdChat: (k: number, p: string) => `Questa chat: ${k} mila token, cioè ${p} di quanto Claude riesce a tenere a mente`,
    cmdNone:
      'Claude non ha ancora comunicato i limiti d’uso. Compaiono dopo la sua prima risposta, e solo con i piani Pro, Max o Ultra: con gli altri account non c’è niente da mostrare.',
    stateOk: 'Tutto a posto: hai ancora margine, non devi fare niente.',
    stateWarm: 'Attenzione: un limite sta per finire. Fai prima le cose importanti, oppure aspetta che si ricarichi.',
    stateOver: 'Un limite è finito: potrai riprendere a usare Claude quando si ricarica (l’ora è qui sotto).',
    explain: [
      'Cosa vuol dire:',
      '· Limite di 5 ore: quanto puoi usare Claude in 5 ore. All’ora indicata si ricarica da solo e riparte da zero.',
      '· Limite di 7 giorni: quanto puoi usare Claude in una settimana, sommando tutte le chat. Anche questo si ricarica da solo.',
      '· La percentuale è la parte già usata: 100% vuol dire limite finito. Sono gli stessi numeri di Impostazioni › Utilizzo nell’app Claude.',
    ],
    welcome:
      'Ampolletta è attiva: sopra la casella dove scrivi vedi quanto hai usato dei limiti di Claude. Non devi fare niente. Per i dettagli scrivi /ampolletta · un regalo di GLP Labs',
    gift: 'Ampolletta è un regalo di GLP Labs · glplabs.eu',
    stale: (inst: string) => `Ampolletta · è installata la versione ${inst}: scrivi /reload-plugins per usarla in questa chat`,
    newer: (v: string) => `Ampolletta · è uscita la versione ${v}: per averla scrivi /plugin, scegli Ampolletta e poi «Aggiorna»`,
    newerAuto: (v: string) => `Ampolletta · è uscita la versione ${v}: scrivi /ampolletta automatico e si aggiorna da sola`,
    allGood: 'Tutto a posto: hai l’ultima versione.',
    cmdVersion: (v: string) => `Versione ${v}`,
    cmdAuto: {
      on: 'Aggiornamento automatico acceso: le versioni nuove arrivano da sole nelle chat che apri dopo. Non devi fare niente.',
      off: 'Aggiornamento automatico spento: le versioni nuove non arrivano da sole. Per accenderlo scrivi /ampolletta automatico.',
      'settings-off':
        'Aggiornamento automatico spento nelle impostazioni di Claude Code. Per accenderlo chiedi alla tua AI: «Accendi l’aggiornamento automatico del marketplace ampolletta nelle impostazioni di Claude Code».',
      missing: '',
    },
    autoDone:
      'Fatto: da ora Ampolletta si aggiorna da sola. Una versione nuova arriva nelle chat che apri dopo; in una chat già aperta basta scrivere /reload-plugins.',
    autoAlready: 'L’aggiornamento automatico di Ampolletta è già acceso: non devi fare niente.',
    autoSettingsOff:
      'L’aggiornamento automatico è spento nelle impostazioni di Claude Code, e da qui non si può cambiare. Per accenderlo chiedi alla tua AI: «Accendi l’aggiornamento automatico del marketplace ampolletta nelle impostazioni di Claude Code».',
    autoMissing:
      'Questa Ampolletta non è stata installata dal suo marketplace (glplabs/ampolletta), quindi non si può aggiornare da sola. Per averlo, reinstallala come spiega la guida: github.com/glplabs/ampolletta',
    autoError:
      'Non sono riuscita ad accendere l’aggiornamento automatico. Puoi aggiornare a mano: scrivi /plugin, scegli Ampolletta e poi «Aggiorna».',
  },
  en: {
    now: (p: string) => `used ${p} of these 5 hours`,
    week: (p: string, first: boolean) => (first ? `used ${p} of the week` : `${p} of the week`),
    finish: (w: string) => `at this pace you run out around ${w}`,
    weekFinish: (w: string) => `at this pace it runs out ${w}`,
    resets: (w: string) => `resets ${w}`,
    over: 'limit reached',
    longChat: 'This chat is long and uses up the limits faster: open a new one for your next task',
    waiting: 'Claude’s limits show up here after its first reply',
    noLimits: 'with this account Claude doesn’t report usage limits: it shows them only on Pro, Max, or Ultra plans',
    toast90: (label: string, w: string) =>
      `Ampolletta · you’ve used 90% of ${label} limit: it resets ${w}. Do the important things first.`,
    toastOver: (label: string, w: string) =>
      `Ampolletta · you’ve reached ${label} limit: you can use Claude again ${w}.`,
    nowLong: 'the 5-hour',
    weekLong: 'this week’s',
    cmdDescription: 'Ampolletta: how much of Claude’s limits you’ve used, and what to do',
    cmdTitle: 'Ampolletta · how much of Claude’s limits you’ve used',
    cmdNow: '5-hour limit',
    cmdWeek: '7-day limit',
    cmdOther: (k: string) => `Other limit (${k})`,
    cmdMissing: 'not reported by Claude yet',
    cmdUsed: (p: string) => `${p} used`,
    cmdChat: (k: number, p: string) => `This chat: ${k}k tokens, ${p} of what Claude can keep in mind`,
    cmdNone:
      'Claude hasn’t reported its usage limits yet. They show up after its first reply, and only on Pro, Max, or Ultra plans: with other accounts there’s nothing to show.',
    stateOk: 'All good: you still have room, nothing to do.',
    stateWarm: 'Heads up: a limit is about to run out. Do the important things first, or wait for it to reset.',
    stateOver: 'A limit has run out: you can use Claude again when it resets (the time is below).',
    explain: [
      'What it means:',
      '· 5-hour limit: how much you can use Claude in 5 hours. At the time shown it resets by itself and starts from zero.',
      '· 7-day limit: how much you can use Claude in a week, across all your chats. It resets by itself too.',
      '· The percentage is the part already used: 100% means the limit has run out. Same numbers as Settings › Usage in the Claude app.',
    ],
    welcome:
      'Ampolletta is on: above the box where you type, you see how much of Claude’s limits you’ve used. Nothing to do. For details, type /ampolletta · a gift from GLP Labs',
    gift: 'Ampolletta is a gift from GLP Labs · glplabs.eu',
    stale: (inst: string) => `Ampolletta · version ${inst} is installed: type /reload-plugins to use it in this chat`,
    newer: (v: string) => `Ampolletta · version ${v} is out: to get it, type /plugin, pick Ampolletta, then “Update”`,
    newerAuto: (v: string) => `Ampolletta · version ${v} is out: type /ampolletta auto and it updates by itself`,
    allGood: 'All good: you have the latest version.',
    cmdVersion: (v: string) => `Version ${v}`,
    cmdAuto: {
      on: 'Automatic updates on: new versions arrive by themselves in the chats you open next. Nothing to do.',
      off: 'Automatic updates off: new versions don’t arrive by themselves. To turn them on, type /ampolletta auto.',
      'settings-off':
        'Automatic updates are off in the Claude Code settings. To turn them on, ask your AI: “Turn on automatic updates for the ampolletta marketplace in the Claude Code settings.”',
      missing: '',
    },
    autoDone:
      'Done: from now on Ampolletta updates by itself. A new version reaches the chats you open next; in a chat that is already open, type /reload-plugins.',
    autoAlready: 'Automatic updates for Ampolletta are already on: nothing to do.',
    autoSettingsOff:
      'Automatic updates are off in the Claude Code settings, and that can’t be changed from here. To turn them on, ask your AI: “Turn on automatic updates for the ampolletta marketplace in the Claude Code settings.”',
    autoMissing:
      'This Ampolletta wasn’t installed from its marketplace (glplabs/ampolletta), so it can’t update by itself. To get that, reinstall it as the guide explains: github.com/glplabs/ampolletta',
    autoError:
      'Automatic updates could not be turned on. You can update by hand: type /plugin, pick Ampolletta, then “Update”.',
  },
} as const

// ---------------------------------------------------------------------------
// Lettura dei numeri

function windowOf(limits: SessionRateLimit[], kind: string): Window | undefined {
  const w = limits.find(l => l.kind === kind)
  return w ? { percent: w.percentUsed, resetsAt: w.resetsAt } : undefined
}

function toReading(
  limits: SessionRateLimit[],
  context: SessionContextUsage,
  at: number,
): Reading {
  return {
    now: windowOf(limits, 'five_hour'),
    week: windowOf(limits, 'seven_day'),
    contextTokens: context.tokens,
    contextPercent: context.percent,
    at,
  }
}

type Sample = { t: number; p: number }
type Samples = { resetsAt: string; points: Sample[] }

/**
 * Previsione: il ritmo dell'ultima ora (o dall'inizio della finestra, se è
 * più recente). Dà l'ora in cui si arriva al 100%, solo se viene prima della
 * ricarica.
 */
function forecast(points: Sample[], now: Window, at: number): number | undefined {
  if (!now.resetsAt || now.percent >= 100) return undefined
  const resetAt = Date.parse(now.resetsAt)
  const recent = points.filter(s => s.t >= at - HOUR)
  const first = recent[0]
  let rate: number | undefined // punti per millisecondo
  if (first && at - first.t >= 5 * 60_000 && now.percent > first.p) {
    rate = (now.percent - first.p) / (at - first.t)
  } else {
    const startedAt = resetAt - 5 * HOUR
    if (at - startedAt >= 10 * 60_000) rate = now.percent / (at - startedAt)
  }
  if (!rate || rate <= 0) return undefined
  const finish = at + (100 - now.percent) / rate
  return finish < resetAt ? finish : undefined
}

/**
 * Previsione della settimana: il ritmo delle ultime 24 ore. Non salta a ogni
 * messaggio e tiene conto di notti e pause. Serve una lettura di almeno 6 ore
 * fa; se manca (Ampolletta appena installata o settimana appena ricaricata)
 * usa la media dall'inizio della settimana, dopo almeno 6 ore.
 * Dà il momento in cui si arriva al 100%, solo se viene prima della ricarica.
 */
function forecastWeek(points: Sample[], week: Window, at: number): number | undefined {
  if (!week.resetsAt || week.percent >= 100) return undefined
  const resetAt = Date.parse(week.resetsAt)
  const first = points.find(s => s.t >= at - DAY)
  let rate: number | undefined
  if (first && at - first.t >= 6 * HOUR) {
    rate = (week.percent - first.p) / (at - first.t)
  } else {
    const startedAt = resetAt - 7 * DAY
    if (at - startedAt >= 6 * HOUR) rate = week.percent / (at - startedAt)
  }
  if (!rate || rate <= 0) return undefined
  const finish = at + (100 - week.percent) / rate
  return finish < resetAt ? finish : undefined
}

/**
 * Aggiunge una lettura ai campioni salvati di un limite. Si tengono fra le
 * sessioni: il limite è dell'account, non della chat.
 */
async function remember(
  $: EngineInterface,
  key: string,
  w: Window,
  resetsAt: string,
  at: number,
  keepFor: number,
  every: number,
): Promise<Sample[]> {
  const saved = (await $.store.get(key)) as Samples | undefined
  const points =
    saved && saved.resetsAt === resetsAt ? saved.points.filter(s => s.t >= at - keepFor) : []
  const last = points[points.length - 1]
  if (!last || (last.p !== w.percent && at - last.t >= every)) points.push({ t: at, p: w.percent })
  await $.store.set(key, { resetsAt, points })
  return points
}

// ---------------------------------------------------------------------------
// Lingua: quella del sistema (it se è in italiano, altrimenti en).
// Mac: le lingue preferite; Windows: la lingua dell'interfaccia; Linux: la variabile LANG.

async function ask($: EngineInterface, argv: string[], pattern: RegExp): Promise<string | undefined> {
  try {
    const r = await $.process.run(argv, { timeoutMs: 4000 })
    if (r.exitCode !== 0) return undefined
    return r.stdout.match(pattern)?.[1]?.toLowerCase()
  } catch {
    return undefined // il comando non c'è su questo sistema
  }
}

async function detectLang($: EngineInterface): Promise<Lang> {
  const forced = (await $.env.get('AMPOLLETTA_LANG'))?.toLowerCase()
  if (forced === 'it' || forced === 'en') return forced
  const code =
    (await ask($, ['/usr/bin/defaults', 'read', '-g', 'AppleLanguages'], /"?([a-zA-Z]{2})[-_"\s,]/)) ??
    (await ask($, ['powershell.exe', '-NoProfile', '-Command', '(Get-UICulture).Name'], /^\s*([a-zA-Z]{2})/)) ??
    ((await $.env.get('LANG')) ?? '').slice(0, 2).toLowerCase()
  return code === 'it' ? 'it' : 'en'
}

// ---------------------------------------------------------------------------
// Aggiornamenti: quale versione gira in questa chat, quale è installata e quale è
// l'ultima su GitHub, e se l'aggiornamento automatico è acceso. Per i marketplace
// che non sono di Anthropic è spento in partenza e lo accende solo l'utente
// (https://code.claude.com/docs/en/plugins/host-marketplace.md): «/ampolletta
// automatico» lo accende come l'interruttore di /plugin › Marketplaces, cioè
// scrivendo autoUpdate nella voce di Ampolletta di known_marketplaces.json.

const LATEST_URL = 'https://raw.githubusercontent.com/glplabs/ampolletta/main/ampolletta/.claude-plugin/plugin.json'
const MARKETPLACE = 'ampolletta'
const PLUGIN_ID = `ampolletta@${MARKETPLACE}`
const LOOK_EVERY = 10 * 60_000

/** true se la versione a (come 0.1.3) è più nuova della b; 0.1.3-prova.1 viene prima di 0.1.3. */
function isNewer(a?: string, b?: string): boolean {
  if (!a || !b) return false
  const [mainA, preA] = a.split('-', 2)
  const [mainB, preB] = b.split('-', 2)
  const x = (mainA ?? '').split('.').map(n => parseInt(n, 10) || 0)
  const y = (mainB ?? '').split('.').map(n => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0)
    if (d) return d > 0
  }
  if (preA === preB) return false
  if (!preA) return true
  if (!preB) return false
  return preA.localeCompare(preB, 'en', { numeric: true }) > 0
}

async function readJson($: EngineInterface, path: string): Promise<any> {
  try {
    return JSON.parse(await $.fs.read(path))
  } catch {
    return undefined
  }
}

async function pluginsDir($: EngineInterface): Promise<string | undefined> {
  const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
  const config = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? (home ? `${home}/.claude` : undefined)
  return config ? `${config}/plugins` : undefined
}

async function versionInstalled($: EngineInterface): Promise<string | undefined> {
  const dir = await pluginsDir($)
  if (!dir) return undefined
  const list = (await readJson($, `${dir}/installed_plugins.json`))?.plugins?.[PLUGIN_ID]
  if (!Array.isArray(list)) return undefined
  return (list.find(x => x?.scope === 'user') ?? list[0])?.version
}

/** Una volta al giorno, per tutte le chat insieme: il numero dell'ultima versione su GitHub. */
async function versionLatest($: EngineInterface, at: number): Promise<string | undefined> {
  const last = (await $.store.get('latestCheck')) as { t: number; v?: string } | undefined
  if (last && at - last.t < DAY) return last.v
  if (await $.env.get('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC')) return last?.v
  await $.store.set('latestCheck', { t: at, v: last?.v }) // le altre chat aperte non ripetono il controllo
  let v = last?.v
  try {
    const r = await $.http.fetch(LATEST_URL)
    const found = r.ok ? JSON.parse(r.text)?.version : undefined
    if (typeof found === 'string') v = found
  } catch {
    // niente rete: si riprova domani
  }
  await $.store.set('latestCheck', { t: at, v })
  return v
}

type Auto = 'on' | 'off' | 'settings-off' | 'missing'

/**
 * L'aggiornamento automatico di Ampolletta: vale prima la voce nelle impostazioni
 * (extraKnownMarketplaces), poi known_marketplaces.json, poi spento.
 */
async function autoUpdate($: EngineInterface): Promise<Auto> {
  const known = (await $.settings.read({ key: 'extraKnownMarketplaces' })) as
    | Record<string, { autoUpdate?: boolean } | undefined>
    | undefined
  const fromSettings = known?.[MARKETPLACE]?.autoUpdate
  if (fromSettings === true) return 'on'
  if (fromSettings === false) return 'settings-off'
  const dir = await pluginsDir($)
  const entry = dir ? (await readJson($, `${dir}/known_marketplaces.json`))?.[MARKETPLACE] : undefined
  if (!entry) return 'missing'
  return entry.autoUpdate === true ? 'on' : 'off'
}

/** /ampolletta automatico: accende l'aggiornamento automatico, come l'interruttore di /plugin. */
async function turnOnAutoUpdate($: EngineInterface): Promise<Auto | 'already' | 'error'> {
  const state = await autoUpdate($)
  if (state === 'on') return 'already'
  if (state !== 'off') return state
  const path = `${await pluginsDir($)}/known_marketplaces.json`
  try {
    const known = JSON.parse(await $.fs.read(path))
    if (!known?.[MARKETPLACE]) return 'missing'
    known[MARKETPLACE].autoUpdate = true
    await $.fs.write(path, `${JSON.stringify(known, null, 2)}\n`)
    return (await autoUpdate($)) === 'on' ? 'on' : 'error'
  } catch {
    return 'error'
  }
}

/** offline: solo i file sul computer, senza rete (per /ampolletta, che deve rispondere subito). */
async function lookForUpdates($: EngineInterface, offline = false): Promise<void> {
  const at = await $.clock.now()
  const mine = (await readJson($, `${$.plugin.root}/.claude-plugin/plugin.json`))?.version
  const installed = await versionInstalled($)
  const latest = offline
    ? (await read($, versions)).latest
    : await versionLatest($, at)
  const auto = await autoUpdate($).catch(() => undefined)
  await update($, versions, () => ({ mine, installed, latest, auto }))
}

/** true se questa chat usa l'ultima versione conosciuta. */
function upToDate(v: Versions): boolean {
  const here = v.installed ?? v.mine
  return !!here && !!v.latest && !isNewer(v.latest, here) && !(v.mine && isNewer(v.installed, v.mine))
}

/** La riga sugli aggiornamenti, se serve: prima la chat rimasta indietro, poi la versione nuova. */
function updateNote(v: Versions, lang: Lang): string | undefined {
  const t = TEXT[lang]
  if (v.mine && isNewer(v.installed, v.mine)) return t.stale(v.installed!)
  const here = v.installed ?? v.mine
  // con l'aggiornamento automatico acceso arriva da sola: niente da dire
  if (v.auto === 'on' || !here || !isNewer(v.latest, here)) return undefined
  return v.auto === 'off' ? t.newerAuto(v.latest!) : t.newer(v.latest!)
}

// ---------------------------------------------------------------------------

export const register: Register = on => {
  // Da Claude Code 2.1.334 session.start può arrivare due volte: il lavoro dell'avvio
  // (benvenuto, prima lettura, controllo degli aggiornamenti) si fa una volta sola.
  let started = false

  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await update($, language, () => 'en')
    const lang = await detectLang($)
    await update($, language, () => lang)
    await $.command.register({
      name: 'ampolletta',
      description: TEXT[lang].cmdDescription,
      argumentHint: lang === 'it' ? '[automatico]' : '[auto]',
    })
    if (started) return result
    started = true
    // Benvenuto: una volta sola, alla prima sessione dopo l'installazione.
    if ((await $.store.get('welcomed')) !== true) {
      await $.store.set('welcomed', true)
      $.ui.toast(TEXT[lang].welcome, { timeoutMs: 10_000 })
    }
    const usage = await $.session.usage()
    const at = await $.clock.now()
    if (usage.rateLimits.length > 0) {
      await update($, reading, () => toReading(usage.rateLimits, usage.context, at))
    }
    // Aggiornamenti: subito dopo l'avvio, poi ogni 10 minuti (la rete una volta al giorno).
    const look = () => void lookForUpdates($).catch(() => undefined)
    $.clock.after(3_000, look)
    $.clock.every(LOOK_EVERY, look)
    return result
  })

  on('turn.complete', async ($, e, next) => {
    await update($, hasTurn, () => true)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const at = await $.clock.now()
    const r = toReading(e.rateLimits, e.context, at)

    // Campioni per il ritmo: 5 ore (ultime 2 ore, ogni cambio) e settimana
    // (ultime 26 ore, al massimo uno ogni 10 minuti).
    if (r.now?.resetsAt) {
      const points = await remember($, 'samples', r.now, r.now.resetsAt, at, 2 * HOUR, 0)
      r.finishAt = forecast(points, r.now, at)
    }
    if (r.week?.resetsAt) {
      const points = await remember($, 'samplesWeek', r.week, r.week.resetsAt, at, 26 * HOUR, 10 * 60_000)
      r.weekFinishAt = forecastWeek(points, r.week, at)
    }

    await update($, reading, () => r)

    // Avvisi brevi: una volta per finestra, al 90% e a limite finito.
    const lang = await read($, language)
    const t = TEXT[lang]
    for (const [w, label] of [
      [r.now, t.nowLong],
      [r.week, t.weekLong],
    ] as const) {
      if (!w?.resetsAt) continue
      const level = w.percent >= 100 ? 'over' : w.percent >= ALERT_AT ? '90' : undefined
      if (!level) continue
      const key = `told:${label === t.nowLong ? 'now' : 'week'}:${level}`
      if ((await $.store.get(key)) === w.resetsAt) continue
      await $.store.set(key, w.resetsAt)
      const resetText = when(Date.parse(w.resetsAt), at, lang)
      $.ui.toast(level === 'over' ? t.toastOver(label, resetText) : t.toast90(label, resetText), {
        timeoutMs: 10_000,
      })
    }

    return next(e)
  })

  on('command.run', { command: 'ampolletta' }, async ($, e) => {
    const lang = await read($, language)
    const t = TEXT[lang]
    const arg = (e.args ?? '').trim().toLowerCase()
    if (['automatico', 'auto', 'autoupdate', 'automatic'].includes(arg)) {
      const done = await turnOnAutoUpdate($)
      await lookForUpdates($, true).catch(() => undefined)
      const text =
        done === 'on' ? t.autoDone
        : done === 'already' ? t.autoAlready
        : done === 'settings-off' ? t.autoSettingsOff
        : done === 'missing' ? t.autoMissing
        : t.autoError
      return { text }
    }
    await lookForUpdates($, true).catch(() => undefined)
    const v = await read($, versions)
    const note = updateNote(v, lang)
    const autoLine = v.auto ? t.cmdAuto[v.auto] : ''
    // In fondo: aggiornamenti, regalo e, ultima riga, la versione letta dal plugin.
    const status = [...(note ? [note] : upToDate(v) ? [t.allGood] : []), ...(autoLine ? [autoLine] : [])]
    const footer = [
      ...status,
      ...(status.length ? [''] : []),
      t.gift,
      ...(v.mine ? [t.cmdVersion(v.mine)] : []),
    ].join('\n')
    const usage = await $.session.usage()
    const at = await $.clock.now()
    if (usage.rateLimits.length === 0) return { text: `${t.cmdTitle}\n${t.cmdNone}\n\n${footer}` }
    const top = Math.max(...usage.rateLimits.map(l => l.percentUsed))
    const state = top >= 100 ? t.stateOver : top >= WARN_AT ? t.stateWarm : t.stateOk
    const r = await read($, reading)
    const line = (label: string, l?: SessionRateLimit, finish?: string) => {
      if (!l) return `· ${label}: ${t.cmdMissing}`
      const ahead = finish && l.percentUsed >= WARN_AT && l.percentUsed < 100 ? ` · ${finish}` : ''
      const reset = l.resetsAt ? ` · ${t.resets(when(Date.parse(l.resetsAt), at, lang))}` : ''
      return `· ${label}: ${t.cmdUsed(pct(l.percentUsed))}${ahead}${reset}`
    }
    const rows = [
      t.cmdTitle,
      state,
      '',
      line(
        t.cmdNow,
        usage.rateLimits.find(l => l.kind === 'five_hour'),
        r?.finishAt ? t.finish(clock(r.finishAt, lang)) : undefined,
      ),
      line(
        t.cmdWeek,
        usage.rateLimits.find(l => l.kind === 'seven_day'),
        r?.weekFinishAt ? t.weekFinish(roughly(r.weekFinishAt, at, lang)) : undefined,
      ),
      ...usage.rateLimits
        .filter(l => l.kind !== 'five_hour' && l.kind !== 'seven_day')
        .map(l => line(t.cmdOther(l.kind), l)),
    ]
    if (usage.context.tokens !== undefined) {
      rows.push(`· ${t.cmdChat(Math.round(usage.context.tokens / 1000), pct(usage.context.percent ?? 0))}`)
      const isLong =
        usage.context.tokens >= LONG_CHAT_TOKENS || (usage.context.percent ?? 0) >= LONG_CHAT_PERCENT
      if (isLong) rows.push(`  ${t.longChat}.`)
    }
    rows.push('', ...t.explain, '', footer)
    return { text: rows.join('\n') }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const lang = await read($, language)
    const t = TEXT[lang]
    const r = await read($, reading)

    if (!r || (!r.now && !r.week)) {
      const turned = await read($, hasTurn)
      const note = updateNote(await read($, versions), lang)
      return (
        <Box flexDirection="column">
          <Text dimColor wrap="truncate-end">
            Ampolletta · {turned ? t.noLimits : t.waiting}
          </Text>
          {note ? (
            <Text color="text-warning" wrap="truncate-end">
              {note}
            </Text>
          ) : null}
        </Box>
      )
    }

    const now = await $.clock.now()
    const parts: string[] = []
    let isWarm = false
    // Due previsioni insieme allungano troppo la riga: resta la più vicina.
    // Il dettaglio di tutte e due è in /ampolletta.
    let nowFinish = r.now && r.now.percent >= WARN_AT ? r.finishAt : undefined
    let weekFinish = r.week && r.week.percent >= WARN_AT ? r.weekFinishAt : undefined
    if (nowFinish && weekFinish) {
      if (weekFinish < nowFinish) nowFinish = undefined
      else weekFinish = undefined
    }
    if (r.now) {
      parts.push(t.now(pct(r.now.percent)))
      if (r.now.percent >= WARN_AT) {
        isWarm = true
        if (r.now.percent >= 100) parts.push(t.over)
        else if (nowFinish) parts.push(t.finish(clock(nowFinish, lang)))
        if (r.now.resetsAt) parts.push(t.resets(when(Date.parse(r.now.resetsAt), now, lang)))
      }
    }
    if (r.week) {
      parts.push(t.week(pct(r.week.percent), !r.now))
      if (r.week.percent >= WARN_AT) {
        isWarm = true
        if (r.week.percent >= 100) parts.push(t.over)
        else if (weekFinish) parts.push(t.weekFinish(roughly(weekFinish, now, lang)))
        if (r.week.resetsAt) parts.push(t.resets(when(Date.parse(r.week.resetsAt), now, lang)))
      }
    }

    const isLong =
      (r.contextTokens ?? 0) >= LONG_CHAT_TOKENS || (r.contextPercent ?? 0) >= LONG_CHAT_PERCENT
    const note = updateNote(await read($, versions), lang)

    return (
      <Box flexDirection="column">
        {isWarm ? (
          <Text color="text-warning" wrap="truncate-end">
            Claude · {parts.join(' · ')}
          </Text>
        ) : (
          <Text dimColor wrap="truncate-end">
            Claude · {parts.join(' · ')}
          </Text>
        )}
        {isLong ? (
          <Text dimColor wrap="truncate-end">
            {t.longChat}
          </Text>
        ) : null}
        {note ? (
          <Text color="text-warning" wrap="truncate-end">
            {note}
          </Text>
        ) : null}
      </Box>
    )
  })
}
