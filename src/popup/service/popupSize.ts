const POPUP_WIDTH = 620
const POPUP_MAX_HEIGHT_IN_SCREEN_PX = 600
const CHROME_MIN_ZOOM = 0.25

const TALLER_THAN_ANY_POPUP = POPUP_MAX_HEIGHT_IN_SCREEN_PX / CHROME_MIN_ZOOM

interface Size {
    width: number
    height: number
}

export function requestLargestPopupSize(): void {
    const html = document.documentElement
    const wanted: Size = { width: POPUP_WIDTH, height: TALLER_THAN_ANY_POPUP }

    requestPopupSize(html, wanted)
    requestPopupSize(html, sizeWithin(wanted, windowSizeAfterLayout(html)))
}

export function popupScroller(): HTMLElement | null {
    return document.getElementById('root')
}

function requestPopupSize(html: HTMLElement, size: Size): void {
    html.style.setProperty('--requested-popup-width', `${size.width}px`)
    html.style.setProperty('--requested-popup-height', `${size.height}px`)
}

function sizeWithin(size: Size, bounds: Size): Size {
    return { width: Math.min(size.width, bounds.width), height: Math.min(size.height, bounds.height) }
}

function windowSizeAfterLayout(html: HTMLElement): Size {
    layOutNow(html)

    return { width: innerWidth, height: innerHeight }
}

function layOutNow(element: HTMLElement): void {
    element.getBoundingClientRect()
}
