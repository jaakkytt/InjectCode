import { expect, type Locator, type Page } from '@playwright/test'

export type PinSetting = 'Pin header' | 'Pin footer'

export class OptionsPage {
    readonly page: Page

    constructor(page: Page) {
        this.page = page
    }

    settingSwitch(title: string): Locator {
        return this.page.getByRole('heading', { name: title, exact: true }).locator('../..').getByRole('switch')
    }

    async waitForSettings(): Promise<void> {
        await expect(this.page.getByRole('heading', { name: 'Appearance' })).toBeVisible()
    }

    async turnOn(setting: PinSetting): Promise<void> {
        await this.settingSwitch(setting).check()
        await expect(this.settingSwitch(setting)).toBeChecked()
    }

    async close(): Promise<void> {
        await this.page.close()
    }
}
