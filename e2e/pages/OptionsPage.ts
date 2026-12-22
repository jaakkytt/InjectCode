import { expect, type Locator, type Page } from '@playwright/test'

export type PinSetting = 'Pin header' | 'Pin footer'

export type KeybindingSetting = 'Toggle comments keybinding' | 'Maximize keybinding'

export class OptionsPage {
    readonly page: Page

    constructor(page: Page) {
        this.page = page
    }

    settingSwitch(title: string): Locator {
        return this.page.getByRole('heading', { name: title, exact: true }).locator('../..').getByRole('switch')
    }

    keybindingField(setting: KeybindingSetting): Locator {
        return this.page.getByRole('heading', { name: setting, exact: true }).locator('../..').getByRole('textbox')
    }

    alwaysOnRestoredNotice(): Locator {
        return this.page.getByRole('alert').filter({ hasText: 'have been registered again' })
    }

    async waitForSettings(): Promise<void> {
        await expect(this.page.getByRole('heading', { name: 'Appearance' })).toBeVisible()
    }

    async turnOn(setting: PinSetting): Promise<void> {
        await this.settingSwitch(setting).check()
        await expect(this.settingSwitch(setting)).toBeChecked()
    }

    async pressInKeybindingField(setting: KeybindingSetting, keys: string): Promise<void> {
        await this.keybindingField(setting).click()
        await expect(this.keybindingField(setting)).toBeFocused()
        await this.page.keyboard.press(keys)
        await expect(this.keybindingField(setting)).not.toBeFocused()
    }

    async close(): Promise<void> {
        await this.page.close()
    }
}
