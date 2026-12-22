import { useEffect } from 'react'

import { onPersistentScriptsStateChange, syncPersistentScripts } from '../service/persistentScripts'

export function usePersistentScriptsSync(onRestored: () => void, onFailed?: () => void): void {
    useEffect(() => {
        let isMounted = true

        async function sync() {
            const result = await syncPersistentScripts()

            if (isMounted && result === 'failed') {
                onFailed?.()
            }

            return result
        }

        sync().then((result) => {
            if (isMounted && result === 'restored') {
                onRestored()
            }
        })

        const stopWatching = onPersistentScriptsStateChange(sync)

        return () => {
            isMounted = false
            stopWatching()
        }
    }, [onRestored, onFailed])
}
