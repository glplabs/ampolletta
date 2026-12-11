import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// Aggiornamenti: versione di questa chat, versione installata, ultima su GitHub,
// aggiornamento automatico e il comando /ampolletta automatico.

const T0 = new Date(2026, 11, 7, 10, 0).getTime()
const HOUR = 3_600_000
const PLUGINS = '/Users/prova/.claude/plugins'

const BAND = {
  plugin: 'ampolletta',
  component: 'AbovePrompt',
  surface: 'desktop',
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

type Env = {
  now: number
  mine: string
  installed?: string
  latest?: string
  /** autoUpdate nelle impostazioni (extraKnownMarketplaces); assente = non impostato */
  settingsAuto?: boolean
  /** la voce di Ampolletta in known_marketplaces.json; undefined = non c'è */
  known?: { autoUpdate?: boolean }
  fetches: number
  writes: { path: string; text: string }[]
  commands: string[][]
  toasts: number
  /** i giri ogni 10 minuti in attesa: uno per ogni timer acceso */
  ticks: (() => void)[]
}

function newEnv(over: Partial<Env>): Env {
  return {
    now: T0,
    mine: '0.1.3',
    installed: '0.1.3',
    latest: '0.1.3',
    known: { autoUpdate: false },
    fetches: 0,
    writes: [],
    commands: [],
    toasts: 0,
    ticks: [],
    ...over,
  }
}

function engine(on: On, macLang: 'it-IT' | 'en-US', env: Env) {
  const store = new Map<string, unknown>()
  on('clock.now', () => ({ value: env.now }))
  on('clock.after', () => ({ value: undefined })) // il controllo parte subito
  on('clock.every', () => new Promise(r => env.ticks.push(() => r({ value: undefined })))) // parte con tick()
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => (store.set(e.key, e.value), { value: undefined }))
  on('env.get', (_, e) => ({ value: ({ HOME: '/Users/prova' } as Record<string, string>)[e.name] }))
  on('settings.read', () => ({
    value:
      env.settingsAuto === undefined
        ? {}
        : { extraKnownMarketplaces: { ampolletta: { autoUpdate: env.settingsAuto } } },
  }))
  on('fs.read', (_, e) => {
    if (e.path.endsWith('/.claude-plugin/plugin.json')) return { value: JSON.stringify({ version: env.mine }) }
    if (e.path === `${PLUGINS}/installed_plugins.json` && env.installed) {
      return {
        value: JSON.stringify({
          version: 2,
          plugins: { 'ampolletta@ampolletta': [{ scope: 'user', version: env.installed }] },
        }),
      }
    }
    if (e.path === `${PLUGINS}/known_marketplaces.json` && env.known) {
      return {
        value: JSON.stringify({
          altro: { source: { source: 'github', repo: 'x/y' } },
          ampolletta: { source: { source: 'github', repo: 'glplabs/ampolletta' }, ...env.known },
        }),
      }
    }
    return { deny: 'file mancante' }
  })
  on('fs.write', (_, e) => {
    env.writes.push({ path: e.path, text: e.text })
    if (e.path === `${PLUGINS}/known_marketplaces.json`) env.known = JSON.parse(e.text).ampolletta
    return { value: undefined }
  })
  on('http.fetch', () => {
    env.fetches++
    return { value: { status: 200, ok: true, headers: {}, text: JSON.stringify({ version: env.latest }) } }
  })
  on('process.run', (_, e) => {
    env.commands.push([...e.argv])
    return {
      value: { exitCode: 0, stdout: `(\n    "${macLang}"\n)\n`, stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
    }
  })
  on('ui.toast', () => (env.toasts++, { value: undefined }))
  on('session.usage', () => ({ value: { startedAt: T0, context: { window: 200_000 }, rateLimits: [] } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
}

// lascia finire il controllo partito in sottofondo
async function settle() {
  await new Promise(r => (globalThis as any).setTimeout(r, 30))
}

async function note($: any): Promise<string | undefined> {
  const ui = await $.ui.mount(BAND)
  const t = await ui.find({ type: 'Text', text: /è uscita|è installata la versione|is out|is installed/ })
  await ui.unmount()
  return t?.text
}

async function start($: any) {
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await settle()
}

// passano 10 minuti: parte il giro di ogni timer acceso
async function tick(env: Env) {
  const now = env.ticks.splice(0)
  now.forEach(go => go())
  await settle()
}

async function cmd($: any, args = ''): Promise<string> {
  return ((await $.command.run({ command: 'ampolletta', args } as any)) as any).text
}

test('IT: versione nuova, aggiornamento spento → suggerisce /ampolletta automatico; un controllo al giorno', async ($, on) => {
  const env = newEnv({ latest: '0.1.4' })
  engine(on, 'it-IT', env)
  await start($)
  expect(env.fetches).toBe(1)
  expect(await note($)).toBe('Ampolletta · è uscita la versione 0.1.4: scrivi /ampolletta automatico e si aggiorna da sola')
  // nessun comando dell'app: solo la lingua del Mac
  expect(env.commands.every(c => c[0] === '/usr/bin/defaults')).toBe(true)

  env.now = T0 + 5 * HOUR // lo stesso giorno non ricontrolla
  await tick(env)
  expect(env.fetches).toBe(1)
  env.now = T0 + 25 * HOUR // il giorno dopo sì
  await tick(env)
  expect(env.fetches).toBe(2)
})

test('avvio doppio (Claude Code 2.1.334 e dopo): il lavoro dell’avvio si fa una volta sola', async ($, on) => {
  const env = newEnv({ latest: '0.1.4' })
  engine(on, 'it-IT', env)
  await Promise.all([
    $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true }),
    $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true }),
  ])
  await settle()
  await start($) // e una terza volta, dopo
  expect(env.fetches).toBe(1) // GitHub letto una volta
  expect(env.toasts).toBe(1) // benvenuto una volta
  expect(env.ticks.length).toBe(1) // un solo giro ogni 10 minuti
  expect(await note($)).toBe('Ampolletta · è uscita la versione 0.1.4: scrivi /ampolletta automatico e si aggiorna da sola')
  expect(await cmd($)).toContain('Versione 0.1.3')
})

