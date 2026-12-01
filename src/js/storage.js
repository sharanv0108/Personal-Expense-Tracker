/**
 * LocalStorage persistence for transactions.
 */

import { CATEGORIES, TRANSACTION_TYPES, isValidIsoDate } from './utils.js';

export const STORAGE_KEY = 'personal-expense-tracker:transactions';

/** @param {unknown} value @returns {boolean} */
export function isValidTransactionRecord(value) {
    if (value === null || typeof value !== 'object') {
        return false;
    }

    const record = /** @type {Record<string, unknown>} */ (value);

    return (
        typeof record.id === 'string'
        && record.id.length > 0
        && typeof record.description === 'string'
        && record.description.trim().length > 0
        && typeof record.amountPaise === 'number'
        && Number.isSafeInteger(record.amountPaise)
        && record.amountPaise > 0
        && TRANSACTION_TYPES.includes(/** @type {string} */ (record.type))
        && CATEGORIES.includes(/** @type {string} */ (record.category))
        && isValidIsoDate(/** @type {string} */ (record.date))
    );
}

/**
 * @param {unknown} data
 * @returns {{ ok: true, transactions: object[] } | { ok: false, reason: string }}
 */
export function validateStoredTransactions(data) {
    if (!Array.isArray(data)) {
        return { ok: false, reason: 'Stored data is not a list of transactions.' };
    }

    for (let index = 0; index < data.length; index += 1) {
        if (!isValidTransactionRecord(data[index])) {
            return {
                ok: false,
                reason: `Stored transaction at index ${index} has an invalid structure.`,
            };
        }
    }

    return { ok: true, transactions: data };
}

/**
 * @param {object[]} transactions
 * @returns {{ ok: true } | { ok: false, message: string }}
 */
export function saveTransactions(transactions) {
    try {
        if (typeof localStorage === 'undefined') {
            return {
                ok: false,
                message: 'LocalStorage is not available in this browser. Your changes were not saved.',
            };
        }

        const payload = JSON.stringify(transactions);
        localStorage.setItem(STORAGE_KEY, payload);
        return { ok: true };
    } catch (error) {
        // Quota limits or private browsing can make setItem throw.
        const detail = error instanceof Error ? error.message : 'Unknown storage error';
        return {
            ok: false,
            message: `Could not save transactions to LocalStorage. ${detail}`,
        };
    }
}

/**
 * Load saved transactions. Keep existing data if parsing fails —
 * return an error instead of overwriting LocalStorage.
 *
 * @returns {{
 *   ok: true,
 *   transactions: object[],
 *   empty: boolean
 * } | {
 *   ok: false,
 *   transactions: object[],
 *   message: string,
 *   recoveryHint: string
 * }}
 */
export function loadTransactions() {
    try {
        if (typeof localStorage === 'undefined') {
            return {
                ok: false,
                transactions: [],
                message: 'LocalStorage is not available in this browser.',
                recoveryHint: 'Try a modern browser with storage enabled, or use the app without persistence.',
            };
        }

        const raw = localStorage.getItem(STORAGE_KEY);

        if (raw === null || raw === '') {
            return { ok: true, transactions: [], empty: true };
        }

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch {
            return {
                ok: false,
                transactions: [],
                message: 'Saved transactions could not be read because the stored JSON is malformed.',
                recoveryHint:
                    `Open DevTools → Application → Local Storage, remove the key "${STORAGE_KEY}", then refresh the page.`,
            };
        }

        const validation = validateStoredTransactions(parsed);

        if (!validation.ok) {
            return {
                ok: false,
                transactions: [],
                message: `Saved transactions failed validation. ${validation.reason}`,
                recoveryHint:
                    `Do not continue saving until you clear the bad data. Remove LocalStorage key "${STORAGE_KEY}" and refresh.`,
            };
        }

        return {
            ok: true,
            transactions: validation.transactions,
            empty: validation.transactions.length === 0,
        };
    } catch (error) {
        const detail = error instanceof Error ? error.message : 'Unknown error';
        return {
            ok: false,
            transactions: [],
            message: `Unexpected error while loading transactions: ${detail}`,
            recoveryHint: `Clear LocalStorage key "${STORAGE_KEY}" and reload the page.`,
        };
    }
}

/** @returns {{ ok: true } | { ok: false, message: string }} */
export function clearTransactionsStorage() {
    try {
        if (typeof localStorage === 'undefined') {
            return { ok: false, message: 'LocalStorage is not available.' };
        }
        localStorage.removeItem(STORAGE_KEY);
        return { ok: true };
    } catch (error) {
        const detail = error instanceof Error ? error.message : 'Unknown error';
        return { ok: false, message: `Could not clear LocalStorage: ${detail}` };
    }
}
