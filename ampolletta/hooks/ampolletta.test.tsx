import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// Ore di prova: 29/11/2026 alle 14:00 (ora del Mac).
const T0 = new Date(2026, 10, 29, 14, 0).getTime()
const MIN = 60_000

const BAND = {
  plugin: 'ampolletta',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 200,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

type Env = { now: number; toasts: string[]; usage: any }

function engine(on: On, macLang: 'it-IT' | 'en-US'): Env {
  const env: Env = { now: T0, toasts: [], usage: { startedAt: T0, context: { window: 200_000 }, rateLimits: [] } }
  const store = new Map<string, unknown>()
  on('clock.now', () => ({ value: env.now }))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => (store.set(e.key, e.value), { value: undefined }))
  on('env.get', () => ({ value: undefined }))
  on('process.run', () => ({
    value: { exitCode: 0, stdout: `(\n    "${macLang}"\n)\n`, stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
  }))
  on('ui.toast', (_, e) => (env.toasts.push(e.text), { value: undefined }))
  on('session.usage', () => ({ value: env.usage }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  return env
}

const at = (h: number, m = 0) => new Date(2026, 10, 29, h, m).toISOString()
const nextMonday9 = new Date(2026, 10, 30, 9, 0).toISOString()

function limits(now: number, week: number) {
  return [
    { kind: 'five_hour', percentUsed: now, resetsAt: at(18) },
    { kind: 'seven_day', percentUsed: week, resetsAt: nextMonday9 },
  ]
}

async function measureWeek($: any, week: number) {
  await $.session.measure({
    context: { window: 200_000, tokens: 20_000, percent: 10 },
    rateLimits: [{ kind: 'seven_day', percentUsed: week, resetsAt: nextMonday9 }],
    changed: ['rateLimits', 'context'],
  })
}

async function measure($: any, now: number, week: number, tokens = 20_000) {
  await $.session.measure({
    context: { window: 200_000, tokens, percent: Math.round((tokens / 200_000) * 100) },
    rateLimits: limits(now, week),
    changed: ['rateLimits', 'context'],
  })
}

async function band($: any, surface: 'terminal' | 'desktop' | 'vscode' | 'mobile') {
  const ui = await $.ui.mount({ ...BAND, surface })
  const texts: string[] = []
  for (const re of [/Claude ·|Ampolletta ·/, /chat/i]) {
    const t = await ui.find({ type: 'Text', text: re })
    if (t?.text && !texts.includes(t.text)) texts.push(t.text)
  }
  await ui.unmount()
  return texts
}

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  test(`IT ${surface}: riga normale, vicino al limite, avvisi, chat lunga`, async ($, on) => {
    const env = engine(on, 'it-IT')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    expect(env.toasts).toEqual(['Ampolletta è attiva: sopra la casella dove scrivi vedi quanto hai usato dei limiti di Claude. Non devi fare niente. Per i dettagli scrivi /ampolletta · un regalo di GLP Labs'])
    env.toasts.length = 0
    // il benvenuto non torna alla sessione dopo
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    expect(env.toasts).toEqual([])
    expect((await band($, surface))[0]).toBe('Ampolletta · i limiti di Claude compaiono qui dopo la sua prima risposta')

    await measure($, 32, 18)
    expect((await band($, surface))[0]).toBe('Claude · usato 32% in queste 5 ore · 18% della settimana')

    // ritmo: 20 punti in 40 minuti → 46 punti in 60 minuti → dal 78% al 100% in 29 minuti
    env.now = T0 + 20 * MIN
    await measure($, 58, 30)
    env.now = T0 + 60 * MIN
    await measure($, 78, 31)
    expect((await band($, surface))[0]).toBe(
      'Claude · usato 78% in queste 5 ore · a questo ritmo finisci verso le 15:28 · si ricarica alle 18:00 · 31% della settimana',
    )

    env.now = T0 + 90 * MIN
    await measure($, 91, 32)
    await measure($, 92, 32)
    expect(env.toasts).toEqual(['Ampolletta · hai usato il 90% del limite di queste 5 ore: si ricarica alle 18:00. Fai prima le cose importanti.'])

    env.now = T0 + 110 * MIN
    await measure($, 100, 33)
    expect(env.toasts[1]).toBe('Ampolletta · hai finito il limite di queste 5 ore: potrai riprendere a usare Claude alle 18:00.')
    expect((await band($, surface))[0]).toBe(
      'Claude · usato 100% in queste 5 ore · limite finito · si ricarica alle 18:00 · 33% della settimana',
    )

    await measure($, 40, 75, 160_000)
    const rows = await band($, surface)
    expect(rows[0]).toBe('Claude · usato 40% in queste 5 ore · 75% della settimana · si ricarica domani alle 9:00')
    expect(rows[1]).toBe('Questa chat è lunga e consuma i limiti più in fretta: per il prossimo lavoro aprine una nuova')

    // solo il limite settimanale, come capita oggi
    await measureWeek($, 12)
    expect((await band($, surface))[0]).toBe('Claude · usato 12% della settimana')

    // il dettaglio di /ampolletta, con la riga di GLP Labs in fondo
    env.usage = { startedAt: T0, context: { window: 200_000, tokens: 160_000, percent: 80 }, rateLimits: limits(40, 75) }
    const out = await $.command.run({ command: 'ampolletta', args: '' } as any)
    expect((out as any).text).toBe([
      'Ampolletta · quanto hai usato dei limiti di Claude',
      'Attenzione: un limite sta per finire. Fai prima le cose importanti, oppure aspetta che si ricarichi.',
      '',
      '· Limite di 5 ore: usato 40% · si ricarica alle 18:00',
      '· Limite di 7 giorni: usato 75% · si ricarica domani alle 9:00',
      '· Questa chat: 160 mila token, cioè 80% di quanto Claude riesce a tenere a mente',
      '  Questa chat è lunga e consuma i limiti più in fretta: per il prossimo lavoro aprine una nuova.',
      '',
      'Cosa vuol dire:',
      '· Limite di 5 ore: quanto puoi usare Claude in 5 ore. All’ora indicata si ricarica da solo e riparte da zero.',
      '· Limite di 7 giorni: quanto puoi usare Claude in una settimana, sommando tutte le chat. Anche questo si ricarica da solo.',
      '· La percentuale è la parte già usata: 100% vuol dire limite finito. Sono gli stessi numeri di Impostazioni › Utilizzo nell’app Claude.',
      '',
      'Ampolletta è un regalo di GLP Labs · glplabs.eu',
    ].join('\n'))
  })

  test(`EN ${surface}: same cases in American English`, async ($, on) => {
    const env = engine(on, 'en-US')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    expect(env.toasts).toEqual(['Ampolletta is on: above the box where you type, you see how much of Claude’s limits you’ve used. Nothing to do. For details, type /ampolletta · a gift from GLP Labs'])
    env.toasts.length = 0
    expect((await band($, surface))[0]).toBe('Ampolletta · Claude’s limits show up here after its first reply')

    await measure($, 32, 18)
    expect((await band($, surface))[0]).toBe('Claude · used 32% of these 5 hours · 18% of the week')

    env.now = T0 + 20 * MIN
    await measure($, 58, 30)
    env.now = T0 + 60 * MIN
    await measure($, 78, 31)
    expect((await band($, surface))[0]).toBe(
      'Claude · used 78% of these 5 hours · at this pace you run out around 3:28 PM · resets at 6:00 PM · 31% of the week',
    )

    env.now = T0 + 90 * MIN
    await measure($, 91, 32)
    env.now = T0 + 110 * MIN
    await measure($, 100, 33)
    expect(env.toasts).toEqual([
      'Ampolletta · you’ve used 90% of the 5-hour limit: it resets at 6:00 PM. Do the important things first.',
      'Ampolletta · you’ve reached the 5-hour limit: you can use Claude again at 6:00 PM.',
    ])

    await measure($, 40, 75, 160_000)
    const rows = await band($, surface)
    expect(rows[0]).toBe('Claude · used 40% of these 5 hours · 75% of the week · resets tomorrow at 9:00 AM')
    expect(rows[1]).toBe('This chat is long and uses up the limits faster: open a new one for your next task')

    await measureWeek($, 12)
    expect((await band($, surface))[0]).toBe('Claude · used 12% of the week')
  })
}

test('Windows in italiano: la lingua arriva dal registro', async ($, on) => {
  const env: Env = { now: T0, toasts: [], usage: { startedAt: T0, context: { window: 200_000 }, rateLimits: [] } }
  on('clock.now', () => ({ value: env.now }))
  on('store.get', () => ({ value: true }))
  on('store.set', () => ({ value: undefined }))
  on('env.get', () => ({ value: undefined }))
  on('process.run', (_, e) => {
    if (e.argv[0] === '/usr/bin/defaults') throw new Error('not found')
    return { value: { exitCode: 0, stdout: '\r\nHKEY_CURRENT_USER\\Control Panel\\International\r\n    LocaleName    REG_SZ    it-IT\r\n\r\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('ui.toast', (_, e) => (env.toasts.push(e.text), { value: undefined }))
  on('session.usage', () => ({ value: env.usage }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect((await band($, 'desktop'))[0]).toBe('Ampolletta · i limiti di Claude compaiono qui dopo la sua prima risposta')
})

test('account senza limiti, dopo una risposta', async ($, on) => {
  engine(on, 'it-IT')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.turn.complete({ answer: 'ciao', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  expect((await band($, 'terminal'))[0]).toBe(
    'Ampolletta · con questo account Claude non comunica i limiti d’uso: li mostra solo con i piani Pro, Max o Ultra',
  )
})

// Settimana che si ricarica sabato 5/12 alle 9:00 (iniziata sabato 28/11 alle 9:00).
const saturday9 = new Date(2026, 11, 5, 9, 0).toISOString()
const HOURS = 60 * MIN

async function measureLimits($: any, now: number | undefined, week: number) {
  const rateLimits: any[] = [{ kind: 'seven_day', percentUsed: week, resetsAt: saturday9 }]
  if (now !== undefined) rateLimits.unshift({ kind: 'five_hour', percentUsed: now, resetsAt: at(18) })
  await $.session.measure({
    context: { window: 200_000, tokens: 20_000, percent: 10 },
    rateLimits,
    changed: ['rateLimits', 'context'],
  })
}

for (const [lang, mac] of [['it', 'it-IT'], ['en', 'en-US']] as const) {
  test(`${lang.toUpperCase()}: previsione della settimana (ritmo delle ultime 24 ore, o media se mancano)`, async ($, on) => {
    const env = engine(on, mac)
    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    const it = lang === 'it'

    // sotto il 70%: nessuna previsione
    await measureLimits($, undefined, 50)
    expect((await band($, 'desktop'))[0]).toBe(it ? 'Claude · usato 50% della settimana' : 'Claude · used 50% of the week')

    // 22 punti in 8 ore → dal 72% al 100% in circa 10 ore: lunedì verso le 8
    env.now = T0 + 8 * HOURS
    await measureLimits($, undefined, 72)
    expect((await band($, 'desktop'))[0]).toBe(
      it
        ? 'Claude · usato 72% della settimana · a questo ritmo finisce domani verso le 8 · si ricarica sabato alle 9:00'
        : 'Claude · used 72% of the week · at this pace it runs out tomorrow around 8 AM · resets Saturday at 9:00 AM',
    )

    // un giorno quasi fermo: a questo ritmo arriva dopo la ricarica, niente previsione
    env.now = T0 + 30 * HOURS
    await measureLimits($, undefined, 73)
    expect((await band($, 'desktop'))[0]).toBe(
      it ? 'Claude · usato 73% della settimana · si ricarica sabato alle 9:00' : 'Claude · used 73% of the week · resets Saturday at 9:00 AM',
    )

    // nessuna lettura recente (es. appena installata): media dall'inizio della settimana
    env.now = new Date(2026, 11, 3, 14, 0).getTime()
    await measureLimits($, undefined, 80)
    expect((await band($, 'desktop'))[0]).toBe(
      it
        ? 'Claude · usato 80% della settimana · a questo ritmo finisce domani verso le 21 · si ricarica sabato alle 9:00'
        : 'Claude · used 80% of the week · at this pace it runs out tomorrow around 9 PM · resets Saturday at 9:00 AM',
    )
  })
}

test('IT: due previsioni insieme, sulla riga resta la più vicina; /ampolletta le mostra tutte e due', async ($, on) => {
  const env = engine(on, 'it-IT')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await measureLimits($, 32, 50)
  env.now = T0 + 20 * MIN
  await measureLimits($, 58, 60)
  env.now = T0 + 60 * MIN
  await measureLimits($, 78, 75)
  // 5 ore: 15:28; settimana: lunedì verso l'una → resta quella delle 5 ore
  expect((await band($, 'terminal'))[0]).toBe(
    'Claude · usato 78% in queste 5 ore · a questo ritmo finisci verso le 15:28 · si ricarica alle 18:00 · 75% della settimana · si ricarica sabato alle 9:00',
  )
  env.usage = {
    startedAt: T0,
    context: { window: 200_000 },
    rateLimits: [
      { kind: 'five_hour', percentUsed: 78, resetsAt: at(18) },
      { kind: 'seven_day', percentUsed: 75, resetsAt: saturday9 },
    ],
  }
  const out = await $.command.run({ command: 'ampolletta', args: '' } as any)
  expect((out as any).text).toBe([
    'Ampolletta · quanto hai usato dei limiti di Claude',
    'Attenzione: un limite sta per finire. Fai prima le cose importanti, oppure aspetta che si ricarichi.',
    '',
    '· Limite di 5 ore: usato 78% · a questo ritmo finisci verso le 15:28 · si ricarica alle 18:00',
    '· Limite di 7 giorni: usato 75% · a questo ritmo finisce domani verso l’una · si ricarica sabato alle 9:00',
    '',
    'Cosa vuol dire:',
    '· Limite di 5 ore: quanto puoi usare Claude in 5 ore. All’ora indicata si ricarica da solo e riparte da zero.',
    '· Limite di 7 giorni: quanto puoi usare Claude in una settimana, sommando tutte le chat. Anche questo si ricarica da solo.',
    '· La percentuale è la parte già usata: 100% vuol dire limite finito. Sono gli stessi numeri di Impostazioni › Utilizzo nell’app Claude.',
    '',
    'Ampolletta è un regalo di GLP Labs · glplabs.eu',
  ].join('\n'))

  // la settimana finisce prima (15:48) delle 5 ore (15:55): resta quella della settimana
  env.now = T0 + 90 * MIN
  await measureLimits($, 90, 99)
  expect((await band($, 'terminal'))[0]).toBe(
    'Claude · usato 90% in queste 5 ore · si ricarica alle 18:00 · 99% della settimana · a questo ritmo finisce oggi verso le 16 · si ricarica sabato alle 9:00',
  )
})

test('/ampolletta dice se è tutto a posto o se un limite è finito, in italiano e in inglese', async ($, on) => {
  const env = engine(on, 'it-IT')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const run = async () => ((await $.command.run({ command: 'ampolletta', args: '' } as any)) as any).text as string
  env.usage = { startedAt: T0, context: { window: 200_000, tokens: 20_000, percent: 10 }, rateLimits: limits(20, 30) }
  const ok = (await run()).split('\n')
  expect(ok[1]).toBe('Tutto a posto: hai ancora margine, non devi fare niente.')
  expect(ok).toContain('· Questa chat: 20 mila token, cioè 10% di quanto Claude riesce a tenere a mente')
  expect(ok.some(r => r.includes('Questa chat è lunga'))).toBe(false)
  env.usage = { ...env.usage, rateLimits: limits(100, 30) }
  expect((await run()).split('\n')[1]).toBe(
    'Un limite è finito: potrai riprendere a usare Claude quando si ricarica (l’ora è qui sotto).',
  )
})

test('EN: /ampolletta says what the numbers mean', async ($, on) => {
  const env = engine(on, 'en-US')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  env.usage = { startedAt: T0, context: { window: 200_000, tokens: 20_000, percent: 10 }, rateLimits: limits(20, 30) }
  const out = ((await $.command.run({ command: 'ampolletta', args: '' } as any)) as any).text as string
  expect(out).toBe([
    'Ampolletta · how much of Claude’s limits you’ve used',
    'All good: you still have room, nothing to do.',
    '',
    '· 5-hour limit: 20% used · resets at 6:00 PM',
    '· 7-day limit: 30% used · resets tomorrow at 9:00 AM',
    '· This chat: 20k tokens, 10% of what Claude can keep in mind',
    '',
    'What it means:',
    '· 5-hour limit: how much you can use Claude in 5 hours. At the time shown it resets by itself and starts from zero.',
    '· 7-day limit: how much you can use Claude in a week, across all your chats. It resets by itself too.',
    '· The percentage is the part already used: 100% means the limit has run out. Same numbers as Settings › Usage in the Claude app.',
    '',
    'Ampolletta is a gift from GLP Labs · glplabs.eu',
  ].join('\n'))
})
