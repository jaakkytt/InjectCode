import {
    createSerializedPersistentScriptsSync,
    onPersistentScriptsStateChange,
} from '../shared/service/persistentScripts'

const resyncPersistentScripts = createSerializedPersistentScriptsSync()

chrome.runtime.onInstalled.addListener(({ reason, previousVersion }) => {
    const isFromV1 = reason == chrome.runtime.OnInstalledReason.UPDATE && previousVersion?.startsWith('1.')

    if (reason == chrome.runtime.OnInstalledReason.INSTALL || isFromV1) {
        chrome.runtime.openOptionsPage()
    }

    resyncPersistentScripts()
})

chrome.runtime.onStartup.addListener(() => {
    resyncPersistentScripts()
})

onPersistentScriptsStateChange(resyncPersistentScripts)

resyncPersistentScripts()
