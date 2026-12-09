type ProgressStorage = Pick<Storage, 'getItem' | 'setItem'>
type GameSettings = {muteAudio: boolean}
type CrazyGamesSDK = {
 init(): Promise<void>
 environment: string
 data: ProgressStorage
 game: {
  settings: GameSettings
  addSettingsChangeListener(listener: (settings: GameSettings) => void): void
  gameplayStart(): void
  gameplayStop(): void
 }
 ad: {
  requestAd(type: 'rewarded', callbacks: {
   adStarted(): void
   adFinished(): void
   adError(): void
  }): void
 }
}

export async function loadCrazyGames() {
 if (import.meta.env.MODE !== 'crazygames') return
 const script = document.createElement('script')
 script.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
 const ready = new Promise<CrazyGamesSDK | undefined>(resolve => {
  script.onerror = () => resolve(undefined)
  script.onload = async () => {
   try {
    const sdk = (window as Window & {CrazyGames?: {SDK: CrazyGamesSDK}}).CrazyGames?.SDK
    await sdk?.init()
    resolve(sdk && ['local', 'crazygames'].includes(sdk.environment) ? sdk : undefined)
   } catch {
    resolve(undefined)
   }
  }
 })
 let timeout = 0
 try {
  document.head.append(script)
  return await Promise.race([ready, new Promise<undefined>(resolve => {
   timeout = window.setTimeout(resolve, 9000, undefined)
  })])
 } finally {
  clearTimeout(timeout)
  script.remove()
 }
}

export function selectProgressStorage(local: Storage | undefined, cloud?: ProgressStorage) {
 if (!cloud) return local
 const marker = 'runner-crazygames-migrated-v1'
 try {
  const existingPlayer = cloud.getItem('runner-id')
  if (!local || local.getItem(marker)) return cloud
  if (existingPlayer === null && local.getItem('runner-id')) {
   for (let i = 0; i < local.length; i++) {
    const key = local.key(i)
    if (!key || !key.startsWith('runner-') || [marker, 'runner-id', 'runner-coins-test-v1'].includes(key)) continue
    const value = local.getItem(key)
    if (value !== null && cloud.getItem(key) === null) cloud.setItem(key, value)
   }
   cloud.setItem('runner-id', local.getItem('runner-id')!)
  }
 } catch {
  return local
 }
 try { local.setItem(marker, '1') } catch {}
 return cloud
}
