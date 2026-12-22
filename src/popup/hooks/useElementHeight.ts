import { RefObject, useEffect, useState } from 'react'

export function useElementHeight(ref: RefObject<HTMLElement | null>): number {
    const [height, setHeight] = useState(0)

    useEffect(() => {
        const element = ref.current
        if (!element) {
            return
        }

        const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize))
        observer.observe(element)

        return () => observer.disconnect()
    }, [ref])

    return height
}
