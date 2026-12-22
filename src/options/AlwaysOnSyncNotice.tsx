import { Alert } from '@mui/material'
import React, { ReactNode, useCallback, useState } from 'react'

import { usePersistentScriptsSync } from '../shared/hooks/usePersistentScriptsSync'

interface Props {
    restored: ReactNode
    failed: ReactNode
}

const AlwaysOnSyncNotice = ({ restored, failed }: Props) => {
    const [outcome, setOutcome] = useState<'restored' | 'failed' | null>(null)

    usePersistentScriptsSync(
        useCallback(() => setOutcome('restored'), []),
        useCallback(() => setOutcome('failed'), []),
    )

    if (outcome === null) {
        return null
    }

    return <Alert severity={outcome === 'failed' ? 'error' : 'info'} onClose={() => setOutcome(null)}>
        {outcome === 'failed' ? failed : restored}
    </Alert>
}

export default AlwaysOnSyncNotice