test('IT: /ampolletta automatico accende l’aggiornamento come /plugin › Marketplaces', async ($, on) => {
  const env = newEnv({ latest: '0.1.4' })
  engine(on, 'it-IT', env)
  await start($)
  expect(await cmd($)).toContain('Aggiornamento automatico spento: le versioni nuove non arrivano da sole. Per accenderlo scrivi /ampolletta automatico.')

  expect(await cmd($, 'automatico')).toBe(
    'Fatto: da ora Ampolletta si aggiorna da sola. Una versione nuova arriva nelle chat che apri dopo; in una chat già aperta basta scrivere /reload-plugins.',
  )
  expect(env.writes.length).toBe(1)
  const written = JSON.parse(env.writes[0]!.text)
  expect(written.ampolletta.autoUpdate).toBe(true)
  expect(written.ampolletta.source).toEqual({ source: 'github', repo: 'glplabs/ampolletta' }) // il resto non cambia
  expect(written.altro).toEqual({ source: { source: 'github', repo: 'x/y' } })
  expect(await note($)).toBe(undefined) // arriverà da sola
  expect(await cmd($)).toContain('Aggiornamento automatico acceso: le versioni nuove arrivano da sole')

  // la seconda volta non riscrive niente
  expect(await cmd($, 'automatico')).toBe('L’aggiornamento automatico di Ampolletta è già acceso: non devi fare niente.')
  expect(env.writes.length).toBe(1)
})

test('IT: spento nelle impostazioni → lo dice e non tocca i file', async ($, on) => {
  const env = newEnv({ latest: '0.1.4', settingsAuto: false })
  engine(on, 'it-IT', env)
  await start($)
  expect(await note($)).toBe('Ampolletta · è uscita la versione 0.1.4: per averla scrivi /plugin, scegli Ampolletta e poi «Aggiorna»')
  expect(await cmd($, 'automatico')).toBe(
    'L’aggiornamento automatico è spento nelle impostazioni di Claude Code, e da qui non si può cambiare. Per accenderlo chiedi alla tua AI: «Accendi l’aggiornamento automatico del marketplace ampolletta nelle impostazioni di Claude Code».',
  )
  expect(env.writes).toEqual([])
})

