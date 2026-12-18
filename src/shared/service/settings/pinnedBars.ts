import { LOCAL_STORAGE_FOOTER_PINNED, LOCAL_STORAGE_HEADER_PINNED } from '../../constants'

const STORAGE_KEYS: Record<PopupBar, string> = {
    header: LOCAL_STORAGE_HEADER_PINNED,
    footer: LOCAL_STORAGE_FOOTER_PINNED,
}

export type PopupBar = 'header' | 'footer'

export function isBarPinned(bar: PopupBar): boolean {
    return localStorage.getItem(STORAGE_KEYS[bar]) === 'true'
}

export function setBarPinned(bar: PopupBar, isPinned: boolean) {
    if (isPinned) {
        localStorage.setItem(STORAGE_KEYS[bar], 'true')
    } else {
        localStorage.removeItem(STORAGE_KEYS[bar])
    }
}
