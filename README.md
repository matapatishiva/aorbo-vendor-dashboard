# AORBO TREKS – Vendor Management Admin Panel

## 1. Project Overview

AORBO TREKS is a responsive Vendor Management Admin Panel developed using React, Vite, JavaScript and Tailwind CSS as part of a Frontend Development Technical Assessment.

The application helps internal staff manage trekking and travel vendors, view vendor profiles, monitor bookings and payouts, and manage vendor status using role-based access.

## 2. Technologies Used

- React 18
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Lucide React
- Vitest
- ESLint
- Git and GitHub
- Vercel

## 3. Implemented Features

### Dashboard

- Vendor summary cards.
- Search vendors.
- Filter vendors by status.
- Sort vendor records.
- Paginated vendor table.
- URL-based search and filter state.
- Test account visibility toggle.
- CSV export.

### Vendor Profile

The vendor profile contains six sections:

1. Overview – vendor activity and summary information.
2. Business – business and KYC information.
3. Treks – trekking information and approval status.
4. Bookings – booking records and filters.
5. Money – earnings and payout information.
6. History – vendor activity and status history.

### Role-Based Access

Three roles are available:

- **Admin:** Access to all profile sections and vendor status actions.
- **Support:** Access to operational vendor information.
- **Finance:** Access to financial information and the Money section.

### Security

- PAN, Aadhaar and bank account masking utilities.
- Role-based access restrictions.
- Safe rendering of vendor information.
- Fictional demonstration data.

### Mock API

- Simulated asynchronous requests.
- Random response delays.
- Simulated request failures.
- Loading and error states.
- Retry functionality.
- Vendor status update simulation.

## 4. Project Structure

```text
src/
├── App.jsx
├── Dashboard.jsx
├── Header.jsx
├── Sidebar.jsx
├── StatCard.jsx
├── VendorTable.jsx
├── VendorProfile.jsx
├── BusinessTab.jsx
├── OverviewTab.jsx
├── TreksTab.jsx
├── BookingsTab.jsx
├── MoneyTab.jsx
├── HistoryTab.jsx
├── RoleContext.jsx
├── RoleContextValue.js
├── useRole.js
├── vendors.js
├── fakeApi.js
├── moneyUtils.js
├── securityUtils.js
├── moneyUtils.test.js
└── securityUtils.test.js
```

## 5. Mock API Design

The application uses a simulated API instead of a real backend.

### Successful response example

```json
{
  "success": true,
  "data": {
    "id": 902,
    "name": "Karnataka Adventure Travels",
    "status": "Active"
  }
}
```

### Failed response example

```json
{
  "success": false,
  "message": "Unable to load vendor information"
}
```

These are illustrative examples of the assessment response format, not responses from a live backend.

The mock API demonstrates asynchronous operations, loading states, error handling and retry behaviour.

No real vendor backend or payment service is connected.

## 6. Money Calculation and Date Handling

The `moneyUtils.js` file provides utility functions for:

- Converting monetary values into paise.
- Formatting amounts in Indian Rupees.
- Calculating the start of a week using the Asia/Kolkata timezone.
- Grouping transactions by Indian week.
- Calculating gross amount, commission, TDS and net payable.

Monetary calculations use paise to reduce floating-point precision issues.

## 7. Security and Privacy

- Sensitive information such as PAN, Aadhaar and bank account numbers is masked before display.
- Vendor information is rendered as text.
- Role-based access restrictions are implemented in the frontend.
- Demonstration vendor information is fictional.

Frontend role restrictions are for assessment demonstration and are not a replacement for backend authorization.

## 8. Testing

Unit tests are included for money calculation utilities and security-related utilities.

### Commands

Run tests once:

```bash
npm run test -- --run
```

Run tests in watch mode:

```bash
npm run test
```

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

### Latest Local Verification

| Check            | Result                           |
| ---------------- | -------------------------------- |
| Unit tests       | 5 tests passed                   |
| ESLint           | Passed – 0 errors and 0 warnings |
| Production build | Successful                       |

