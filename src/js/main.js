/**
 * Application entry point: state, events and module coordination.
 */

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../css/style.css';

import { fetchSampleTransactions } from './api.js';
import { loadTransactions, saveTransactions } from './storage.js';
import {
    addTransaction,
    createTransaction,
    deleteTransaction,
    findTransactionById,
    getVisibleTransactions,
    updateTransaction,
} from './transactions.js';
import {
    populateForm,
    readViewControls,
    renderSummary,
    renderTransactions,
    resetForm,
    setLoading,
    showNotification,
} from './ui.js';
import { confirmAction } from './utils.js';

/** @type {{ transactions: object[], editingId: string|null }} */
const state = {
    transactions: [],
    editingId: null,
};

/** @returns {boolean} */
function persistState() {
    const result = saveTransactions(state.transactions);
    if (!result.ok) {
        showNotification(result.message, 'danger', 8000);
        return false;
    }
    return true;
}

function refreshUI() {
    const controls = readViewControls();
    const visible = getVisibleTransactions(state.transactions, controls);

    // Calculate totals from all transactions, not the filtered list.
    renderSummary(state.transactions);
    renderTransactions(visible);
}

function initializeFromStorage() {
    const result = loadTransactions();

    if (!result.ok) {
        state.transactions = [];
        showNotification(
            `${result.message} ${result.recoveryHint}`,
            'danger',
            12000,
        );
        return;
    }

    state.transactions = result.transactions;

    if (!result.empty) {
        showNotification('Loaded your saved transactions from LocalStorage.', 'success');
    }
}

/** @param {SubmitEvent} event */
function handleFormSubmit(event) {
    event.preventDefault();

    const form = /** @type {HTMLFormElement} */ (event.currentTarget);
    const formData = new FormData(form);

    const payload = {
        description: formData.get('description'),
        amount: formData.get('amount'),
        type: formData.get('type'),
        category: formData.get('category'),
        date: formData.get('date'),
    };

    try {
        if (state.editingId) {
            state.transactions = updateTransaction(
                state.transactions,
                state.editingId,
                payload,
            );
            state.editingId = null;

            if (!persistState()) {
                refreshUI();
                return;
            }

            resetForm();
            refreshUI();
            showNotification('Transaction updated successfully.', 'success');
            return;
        }

        const transaction = createTransaction(payload);
        state.transactions = addTransaction(state.transactions, transaction);

        if (!persistState()) {
            // Undo the in-memory add if LocalStorage rejected the write.
            state.transactions = deleteTransaction(state.transactions, transaction.id);
            refreshUI();
            return;
        }

        resetForm();
        refreshUI();
        showNotification('Transaction added successfully.', 'success');
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not save the transaction.';
        showNotification(message, 'danger');
    }
}

function handleCancelEdit() {
    state.editingId = null;
    resetForm();
    showNotification('Edit cancelled.', 'info');
}

// Handle clicks on dynamically added transaction rows.
/** @param {MouseEvent} event */
function handleTableClick(event) {
    const target = /** @type {HTMLElement} */ (event.target);
    const button = target.closest('button[data-action]');

    if (!button) {
        return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (!action || !id) {
        return;
    }

    if (action === 'edit') {
        const transaction = findTransactionById(state.transactions, id);
        if (!transaction) {
            showNotification('That transaction no longer exists.', 'warning');
            refreshUI();
            return;
        }
        state.editingId = id;
        populateForm(transaction);
        return;
    }

    if (action === 'delete') {
        const transaction = findTransactionById(state.transactions, id);
        const label = transaction ? `"${transaction.description}"` : 'this transaction';

        confirmAction(
            `Delete ${label}? This cannot be undone.`,
            () => {
                state.transactions = deleteTransaction(state.transactions, id);

                // Leave edit mode if the open form belonged to this row.
                if (state.editingId === id) {
                    state.editingId = null;
                    resetForm();
                }

                if (!persistState()) {
                    refreshUI();
                    return;
                }

                refreshUI();
                showNotification('Transaction deleted.', 'success');
            },
        );
    }
}

async function handleLoadSample() {
    // Prevent duplicate sample data imports.
    if (state.transactions.length > 0) {
        showNotification(
            'Your tracker already has transactions. Clear them (or delete each one) before loading sample data to avoid duplicates.',
            'warning',
            7000,
        );
        return;
    }

    setLoading(true);

    try {
        const samples = await fetchSampleTransactions();
        state.transactions = samples;

        if (!persistState()) {
            state.transactions = [];
            refreshUI();
            return;
        }

        refreshUI();
        showNotification(`Loaded ${samples.length} sample transactions.`, 'success');
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not load sample data.';
        showNotification(message, 'danger', 8000);
    } finally {
        setLoading(false);
    }
}

function handleExportJson() {
    try {
        const payload = JSON.stringify(state.transactions, null, 2);
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'expense-transactions.json';
        anchor.click();

        URL.revokeObjectURL(url);
        showNotification('Exported transactions as JSON.', 'success');
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Export failed.';
        showNotification(message, 'danger');
    }
}

function registerEventListeners() {
    const form = document.getElementById('transaction-form');
    const cancelBtn = document.getElementById('btn-cancel-edit');
    const tbody = document.getElementById('transactions-tbody');
    const search = document.getElementById('search');
    const filterType = document.getElementById('filter-type');
    const sortBy = document.getElementById('sort-by');
    const loadSampleBtn = document.getElementById('btn-load-sample');
    const exportBtn = document.getElementById('btn-export-json');

    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', handleCancelEdit);
    }

    if (tbody) {
        tbody.addEventListener('click', handleTableClick);
    }

    if (search) {
        search.addEventListener('input', refreshUI);
    }

    if (filterType) {
        filterType.addEventListener('change', refreshUI);
    }

    if (sortBy) {
        sortBy.addEventListener('change', refreshUI);
    }

    if (loadSampleBtn) {
        loadSampleBtn.addEventListener('click', () => {
            handleLoadSample();
        });
    }

    if (exportBtn) {
        exportBtn.addEventListener('click', handleExportJson);
    }
}

function init() {
    initializeFromStorage();
    resetForm();
    registerEventListeners();
    refreshUI();
}

init();
