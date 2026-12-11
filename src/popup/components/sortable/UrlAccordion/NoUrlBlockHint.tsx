import { styled } from '@mui/material/styles'

import AddIconRef from '../../../../shared/components/AddIconRef'
import { useView } from '../../../providers/ViewProvider'
import { TabIndex } from '../../../types'

const HOW_TO_RUN: Record<TabIndex, { beforeIcon: string; afterIcon: string }> = {
    [TabIndex.Current]: { beforeIcon: 'No URL matches this page yet. Add one with', afterIcon: 'to run scripts here.' },
    [TabIndex.All]: { beforeIcon: 'No URLs yet. Add one with', afterIcon: 'to run scripts.' },
}

const Hint = styled('p')(({ theme }) => ({
    ...theme.typography.body2,
    color: theme.palette.text.secondary,
    textAlign: 'center',
    minHeight: 60,
    margin: '8px 0 0',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
}))

export default function NoUrlBlockHint() {
    const { beforeIcon, afterIcon } = HOW_TO_RUN[useView()]

    return (
        <Hint>
            <span>{beforeIcon} <AddIconRef color="disabled" /> {afterIcon}</span>
            <span>Shared scripts never run on their own. They run first whenever a URL's scripts run.</span>
        </Hint>
    )
}
