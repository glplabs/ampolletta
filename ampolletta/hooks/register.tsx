// Ampolletta · i limiti di Claude sempre in vista.
// Una riga sopra la casella dove si scrive, due avvisi brevi (90% e limite finito)
// e un consiglio quando la chat è lunga. Niente esce dal Mac: legge solo i numeri
// che Claude Code ha già (gli stessi della riga di stato).
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit, SessionContextUsage } from 'claude-code'

import type { Lang, Reading, Window } from '../types'

const reading = atom({ plugin: 'ampolletta', key: 'reading' } as const, null)
const language = atom({ plugin: 'ampolletta', key: 'lang' } as const, 'en')
const hasTurn = atom({ plugin: 'ampolletta', key: 'hasTurn' } as const, false)

/** Sopra questa soglia la riga diventa arancione e mostra la previsione. */
const WARN_AT = 70
/** L'avviso breve parte qui. */
const ALERT_AT = 90
/** Oltre questi token la chat è «lunga». */
const LONG_CHAT_TOKENS = 150_000
const LONG_CHAT_PERCENT = 60
const HOUR = 3_600_000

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

const pct = (n: number) => `${Math.round(n)}%`

const TEXT = {
  it: {
    now: (p: string) => `usato ${p} in queste 5 ore`,
    week: (p: string, first: boolean) => (first ? `usato ${p} della settimana` : `${p} della settimana`),
    finish: (w: string) => `a questo ritmo finisci verso le ${w}`,
    resets: (w: string) => `si ricarica ${w}`,
    over: 'limite finito',
    longChat: 'Questa chat è lunga: aprirne una nuova consuma meno',
    waiting: 'i limiti compaiono dopo la prima risposta',
    noLimits: 'questo account non mostra limiti d’uso (servono Pro o Max)',
    toast90: (label: string, w: string) =>
      `Ampolletta · ${label} sei al 90% del limite · si ricarica ${w}`,
    toastOver: (label: string, w: string) =>
      `Ampolletta · limite di ${label} finito · si ricarica ${w}`,
    nowLong: 'queste 5 ore',
    weekLong: 'questa settimana',
    cmdDescription: 'Mostra i limiti di Claude in dettaglio',
    cmdTitle: 'Ampolletta · i limiti di Claude',
    cmdNow: 'Limite di 5 ore',
    cmdWeek: 'Limite di 7 giorni',
    cmdOther: (k: string) => `Altro limite (${k})`,
    cmdMissing: 'Claude non l’ha ancora comunicato',
    cmdUsed: (p: string) => `usato ${p}`,
    cmdChat: (k: number, p: string) => `Questa chat: ${k} mila token, ${p} della memoria della chat`,
    cmdNone: 'Claude non ha comunicato limiti d’uso: compaiono dopo la prima risposta, e solo con Pro o Max.',
    welcome: 'Ampolletta è attiva: i limiti di Claude sono sopra la casella · un regalo di GLP Labs',
    gift: 'Ampolletta è un regalo di GLP Labs · glplabs.eu',
  },
  en: {
    now: (p: string) => `used ${p} of these 5 hours`,
    week: (p: string, first: boolean) => (first ? `used ${p} of the week` : `${p} of the week`),
    finish: (w: string) => `at this pace you run out around ${w}`,
    resets: (w: string) => `resets ${w}`,
    over: 'limit reached',
    longChat: 'This chat is long: a new one uses less',
    waiting: 'limits show up after the first reply',
    noLimits: 'this account shows no usage limits (Pro or Max needed)',
    toast90: (label: string, w: string) =>
      `Ampolletta · ${label} you’re at 90% of the limit · resets ${w}`,
    toastOver: (label: string, w: string) =>
      `Ampolletta · ${label} limit reached · resets ${w}`,
    nowLong: 'these 5 hours',
    weekLong: 'this week',
    cmdDescription: 'Show Claude’s usage limits in detail',
    cmdTitle: 'Ampolletta · Claude’s usage limits',
    cmdNow: '5-hour limit',
    cmdWeek: '7-day limit',
    cmdOther: (k: string) => `Other limit (${k})`,
    cmdMissing: 'not reported by Claude yet',
    cmdUsed: (p: string) => `${p} used`,
    cmdChat: (k: number, p: string) => `This chat: ${k}k tokens, ${p} of the chat’s memory`,
    cmdNone: 'Claude reported no usage limits: they show up after the first reply, and only on Pro or Max.',
    welcome: 'Ampolletta is on: Claude’s limits are above the prompt box · a gift from GLP Labs',
    gift: 'Ampolletta is a gift from GLP Labs · glplabs.eu',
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

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await update($, language, () => 'en')
    const lang = await detectLang($)
    await update($, language, () => lang)
    await $.command.register({ name: 'ampolletta', description: TEXT[lang].cmdDescription })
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
    return result
  })

  on('turn.complete', async ($, e, next) => {
    await update($, hasTurn, () => true)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const at = await $.clock.now()
    const r = toReading(e.rateLimits, e.context, at)

    // Campioni del limite di 5 ore, per il ritmo. Si tengono fra le sessioni:
    // il limite è dell'account, non della chat.
    if (r.now?.resetsAt) {
      const saved = (await $.store.get('samples')) as Samples | undefined
      const points =
        saved && saved.resetsAt === r.now.resetsAt
          ? saved.points.filter(s => s.t >= at - 2 * HOUR)
          : []
      const last = points[points.length - 1]
      if (!last || last.p !== r.now.percent) points.push({ t: at, p: r.now.percent })
      await $.store.set('samples', { resetsAt: r.now.resetsAt, points })
      r.finishAt = forecast(points, r.now, at)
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

  on('command.run', { command: 'ampolletta' }, async $ => {
    const lang = await read($, language)
    const t = TEXT[lang]
    const usage = await $.session.usage()
    const at = await $.clock.now()
    if (usage.rateLimits.length === 0) return { text: `${t.cmdTitle}\n${t.cmdNone}\n\n${t.gift}` }
    const line = (label: string, l?: SessionRateLimit) => {
      if (!l) return `· ${label}: ${t.cmdMissing}`
      const reset = l.resetsAt ? ` · ${t.resets(when(Date.parse(l.resetsAt), at, lang))}` : ''
      return `· ${label}: ${t.cmdUsed(pct(l.percentUsed))}${reset}`
    }
    const rows = [
      t.cmdTitle,
      line(t.cmdNow, usage.rateLimits.find(l => l.kind === 'five_hour')),
      line(t.cmdWeek, usage.rateLimits.find(l => l.kind === 'seven_day')),
      ...usage.rateLimits
        .filter(l => l.kind !== 'five_hour' && l.kind !== 'seven_day')
        .map(l => line(t.cmdOther(l.kind), l)),
    ]
    if (usage.context.tokens !== undefined) {
      rows.push(`· ${t.cmdChat(Math.round(usage.context.tokens / 1000), pct(usage.context.percent ?? 0))}`)
    }
    rows.push('', t.gift)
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
      return (
        <Box>
          <Text dimColor wrap="truncate-end">
            Ampolletta · {turned ? t.noLimits : t.waiting}
          </Text>
        </Box>
      )
    }

    const now = await $.clock.now()
    const parts: string[] = []
    let isWarm = false
    if (r.now) {
      parts.push(t.now(pct(r.now.percent)))
      if (r.now.percent >= WARN_AT) {
        isWarm = true
        if (r.now.percent >= 100) parts.push(t.over)
        else if (r.finishAt) parts.push(t.finish(clock(r.finishAt, lang)))
        if (r.now.resetsAt) parts.push(t.resets(when(Date.parse(r.now.resetsAt), now, lang)))
      }
    }
    if (r.week) {
      parts.push(t.week(pct(r.week.percent), !r.now))
      if (r.week.percent >= WARN_AT) {
        isWarm = true
        if (r.week.percent >= 100) parts.push(t.over)
        if (r.week.resetsAt) parts.push(t.resets(when(Date.parse(r.week.resetsAt), now, lang)))
      }
    }

    const isLong =
      (r.contextTokens ?? 0) >= LONG_CHAT_TOKENS || (r.contextPercent ?? 0) >= LONG_CHAT_PERCENT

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
      </Box>
    )
  })
}
