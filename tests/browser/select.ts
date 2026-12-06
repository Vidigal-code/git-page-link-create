import type { Locator } from '@playwright/test';

/** Picks an option of the custom select by value through its modal dialog. */
export async function selectOption(combobox: Locator, value: string): Promise<void> {
    await combobox.click();
    await combobox.page().locator('dialog[open]').locator(`button[data-value="${value}"]`).click();
}
