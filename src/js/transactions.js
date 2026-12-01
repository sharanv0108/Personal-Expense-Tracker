/**
 * Transaction business logic (no DOM).
 */

import { generateId, sumPaise, validateTransactionInput } from './utils.js';

/**
 * @param {object} input
 * @param {string} [id]
 * @returns {object}
 */
export function createTransaction(input, id = generateId()) {
    const validated = validateTransactionInput(input);

    return {
        id,
        description: validated.description,
        amountPaise: validated.amountPaise,
        type: validated.type,
        category: validated.category,
        date: validated.date,
    };
}

/** @param {object[]} transactions @param {object} transaction @returns {object[]} */
export function addTransaction(transactions, transaction) {
    const list = Array.isArray(transactions) ? transactions : [];
    // Keep the original transaction list unchanged.
    return [...list, transaction];
}

/**
 * @param {object[]} transactions
 * @param {string} id
 * @param {object} updates
 * @returns {object[]}
 * @throws {Error} When the id is missing.
 */
export function updateTransaction(transactions, id, updates) {
    const list = Array.isArray(transactions) ? transactions : [];
    const index = list.findIndex((txn) => txn.id === id);

    if (index === -1) {
        throw new Error('Transaction not found.');
    }

    const validated = validateTransactionInput(updates);
    const updated = {
        id,
        description: validated.description,
        amountPaise: validated.amountPaise,
        type: validated.type,
        category: validated.category,
        date: validated.date,
    };

    return list.map((txn) => (txn.id === id ? updated : txn));
}

/** @param {object[]} transactions @param {string} id @returns {object[]} */
export function deleteTransaction(transactions, id) {
    const list = Array.isArray(transactions) ? transactions : [];
    return list.filter((txn) => txn.id !== id);
}

/** @param {object[]} transactions @param {string} id @returns {object|undefined} */
export function findTransactionById(transactions, id) {
    const list = Array.isArray(transactions) ? transactions : [];
    return list.find((txn) => txn.id === id);
}

/** @param {object[]} transactions @returns {number} Total income in paise. */
export function calculateTotalIncome(transactions) {
    const list = Array.isArray(transactions) ? transactions : [];
    const incomeAmounts = list
        .filter((txn) => txn.type === 'income')
        .map((txn) => txn.amountPaise);

    return sumPaise(...incomeAmounts);
}

/** @param {object[]} transactions @returns {number} Total expenses in paise. */
export function calculateTotalExpenses(transactions) {
    const list = Array.isArray(transactions) ? transactions : [];
    const expenseAmounts = list
        .filter((txn) => txn.type === 'expense')
        .map((txn) => txn.amountPaise);

    return sumPaise(...expenseAmounts);
}

/** @param {object[]} transactions @returns {number} Income minus expenses in paise. */
export function calculateBalance(transactions) {
    return calculateTotalIncome(transactions) - calculateTotalExpenses(transactions);
}

/** @param {object[]} transactions @param {string} query @returns {object[]} */
export function searchTransactions(transactions, query) {
    const list = Array.isArray(transactions) ? transactions : [];
    const needle = String(query ?? '').trim().toLowerCase();

    if (!needle) {
        return [...list];
    }

    return list.filter((txn) => String(txn.description).toLowerCase().includes(needle));
}

/** @param {object[]} transactions @param {string} typeFilter @returns {object[]} */
export function filterTransactions(transactions, typeFilter) {
    const list = Array.isArray(transactions) ? transactions : [];
    const filter = String(typeFilter ?? 'all').toLowerCase();

    if (filter === 'all') {
        return [...list];
    }

    return list.filter((txn) => txn.type === filter);
}

/**
 * @param {object[]} transactions
 * @param {string} sortBy newest | oldest | highest | lowest
 * @returns {object[]}
 */
export function sortTransactions(transactions, sortBy) {
    // Copy first so Array.sort does not mutate the caller's list.
    const list = Array.isArray(transactions) ? [...transactions] : [];
    const mode = String(sortBy ?? 'newest').toLowerCase();

    const compare = {
        newest: (a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)),
        oldest: (a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)),
        highest: (a, b) => b.amountPaise - a.amountPaise,
        lowest: (a, b) => a.amountPaise - b.amountPaise,
    };

    const sorter = compare[mode] ?? compare.newest;
    return list.sort(sorter);
}

/**
 * Search, then filter, then sort for the history table.
 *
 * @param {object[]} transactions
 * @param {{ query?: string, typeFilter?: string, sortBy?: string }} [options]
 * @returns {object[]}
 */
export function getVisibleTransactions(transactions, options = {}) {
    const { query = '', typeFilter = 'all', sortBy = 'newest' } = options;

    const searched = searchTransactions(transactions, query);
    const filtered = filterTransactions(searched, typeFilter);
    return sortTransactions(filtered, sortBy);
}
