/**
 * Loads sample transactions from the local JSON file.
 */

import { isValidTransactionRecord } from './storage.js';

// Prevent overlapping sample-data requests.
let sampleRequestInFlight = false;

/** @returns {string} */
export function getSampleDataUrl() {
    const base = import.meta.env.BASE_URL || '/';
    return `${base}data/sample-transactions.json`;
}

/**
 * @param {unknown} data
 * @returns {object[]}
 * @throws {Error}
 */
export function transformSampleData(data) {
    if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Sample data must be a non-empty JSON array.');
    }

    return data.map((item, index) => {
        if (!isValidTransactionRecord(item)) {
            throw new Error(`Sample record at index ${index} is invalid.`);
        }

        return {
            id: item.id,
            description: item.description,
            amountPaise: item.amountPaise,
            type: item.type,
            category: item.category,
            date: item.date,
        };
    });
}

/**
 * @returns {Promise<object[]>}
 * @throws {Error}
 */
export async function fetchSampleTransactions() {
    if (sampleRequestInFlight) {
        throw new Error('Sample data is already loading. Please wait.');
    }

    sampleRequestInFlight = true;
    const url = getSampleDataUrl();

    try {
        const response = await fetch(url);

        // Fetch does not reject automatically on HTTP errors.
        if (!response.ok) {
            throw new Error(
                `Could not load sample data (HTTP ${response.status} ${response.statusText}).`,
            );
        }

        const data = await response.json();
        return transformSampleData(data);
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Sample data failed to load: ${error.message}`);
        }
        throw new Error('Sample data failed to load due to an unknown error.');
    } finally {
        sampleRequestInFlight = false;
    }
}