test('IT: non installata dal marketplace → lo dice e non tocca i file', async ($, on) => {
  const env = newEnv({ known: undefined })
  engine(on, 'it-IT', env)
  await start($)
  expect(await cmd($, 'automatico')).toBe(
    'Questa Ampolletta non è stata installata dal suo marketplace (glplabs/ampolletta), quindi non si può aggiornare da sola. Per averlo, reinstallala come spiega la guida: github.com/glplabs/ampolletta',
  )
  expect(env.writes).toEqual([])
})

test('IT: chat rimasta indietro → avviso nella riga e in /ampolletta', async ($, on) => {
  const env = newEnv({ installed: '0.1.4', latest: '0.1.4', known: { autoUpdate: true } })
  engine(on, 'it-IT', env)
  await start($)
  expect(await note($)).toBe('Ampolletta · è installata la versione 0.1.4: scrivi /reload-plugins per usarla in questa chat')
  expect(await cmd($)).toBe(
    [
      'Ampolletta · quanto hai usato dei limiti di Claude',
      'Claude non ha ancora comunicato i limiti d’uso. Compaiono dopo la sua prima risposta, e solo con i piani Pro, Max o Ultra: con gli altri account non c’è niente da mostrare.',
      '',
      'Ampolletta · è installata la versione 0.1.4: scrivi /reload-plugins per usarla in questa chat',
      'Aggiornamento automatico acceso: le versioni nuove arrivano da sole nelle chat che apri dopo. Non devi fare niente.',
      '',
      'Ampolletta è un regalo di GLP Labs · glplabs.eu',
      'Versione 0.1.3',
    ].join('\n'),
  )
})

test('EN: new version, /ampolletta auto, a chat left behind', async ($, on) => {
  const env = newEnv({ latest: '0.1.4' })
  engine(on, 'en-US', env)
  await start($)
  expect(await note($)).toBe('Ampolletta · version 0.1.4 is out: type /ampolletta auto and it updates by itself')
  expect(await cmd($, 'auto')).toBe(
    'Done: from now on Ampolletta updates by itself. A new version reaches the chats you open next; in a chat that is already open, type /reload-plugins.',
  )
  env.installed = '0.1.4'
  await cmd($) // rilegge i file
  expect(await note($)).toBe('Ampolletta · version 0.1.4 is installed: type /reload-plugins to use it in this chat')
})

test('tutto aggiornato: nessun avviso', async ($, on) => {
  const env = newEnv({})
  engine(on, 'it-IT', env)
  await start($)
  expect(await note($)).toBe(undefined)
  expect(
    (await cmd($)).endsWith(
      'Tutto a posto: hai l’ultima versione.\nAggiornamento automatico spento: le versioni nuove non arrivano da sole. Per accenderlo scrivi /ampolletta automatico.\n\nAmpolletta è un regalo di GLP Labs · glplabs.eu\nVersione 0.1.3',
    ),
  ).toBe(true)
})

test('versioni di prova: 0.1.3-prova.2 dopo la prova.1, e la 0.1.3 vera dopo tutte e due', async ($, on) => {
  const env = newEnv({ mine: '0.1.3-prova.1', installed: '0.1.3-prova.2', latest: '0.1.2' })
  engine(on, 'it-IT', env)
  await start($)
  expect(await note($)).toBe(
    'Ampolletta · è installata la versione 0.1.3-prova.2: scrivi /reload-plugins per usarla in questa chat',
  )
  env.mine = '0.1.3-prova.2'
  env.latest = '0.1.3'
  env.now = T0 + 25 * HOUR
  await tick(env)
  expect(await note($)).toBe('Ampolletta · è uscita la versione 0.1.3: scrivi /ampolletta automatico e si aggiorna da sola')
})
