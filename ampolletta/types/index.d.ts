export type Window = { percent: number; resetsAt?: string }

export type Reading = {
  /** Limite di 5 ore («adesso»). */
  now?: Window
  /** Limite di 7 giorni («settimana»). */
  week?: Window
  /** Token della chat (contesto) e percentuale della finestra. */
  contextTokens?: number
  contextPercent?: number
  /** Quando è arrivata la lettura, in millisecondi. */
  at: number
  /** Previsione di fine del limite di 5 ore, in millisecondi; assente se non serve. */
  finishAt?: number
  /** Previsione di fine del limite di 7 giorni, in millisecondi; assente se non serve. */
  weekFinishAt?: number
}

export type Lang = 'it' | 'en'

export type Versions = {
  /** La versione che gira in questa chat. */
  mine?: string
  /** La versione installata sul computer (può essere più nuova di questa chat). */
  installed?: string
  /** L'ultima versione pubblicata su GitHub. */
  latest?: string
  /** L'aggiornamento automatico: on, off, settings-off (spento nelle impostazioni), missing (non da marketplace). */
  auto?: 'on' | 'off' | 'settings-off' | 'missing'
}

declare module 'claude-code' {
  interface PluginState {
    ampolletta: { reading: Reading | null; lang: Lang; hasTurn: boolean; versions: Versions }
  }
}
