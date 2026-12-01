# Personal Expense Tracker

## Overview

A lightweight, fully client-side web application for tracking personal income and expenses. Record transactions in the browser, review financial balances, search and filter transaction history, and persist data between sessions using LocalStorage.

## Features

- Responsive dashboard with available balance, total income and total expenses
- Create, edit and delete transactions with HTML and JavaScript validation
- Categories: Food, Travel, Education, Shopping, Bills, Salary, Allowance and Other
- Search by description, filter by type and sort by date or amount
- Bootstrap transaction history table with an empty state
- Load sample transactions from a local JSON file when the transaction list is empty
- Export all transactions as a downloadable JSON file
- Browser LocalStorage persistence with malformed-data protection
- Integer-based monetary calculations in paise to avoid floating-point rounding issues
- Automated unit tests for core transaction logic

## Technology Stack

- HTML5
- CSS3
- Bootstrap 5
- Vanilla JavaScript (ES modules)
- Browser LocalStorage
- Fetch API
- Vite
- Node.js and npm

## Project Structure

```text
Personal-Expense-Tracker/
├── public/
│   └── data/
│       └── sample-transactions.json
├── src/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── main.js
│       ├── transactions.js
│       ├── storage.js
│       ├── ui.js
│       ├── api.js
│       └── utils.js
├── scripts/
│   └── run-vite.mjs
├── tests/
│   └── transactions.test.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── .editorconfig
└── README.md
```

## Prerequisites

- Node.js compatible with the project's Vite version
- npm
- A modern web browser

## Installation

```bash
git clone https://github.com/sharanv0108/Personal-Expense-Tracker.git
cd Personal-Expense-Tracker
npm ci
```

## Running the Application

```bash
npm run dev
```

Open the URL displayed in the terminal, typically:

http://127.0.0.1:5173/

## Production Build

```bash
npm run build
```

Production assets are generated in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

## Testing

```bash
npm test
```

The project uses Node.js's built-in test runner and assertion library without requiring an additional testing framework.

All 13 automated tests passed during the final project verification.

## Verification Status

| Area | Status |
|---|---|
| Core transaction CRUD logic | Verified through automated tests |
| Financial calculations | Verified through automated tests |
| Searching, filtering and sorting | Verified through automated tests |
| Production frontend bundle | Build successful |
| Local development server | Verified |
| Sample JSON loading | Verified |
| Browser persistence and UI interactions | Implemented; not exhaustively tested manually |

## Application Architecture

| Module | Responsibility |
|---|---|
| `main.js` | Application state, event listeners and module coordination |
| `transactions.js` | Transaction CRUD, financial calculations, searching, filtering and sorting |
| `storage.js` | LocalStorage persistence, JSON serialization and validation |
| `ui.js` | DOM rendering, summary cards, transaction history, forms and notifications |
| `api.js` | Asynchronous sample transaction loading using the Fetch API |
| `utils.js` | Validation, money conversion, formatting, identifiers and shared utilities |

## Data Storage

Transactions are stored in browser LocalStorage under the key `personal-expense-tracker:transactions` as a JSON array.

Each transaction contains the following fields:

- `id`
- `description`
- `amountPaise`
- `type`
- `category`
- `date`

Monetary values are stored as integer paise and converted into rupees for display.

## Limitations

- Fully client-side application without a backend API or server-side database.
- Transactions are stored locally within the current browser and website origin.
- No user authentication or multi-device synchronization.
- Browser storage capacity is limited.
- Clearing website data removes saved transactions.
- Sample transactions are fictional demonstration data.
- Automated tests cover core transaction logic rather than exhaustive browser interaction testing.
