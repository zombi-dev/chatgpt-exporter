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

describe('additional locales', () => {
    const cases = [
        ['cs', 'cs-CZ', 'Čeština', 'Exportovat'],
        ['de', 'de-AT', 'Deutsch', 'Exportieren'],
        ['it', 'it-IT', 'Italiano', 'Esporta'],
        ['ko', 'ko-KR', '한국어', '내보내기'],
        ['nl', 'nl-BE', 'Nederlands', 'Exporteren'],
        ['pl', 'pl-PL', 'Polski', 'Eksportuj'],
        ['pt-BR', 'pt-BR', 'Português (Brasil)', 'Exportar'],
        ['pt-PT', 'pt-PT', 'Português (Portugal)', 'Exportar'],
        ['uk', 'uk-UA', 'Українська', 'Експортувати'],
    ]

    it.each(cases)('registers and detects %s with the expected translation', async (code, alias, name, translation) => {
        localStorage.setItem(KEY_OAI_LOCALE, JSON.stringify(alias))
        const { default: i18n, LOCALES } = await import('../src/i18n')
        expect(i18n.language).toBe(code)
        expect(i18n.t('Export')).toBe(translation)
        expect(i18n.dir).toBe('ltr')
        const locale = LOCALES.find(locale => locale.code === code)!
        expect(locale.name).toBe(name)
        expect(Object.keys(locale.resource)).toEqual(Object.keys(en))
        for (const [key, value] of Object.entries(en)) {
            const translated = locale.resource[key]
            expect(translated.trim()).not.toBe('')
            expect(translated.match(/\{\{\w+\}\}/g)?.sort() ?? []).toEqual(value.match(/\{\{\w+\}\}/g)?.sort() ?? [])
        }
        i18n.changeLanguage('en-US')
        i18n.changeLanguage(code)
        expect(JSON.parse(localStorage.getItem(KEY_LANGUAGE)!)).toBe(code)
        expect(i18n.t('Export')).toBe(translation)
    })
})
