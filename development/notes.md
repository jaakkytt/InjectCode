# Popup size and style

How `src/popup/Popup.css` sizes the popup and turns it into a view of one maximized code block.

**The page** It is only the popup's size request to Chrome. `html` and `body` take the size that
`src/popup/service/popupSize.ts` asks for and never scroll. The page scrollbar has zero width, so Chrome keeps
the requested width while it sizes the window.

**The scroller** `#root` covers the window and is the popup's only scroller. Its vertical scrollbar always
shows, so the content keeps its width whether the list fits or not. The pinned bars set its scroll padding, in
`UrlTabs.styles.ts` and `Footer.styles.ts`, which keeps content brought into view clear of them.

**Maximized code block** A code block with `data-maximized` turns the popup into a view of that one script.
Everything else is hidden apart from the snackbars, so feedback such as a failed save still shows. Every element
from `#root` down to the editor fills the popup as a column, even while the code block's expand transition runs.
The editor grows to the full length of the script and the width of its longest line, and `#root`'s scrollbars
scroll the script. The editor's parts style themselves for this view on the same attribute, in
`AccordionBody.styles.ts` and `StatusOutline.styles.ts`.

**Header and scroll padding** The code block's header stays at the top left, as wide as the window, over the
script scrolling beneath it. `--maximized-header-height` holds its height, measured by
`src/popup/hooks/useCodeBlockMaximize.ts`, for the editor's parts that pin below it. `#root`'s scroll padding
replaces the pinned bars' one: lines the cursor or a search match brings into view land below the header, or
below the open search box, and right of the line numbers.

**Short popups** In a popup under 300px tall (`SHORT_POPUP_MEDIA` in `src/popup/styles/popupMedia.ts`) the
header scrolls away with the script and the editor's parts pin to the top.

**Leaving the view** The header shows no expand arrow and no pointer cursor: Restore is the only way back to the
list.
