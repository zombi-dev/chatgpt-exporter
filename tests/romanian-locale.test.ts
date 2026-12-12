// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { KEY_LANGUAGE, KEY_OAI_LOCALE } from '../src/constants'
import en from '../src/locales/en.json'

vi.mock('../src/utils/storage', () => ({
    ScriptStorage: {
        get: (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null'),
        set: (key: string, value: string) => localStorage.setItem(key, JSON.stringify(value)),
    },
}))

beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
})

describe('romanian locale', () => {
    it('detects Romanian from the ChatGPT locale', async () => {
        localStorage.setItem(KEY_OAI_LOCALE, '"ro-RO"')
        const { default: i18n } = await import('../src/i18n')
        expect(i18n.language).toBe('ro')
        expect(i18n.t('Export')).toBe('Exportă')
        expect(i18n.dir).toBe('ltr')
    })

    it('can be selected and persists the language', async () => {
        const { default: i18n, LOCALES } = await import('../src/i18n')
        expect(LOCALES.find(locale => locale.code === 'ro')?.name).toBe('Română')
        i18n.changeLanguage('ro')
        expect(JSON.parse(localStorage.getItem(KEY_LANGUAGE)!)).toBe('ro')
        expect(i18n.t('Export Failed', { error: '429' })).toBe('Exportul a eșuat: 429')
    })

    it('contains every English key and preserves interpolation placeholders', async () => {
        const { default: ro } = await import('../src/locales/ro.json')
        expect(Object.keys(ro)).toEqual(Object.keys(en))
        for (const [key, value] of Object.entries(en)) {
            const translated = ro[key as keyof typeof ro]
            expect(translated.trim()).not.toBe('')
            expect(translated.match(/\{\{\w+\}\}/g)?.sort() ?? []).toEqual(value.match(/\{\{\w+\}\}/g)?.sort() ?? [])
        }
    })
})
