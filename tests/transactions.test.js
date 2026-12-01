/**
 * Transaction logic tests — run with: npm test
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    addTransaction,
    calculateBalance,
    calculateTotalExpenses,
    calculateTotalIncome,
    createTransaction,
    deleteTransaction,
    filterTransactions,
    findTransactionById,
    searchTransactions,
    sortTransactions,
    updateTransaction,
} from '../src/js/transactions.js';
import { rupeesToPaise } from '../src/js/utils.js';

// Fixed IDs keep assertions predictable.
const ID_A = '11111111-1111-1111-1111-111111111111';
const ID_B = '22222222-2222-2222-2222-222222222222';
const ID_C = '33333333-3333-3333-3333-333333333333';

function makeTxn(overrides = {}) {
    const base = {
        description: 'Test item',
        amount: '10.00',
        type: 'expense',
        category: 'Food',
        date: '2026-03-01',
    };

    const { id = ID_A, ...input } = { ...base, ...overrides };
    return createTransaction(input, id);
}

describe('transaction CRUD', () => {
    it('adds a transaction to an empty collection', () => {
        const txn = makeTxn({ id: ID_A, description: 'Lunch', amount: '120.00' });
        const list = addTransaction([], txn);

        assert.equal(list.length, 1);
        assert.equal(list[0].id, ID_A);
        assert.equal(list[0].amountPaise, 12000);
        assert.equal(list[0].description, 'Lunch');
    });

    it('updates a transaction by id', () => {
        const original = makeTxn({ id: ID_A, description: 'Bus', amount: '45.00', type: 'expense' });
        const list = [original];

        const updated = updateTransaction(list, ID_A, {
            description: 'Metro ticket',
            amount: '50.00',
            type: 'expense',
            category: 'Travel',
            date: '2026-03-02',
        });

        assert.equal(updated.length, 1);
        assert.equal(updated[0].description, 'Metro ticket');
        assert.equal(updated[0].amountPaise, 5000);
        assert.equal(updated[0].category, 'Travel');
        // Keep the original list unchanged.
        assert.equal(list[0].description, 'Bus');
    });

    it('deletes a transaction by id', () => {
        const a = makeTxn({ id: ID_A, description: 'A' });
        const b = makeTxn({ id: ID_B, description: 'B', amount: '20.00' });
        const remaining = deleteTransaction([a, b], ID_A);

        assert.equal(remaining.length, 1);
        assert.equal(remaining[0].id, ID_B);
    });

    it('finds a transaction by id', () => {
        const a = makeTxn({ id: ID_A, description: 'Allowance', type: 'income', category: 'Allowance', amount: '1000' });
        const b = makeTxn({ id: ID_B, description: 'Book', category: 'Education', amount: '499' });
        const found = findTransactionById([a, b], ID_B);

        assert.ok(found);
        assert.equal(found.description, 'Book');
        assert.equal(findTransactionById([a, b], 'missing'), undefined);
    });
});

describe('totals and balance', () => {
    it('calculates total income', () => {
        const list = [
            makeTxn({ id: ID_A, type: 'income', category: 'Salary', amount: '1000.00' }),
            makeTxn({ id: ID_B, type: 'expense', category: 'Food', amount: '100.00' }),
            makeTxn({ id: ID_C, type: 'income', category: 'Allowance', amount: '500.50' }),
        ];

        assert.equal(calculateTotalIncome(list), 150050);
    });

    it('calculates total expenses', () => {
        const list = [
            makeTxn({ id: ID_A, type: 'income', category: 'Salary', amount: '1000.00' }),
            makeTxn({ id: ID_B, type: 'expense', category: 'Food', amount: '100.00' }),
            makeTxn({ id: ID_C, type: 'expense', category: 'Travel', amount: '45.25' }),
        ];

        assert.equal(calculateTotalExpenses(list), 14525);
    });

    it('calculates available balance', () => {
        const list = [
            makeTxn({ id: ID_A, type: 'income', category: 'Salary', amount: '2000.00' }),
            makeTxn({ id: ID_B, type: 'expense', category: 'Bills', amount: '500.00' }),
            makeTxn({ id: ID_C, type: 'expense', category: 'Food', amount: '250.00' }),
        ];

        assert.equal(calculateBalance(list), 125000);
    });

    it('handles an empty transaction collection', () => {
        assert.deepEqual(addTransaction([], makeTxn()).length, 1);
        assert.equal(calculateTotalIncome([]), 0);
        assert.equal(calculateTotalExpenses([]), 0);
        assert.equal(calculateBalance([]), 0);
        assert.deepEqual(searchTransactions([], 'x'), []);
        assert.deepEqual(filterTransactions([], 'income'), []);
        assert.deepEqual(sortTransactions([], 'newest'), []);
    });
});

describe('search, filter, and sort', () => {
    const list = [
        makeTxn({
            id: ID_A,
            description: 'College lunch',
            type: 'expense',
            category: 'Food',
            amount: '120.00',
            date: '2026-03-10',
        }),
        makeTxn({
            id: ID_B,
            description: 'Monthly allowance',
            type: 'income',
            category: 'Allowance',
            amount: '5000.00',
            date: '2026-03-01',
        }),
        makeTxn({
            id: ID_C,
            description: 'Bus ticket',
            type: 'expense',
            category: 'Travel',
            amount: '40.00',
            date: '2026-03-05',
        }),
    ];

    it('searches records by description', () => {
        const results = searchTransactions(list, 'lunch');
        assert.equal(results.length, 1);
        assert.equal(results[0].id, ID_A);
    });

    it('filters records by type', () => {
        const incomeOnly = filterTransactions(list, 'income');
        assert.equal(incomeOnly.length, 1);
        assert.equal(incomeOnly[0].id, ID_B);

        const expenses = filterTransactions(list, 'expense');
        assert.equal(expenses.length, 2);
    });

    it('sorts without mutating the original array', () => {
        const originalOrder = list.map((txn) => txn.id);
        const newest = sortTransactions(list, 'newest');
        const highest = sortTransactions(list, 'highest');

        assert.deepEqual(newest.map((txn) => txn.id), [ID_A, ID_C, ID_B]);
        assert.deepEqual(highest.map((txn) => txn.id), [ID_B, ID_A, ID_C]);
        assert.deepEqual(list.map((txn) => txn.id), originalOrder);
    });
});

describe('monetary validation', () => {
    it('rejects invalid monetary amounts', () => {
        assert.throws(() => rupeesToPaise(''), /required/i);
        assert.throws(() => rupeesToPaise('0'), /greater than zero/i);
        assert.throws(() => rupeesToPaise('-5'), /positive number|2 decimal/i);
        assert.throws(() => rupeesToPaise('10.123'), /2 decimal/i);
        assert.throws(() => rupeesToPaise('abc'), /positive number|2 decimal/i);
        assert.throws(() => createTransaction({
            description: 'Bad',
            amount: '0',
            type: 'expense',
            category: 'Food',
            date: '2026-03-01',
        }), /greater than zero/i);
    });

    it('converts valid rupees to paise', () => {
        assert.equal(rupeesToPaise('12.50'), 1250);
        assert.equal(rupeesToPaise(100), 10000);
    });
});
