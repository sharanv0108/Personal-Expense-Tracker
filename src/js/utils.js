/**
 * Shared helpers: money, dates, validation and small UI utilities.
 */

export const TRANSACTION_TYPES = Object.freeze(['income', 'expense']);

export const CATEGORIES = Object.freeze([
    'Food',
    'Travel',
    'Education',
    'Shopping',
    'Bills',
    'Salary',
    'Allowance',
    'Other',
]);

/**
 * Convert rupees to integer paise.
 * Store amounts in paise to avoid rounding errors.
 *
 * @param {string|number} rupees
 * @returns {number}
 * @throws {Error} When the amount is missing, invalid, <= 0 or has >2 decimals.
 */
export function rupeesToPaise(rupees) {
    if (rupees === null || rupees === undefined || rupees === '') {
        throw new Error('Amount is required.');
    }

    const asString = String(rupees).trim();

    if (!/^\d+(\.\d{1,2})?$/.test(asString)) {
        throw new Error('Amount must be a positive number with up to 2 decimal places.');
    }

    const value = Number(asString);

    if (!Number.isFinite(value)) {
        throw new Error('Amount must be a valid finite number.');
    }

    if (value <= 0) {
        throw new Error('Amount must be greater than zero.');
    }

    const paise = Math.round(value * 100);

    if (!Number.isSafeInteger(paise)) {
        throw new Error('Amount is too large to store safely.');
    }

    return paise;
}

/** @param {number} amountPaise @returns {string} */
export function formatCurrency(amountPaise) {
    const rupees = Number(amountPaise) / 100;
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(rupees);
}

/** @param {string} isoDate @returns {string} */
export function formatDate(isoDate) {
    if (!isValidIsoDate(isoDate)) {
        return String(isoDate ?? '');
    }

    // Noon offset avoids timezone day-shift for YYYY-MM-DD strings.
    const date = new Date(`${isoDate}T12:00:00`);
    return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

/** @returns {string} Local date as YYYY-MM-DD. */
export function getTodayIsoDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/** @param {string} value @returns {boolean} */
export function isValidIsoDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year
        && date.getMonth() === month - 1
        && date.getDate() === day
    );
}

/** @returns {string} */
export function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    return `txn-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/** @param {...number} values @returns {number} */
export function sumPaise(...values) {
    return values.reduce((total, current) => {
        const n = Number(current);
        if (!Number.isFinite(n)) {
            return total;
        }
        return total + n;
    }, 0);
}

/**
 * Validate and normalise form values before create/update.
 *
 * @param {object} input
 * @returns {{ description: string, amountPaise: number, type: string, category: string, date: string }}
 * @throws {Error}
 */
export function validateTransactionInput(input) {
    const description = String(input?.description ?? '').trim();
    const type = String(input?.type ?? '').trim().toLowerCase();
    const category = String(input?.category ?? '').trim();
    const date = String(input?.date ?? '').trim();

    if (!description) {
        throw new Error('Description cannot be empty.');
    }

    if (description.length > 100) {
        throw new Error('Description must be 100 characters or fewer.');
    }

    if (!TRANSACTION_TYPES.includes(type)) {
        throw new Error('Transaction type must be Income or Expense.');
    }

    if (!CATEGORIES.includes(category)) {
        throw new Error('Please choose a supported category.');
    }

    if (!isValidIsoDate(date)) {
        throw new Error('Please enter a valid transaction date.');
    }

    const amountPaise = rupeesToPaise(input?.amount);

    return {
        description,
        amountPaise,
        type,
        category,
        date,
    };
}

/**
 * @param {string} message
 * @param {Function} [onConfirm]
 * @param {Function} [onCancel]
 * @returns {boolean}
 */
export function confirmAction(message, onConfirm, onCancel) {
    const accepted = window.confirm(message);

    if (accepted && typeof onConfirm === 'function') {
        onConfirm();
    } else if (!accepted && typeof onCancel === 'function') {
        onCancel();
    }

    return accepted;
}

/**
 * Auto-hide helper that keeps timeout state private.
 * A generation counter stops an older timer from clearing a newer message.
 *
 * @returns {(show: Function, hide: Function, delayMs?: number) => void}
 */
export function createNotificationTimer() {
    let timeoutId = null;
    let generation = 0;

    return function scheduleNotification(show, hide, delayMs = 4000) {
        generation += 1;
        const currentGeneration = generation;

        // Clear the previous timer before showing another message.
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }

        if (typeof show === 'function') {
            show();
        }

        timeoutId = setTimeout(() => {
            if (currentGeneration === generation && typeof hide === 'function') {
                hide();
            }
            timeoutId = null;
        }, delayMs);
    };
}
