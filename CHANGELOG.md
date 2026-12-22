# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.1.1] - 2026-12-22

### Fixed

- **[#15]** *Always on* scripts that Chrome dropped, as can happen after an extension update, are registered again
  when the popup or options page opens or the background worker starts

## [2.1.0] - 2026-12-22

### Changed

- **[#11]** Improved tooltips and guidance notes on how scripts run, Shared scripts in particular
- **[#9]** Empty blocks show how to add a script: drag one in or use the + button
- **[#8]** Autosave status in code blocks is shown on the editor's border instead of a cloud icon

### Added

- **[#12]** Code blocks can be maximized to fill the popup, with a button or an optional keybinding
- **[#10]** Options to keep the popup's header and footer in view while its content scrolls

### Fixed

- **[#12]** The popup shows a single scrollbar and fits its window at every page zoom
- **[#6]** Dragging a text selection out of a title field no longer cancels the edit

## [2.0.0] - 2026-11-27

### Changed

- **[#4]** **Breaking:** Rebuilt for Chrome Manifest V3
- **[#4]** **Breaking:** Scripts are now stored in chrome.storage.local, user preferences in localStorage
- **[#4]** Reworked the whole UI

### Added

- **[#4]** Scripts are organized by the URL patterns they match
- **[#4]** Separate views for the scripts matching the current tab and for all scripts
- **[#4]** Options page with settings, usage docs and troubleshooting
- **[#4]** Always on mode to run scripts automatically on matching pages
- **[#4]** CSS scripts alongside JavaScript
- **[#4]** Shared scripts that run before every URL's own scripts
- **[#4]** Export and import of scripts as a backup file
- **[#4]** The popup reopens where you left off: selected view, open blocks and the last block or editor, per host, per tab or off
- **[#4]** One-time import of version 1.x scripts into Shared, all set to Disabled

### Removed

- **[#4]** **Breaking:** jQuery is no longer included
- **[#4]** **Breaking:** The global `InjectCode` object, `openTab(url)` and `XhrMonitor` are no longer available to scripts

## [1.1.0] - 2015-04-01

### Added

- Global InjectCode object which is exported into the content pages (allowing to use attached methods in the Chrome console)

## [1.0.0] - 2015-01-01

### Added

- create, edit, delete, sort, name and enable/disable your scripts
- syntax highlighter and autosave
- scripts are stored locally and persist throughout sessions
- run a specific script or all that are marked as active
- change scope to run scripts on the current or on all open tabs
- scripts are injected into the pages after document.ready
- includes jQuery
- added global function openTab(url) to open a new tab within your script (avoid recursion)
- added global XhrMonitor object for working with ajax pages

[#15]: https://github.com/jaakkytt/InjectCode/issues/15
[#12]: https://github.com/jaakkytt/InjectCode/issues/12
[#11]: https://github.com/jaakkytt/InjectCode/issues/11
[#10]: https://github.com/jaakkytt/InjectCode/issues/10
[#9]: https://github.com/jaakkytt/InjectCode/issues/9
[#8]: https://github.com/jaakkytt/InjectCode/issues/8
[#6]: https://github.com/jaakkytt/InjectCode/issues/6
[#4]: https://github.com/jaakkytt/InjectCode/issues/4
[2.1.1]: https://github.com/jaakkytt/InjectCode/tree/v2.1.1
[2.1.0]: https://github.com/jaakkytt/InjectCode/tree/v2.1.0
[2.0.0]: https://github.com/jaakkytt/InjectCode/tree/v2.0.0
[1.1.0]: https://github.com/jaakkytt/InjectCode/tree/v1.1.0
[1.0.0]: https://github.com/jaakkytt/InjectCode/tree/v1.0.0