These results reflect the latest local verification performed during development.

Browser-level end-to-end testing, automated accessibility testing and Lighthouse performance testing have not yet been verified.

## 9. Run the Project Locally

Clone the repository:

```bash
git clone https://github.com/matapatishiva/aorbo-vendor-dashboard.git
```

Open the project folder:

```bash
cd aorbo-vendor-dashboard
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## 10. Design Decisions and Assumptions

- React components are separated according to functionality.
- React Context is used for role management.
- Reusable utility functions handle money calculations and sensitive data masking.
- A simulated API is used because a live backend is not provided.
- Indian Rupees are used for financial values.
- Asia/Kolkata is used for Indian week calculations.
- Fictional vendor records are used for demonstration.
- Loading and error states are included to simulate real API behaviour.

## 11. Part E – Money Component Bug Review

The original `MoneyWeeks` component supplied with the assessment was not available in the project files. Therefore, its original source code could not be reviewed directly.

The following potential issues were identified by reviewing the available `MoneyTab.jsx` implementation. These findings should not be treated as confirmed bugs in the missing original component.

| No. | Potential issue                              | Impact                                                                  | Suggested improvement                                         |
| --- | -------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Effect depends on the complete vendor object | Unnecessary requests may occur when the object reference changes.       | Use stable dependencies such as vendor ID.                    |
| 2   | API response validation                      | Unexpected response data may be treated as empty data.                  | Validate response structure before updating state.            |
| 3   | Missing money data                           | Missing information may appear like a zero balance.                     | Distinguish missing data from a valid empty result.           |
| 4   | Numeric conversion                           | Invalid numeric strings may produce incorrect totals or NaN.            | Validate amounts and use paise conversion.                    |
| 5   | Transaction aggregation                      | Failed payouts may make totals misleading if included incorrectly.      | Apply clear status-aware aggregation rules.                   |
| 6   | React list keys                              | Index-based keys may cause incorrect row reuse.                         | Use unique transaction IDs.                                   |
| 7   | Payout breakdown                             | Missing gross, commission, TDS and net values reduce financial clarity. | Display the complete payout breakdown when data is available. |
| 8   | Invalid transaction dates                    | Invalid dates may not be grouped correctly.                             | Validate dates and handle invalid records safely.             |

### Part D Record References

Vendor 902 includes:

- A failed payout transaction.
- A negative recovery adjustment.
- A payout-related history record.

These records can be used to demonstrate failed payout handling, negative amount rendering and transaction aggregation.

Exact matching with all original Part D fixture values has not been verified.

### Part E Limitations

- The original `MoneyWeeks` component was unavailable.
- The findings are based on the available `MoneyTab.jsx`.
- Exact original Part D fixture matching remains unverified.

## 12. Known Limitations and Pending Verification

The following assessment requirements still need verification or further implementation:

- Exact supplied vendor fixture records and transaction values.
- Complete gross, commission, TDS and net payout presentation.
- Complete status-management workflows against all required cases.
- API 403 handling and backend authorization behaviour.
- Request lifecycle and out-of-order response handling across all sections.
- Deep-link behaviour and restoration of dashboard state.
- Selected money-week deep links.
- CSV export performance for larger datasets.
- Automated browser tests using Playwright.
- Accessibility testing using axe.
- Lighthouse performance target of 90 or above.

The project currently uses a simulated frontend API and does not connect to a production backend.

## 13. Development and AI Assistance

ChatGPT was used as a learning and development assistant for understanding assessment requirements, implementation guidance, debugging, code review and documentation.

Development, implementation and local testing were performed in the local environment.

**Total development time:** [Enter your actual development hours.]

## 14. Deployment

### GitHub Repository

https://github.com/matapatishiva/aorbo-vendor-dashboard

### Live Application

https://aorbo-vendor-dashboard-da0q085dq-matapatishiva.vercel.app/

---

**Project:** AORBO TREKS – Vendor Management Admin Panel  
**Assessment:** Frontend Development Technical Assessment  
**Status:** Developed; remaining verification items are documented above.
