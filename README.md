# Stockroom

A responsive inventory and billing dashboard built with React, Vite, and React Router.

## Run locally

```sh
npm install
npm run dev
```

Use the sidebar to manage products, customers, stock adjustments, invoices, sales reports, and business settings. Product, customer, invoice, and settings changes are persisted in the current browser using `localStorage`.

## Project structure

- `src/App.jsx` — application shell, navigation, and shared state
- `src/components/Ui.jsx` — reusable icons, modal, avatar, and display components
- `src/components/Forms.jsx` — product, customer, and stock adjustment forms
- `src/components/Pages.jsx` — dashboard and business module pages
- `src/data/initialData.js` — sample catalog, customers, and invoices

## Validation

```sh
npm run lint
npm run build
```

This starter currently uses browser storage and sample data; it does not include an Express API or MongoDB persistence.
