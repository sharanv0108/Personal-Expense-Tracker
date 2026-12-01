/**
 * DOM rendering for summaries, the transaction table, forms and alerts.
 * Uses textContent/createElement so user input is never injected as HTML.
 */

import {
    calculateBalance,
    calculateTotalExpenses,
    calculateTotalIncome,
} from './transactions.js';
import { createNotificationTimer, formatCurrency, formatDate, getTodayIsoDate } from './utils.js';

const scheduleNotification = createNotificationTimer();

/** @param {object[]} transactions Full list — not the filtered view. */
export function renderSummary(transactions) {
    const balanceEl = document.getElementById('summary-balance');
    const incomeEl = document.getElementById('summary-income');
    const expenseEl = document.getElementById('summary-expense');

    if (!balanceEl || !incomeEl || !expenseEl) {
        return;
    }

    balanceEl.textContent = formatCurrency(calculateBalance(transactions));
    incomeEl.textContent = formatCurrency(calculateTotalIncome(transactions));
    expenseEl.textContent = formatCurrency(calculateTotalExpenses(transactions));
}

/** @param {object} transaction @returns {HTMLTableRowElement} */
function createTransactionRow(transaction) {
    const tr = document.createElement('tr');
    tr.dataset.id = transaction.id;

    const descriptionTd = document.createElement('td');
    descriptionTd.textContent = transaction.description;

    const categoryTd = document.createElement('td');
    categoryTd.textContent = transaction.category;

    const typeTd = document.createElement('td');
    const typeBadge = document.createElement('span');
    typeBadge.className = `type-badge type-badge--${transaction.type}`;
    typeBadge.textContent = transaction.type === 'income' ? 'Income' : 'Expense';
    typeTd.append(typeBadge);

    const dateTd = document.createElement('td');
    dateTd.textContent = formatDate(transaction.date);

    const amountTd = document.createElement('td');
    amountTd.className = `text-end ${transaction.type === 'income' ? 'amount-income' : 'amount-expense'}`;
    const prefix = transaction.type === 'expense' ? '−' : '';
    amountTd.textContent = `${prefix}${formatCurrency(transaction.amountPaise)}`;

    const actionsTd = document.createElement('td');
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'action-buttons';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-sm btn-outline-primary btn-edit';
    editBtn.dataset.action = 'edit';
    editBtn.dataset.id = transaction.id;
    editBtn.setAttribute('aria-label', `Edit ${transaction.description}`);
    editBtn.textContent = 'Edit';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-sm btn-outline-danger btn-delete';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.dataset.id = transaction.id;
    deleteBtn.setAttribute('aria-label', `Delete ${transaction.description}`);
    deleteBtn.textContent = 'Delete';

    actionsWrap.append(editBtn, deleteBtn);
    actionsTd.append(actionsWrap);

    tr.append(descriptionTd, categoryTd, typeTd, dateTd, amountTd, actionsTd);
    return tr;
}

/** @param {object[]} visibleTransactions */
export function renderTransactions(visibleTransactions) {
    const tbody = document.getElementById('transactions-tbody');
    const emptyState = document.getElementById('empty-state');
    const tableWrapper = document.getElementById('table-wrapper');

    if (!tbody || !emptyState || !tableWrapper) {
        return;
    }

    tbody.replaceChildren();

    if (!visibleTransactions || visibleTransactions.length === 0) {
        emptyState.classList.remove('d-none');
        tableWrapper.classList.add('d-none');
        return;
    }

    emptyState.classList.add('d-none');
    tableWrapper.classList.remove('d-none');

    const fragment = document.createDocumentFragment();
    visibleTransactions.forEach((txn) => {
        fragment.append(createTransactionRow(txn));
    });
    tbody.append(fragment);
}

/**
 * @param {string} message
 * @param {'success'|'danger'|'warning'|'info'} [variant='info']
 * @param {number} [delayMs=4000]
 */
export function showNotification(message, variant = 'info', delayMs = 4000) {
    const region = document.getElementById('status-message');
    if (!region) {
        return;
    }

    scheduleNotification(
        () => {
            region.replaceChildren();

            const alert = document.createElement('div');
            alert.className = `alert alert-${variant} mb-0`;
            alert.setAttribute('role', 'alert');
            alert.textContent = message;
            region.append(alert);
        },
        () => {
            region.replaceChildren();
        },
        delayMs,
    );
}

/** @param {object} transaction */
export function populateForm(transaction) {
    const description = document.getElementById('description');
    const amount = document.getElementById('amount');
    const type = document.getElementById('type');
    const category = document.getElementById('category');
    const date = document.getElementById('date');
    const editId = document.getElementById('edit-id');

    if (!description || !amount || !type || !category || !date || !editId) {
        return;
    }

    description.value = transaction.description;
    amount.value = (transaction.amountPaise / 100).toFixed(2);
    type.value = transaction.type;
    category.value = transaction.category;
    date.value = transaction.date;
    editId.value = transaction.id;

    setEditMode(true);
    description.focus();
}

export function resetForm() {
    const form = document.getElementById('transaction-form');
    const date = document.getElementById('date');
    const editId = document.getElementById('edit-id');

    if (form) {
        form.reset();
    }

    if (editId) {
        editId.value = '';
    }

    if (date) {
        date.value = getTodayIsoDate();
    }

    setEditMode(false);
}

/** @param {boolean} isEditing */
export function setEditMode(isEditing) {
    const submitBtn = document.getElementById('btn-submit');
    const cancelBtn = document.getElementById('btn-cancel-edit');
    const heading = document.getElementById('form-heading');

    if (submitBtn) {
        submitBtn.textContent = isEditing ? 'Update Transaction' : 'Add Transaction';
        submitBtn.classList.toggle('btn-add', !isEditing);
        submitBtn.classList.toggle('btn-update', isEditing);
        submitBtn.classList.toggle('btn-primary', !isEditing);
        submitBtn.classList.toggle('btn-warning', isEditing);
    }

    if (cancelBtn) {
        cancelBtn.classList.toggle('d-none', !isEditing);
    }

    if (heading) {
        heading.textContent = isEditing ? 'Edit Transaction' : 'Add Transaction';
    }
}

/** @param {boolean} isLoading */
export function setLoading(isLoading) {
    const indicator = document.getElementById('loading-indicator');
    const sampleBtn = document.getElementById('btn-load-sample');

    if (indicator) {
        indicator.classList.toggle('is-visible', isLoading);
        indicator.setAttribute('aria-hidden', isLoading ? 'false' : 'true');
    }

    if (sampleBtn) {
        sampleBtn.disabled = isLoading;
    }
}

/** @returns {{ query: string, typeFilter: string, sortBy: string }} */
export function readViewControls() {
    const search = document.getElementById('search');
    const filterType = document.getElementById('filter-type');
    const sortBy = document.getElementById('sort-by');

    return {
        query: search ? search.value : '',
        typeFilter: filterType ? filterType.value : 'all',
        sortBy: sortBy ? sortBy.value : 'newest',
    };
}
