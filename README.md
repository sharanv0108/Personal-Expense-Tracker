# Personal Expense Tracker

## Overview

A lightweight, fully client-side web application for tracking personal income and expenses. Record transactions in the browser, review balances at a glance, search and filter history, and keep data between sessions with LocalStorage.

## Features

- Responsive dashboard with available balance, total income and total expenses
- Create, edit and delete transactions with HTML and JavaScript validation
- Categories: Food, Travel, Education, Shopping, Bills, Salary, Allowance and Other
- Search by description, filter by type and sort by date or amount
- Bootstrap table history with an empty state when no records exist
- Load sample data from a local JSON file (only when the list is empty)
- Export all transactions as a downloadable JSON file
- Persist records in browser LocalStorage with malformed-data protection
- Store money as integer paise to avoid floating-point rounding issues
- Automated unit tests for core transaction logic

## Technology Stack

- HTML5
- CSS3
- Bootstrap 5
- Vanilla JavaScript (ES modules)
- Browser LocalStorage
- Vite
- npm

## Project Structure

```text
personal-expense-tracker/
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

- Node.js 18 or later
- npm (included with Node.js)
- A modern desktop browser

## Installation

```bash
git clone <repository-url>
cd personal-expense-tracker
npm install
```

## Running the Application

```bash
npm run dev
```

Open the URL shown in the terminal (typically `http://127.0.0.1:5173/`).

## Production Build

```bash
npm run build
npm run preview
```

The production assets are written to `dist/`. Preview serves that build locally.

## Testing

```bash
npm test
```

Tests use Node’s built-in test runner and assertion library. No extra testing framework is required.

## Application Architecture

| Module | Responsibility |
|--------|----------------|
| `main.js` | Entry point: app state, event listeners and coordination between modules |
| `transactions.js` | Pure business logic for CRUD, totals, search, filter and sort |
| `storage.js` | LocalStorage save/load with JSON serialization and validation |
| `ui.js` | DOM rendering for summary cards, table rows, forms and notifications |
| `api.js` | Asynchronous loading of sample transaction JSON via the Fetch API |
| `utils.js` | Validation, money conversion, formatting, IDs and shared helpers |

## Data Storage

Transactions are stored in LocalStorage under the key `personal-expense-tracker:transactions` as a JSON array. Each record includes `id`, `description`, `amountPaise`, `type`, `category` and `date`.

LocalStorage limitations:

- Data stays in one browser on one device
- Storage size is limited (often around 5 MB)
- Clearing site data removes all saved transactions
- It is not a substitute for a server-side database

## Future Improvements

- Monthly budget limits and spending alerts
- Category breakdown chart
- Import transactions from a JSON file
- Optional cloud sync backend

## License

MIT
