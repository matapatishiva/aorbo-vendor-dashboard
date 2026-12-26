# AORBO TREKS – Vendor Management Admin Panel

## 1. Project Overview

A responsive Vendor Management Admin Panel built using React, Vite, JavaScript and Tailwind CSS as part of the Frontend Development Technical Assessment.

The application helps administrators manage trekking and travel vendors, view vendor information, search and filter records, monitor bookings and payouts, and control access based on user roles.

## 2. Technologies Used

- React 18
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Lucide React
- Vitest
- ESLint
- GitHub
- Vercel

## 3. Implemented Features

### Dashboard

- Vendor summary cards.
- Vendor search.
- Status filtering.
- Sorting.
- Pagination.
- URL-based list state.
- Test account visibility.
- CSV export.

### Vendor Profile

- Vendor profile information.
- Overview tab.
- Business and KYC information.
- Treks tab.
- Bookings tab.
- Money and payout tab.
- History tab.

### Role-Based Access

- Admin role.
- Support role.
- Finance role.
- Role-based access restrictions.

### Security

- Masking of sensitive information.
- Safe display of vendor information.
- Role-based access checks.

### Mock API

- Simulated asynchronous requests.
- Loading indicators.
- Error handling.
- Retry functionality.
- Random response delays and simulated failures.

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

## 5. Mock API Contract and Examples

The application uses a simulated API instead of a real backend.

### Successful response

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

### Failed response

```json
{
  "success": false,
  "message": "Unable to load vendor information"
}
```

These are illustrative examples of the assessment response contract, not captured responses from a live backend.

The mock API demonstrates asynchronous requests, loading states, error handling and retry behaviour.

No real vendor backend or payment service is connected.

## 6. Money Calculation and Date Handling

The `moneyUtils.js` file contains utility functions for:

- Converting monetary values into paise.
- Formatting amounts in Indian Rupees.
- Finding the start of a week using the Asia/Kolkata timezone.
- Grouping transactions by Indian week.
- Calculating gross amount, commission, TDS and net payable.

Monetary calculations use paise to reduce floating-point precision issues.

## 7. Security and Privacy

- Sensitive information such as PAN and bank account numbers is masked.
- Vendor information is displayed as text.
- Role-based access restrictions are implemented.
- Demonstration data is fictional.

## 8. Testing

The project includes unit tests for money-related utilities and security-related utilities.

### Commands

Run unit tests:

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

- Unit tests: 5 tests passed.
- ESLint: Passed without errors.
- Production build: Successful.

These results reflect the local checks performed during development. Browser-level and accessibility testing are not yet verified.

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

## 10. Design Decisions and Assumptions

- React components are separated by functionality.
- React Context is used for role management.
- Reusable utility functions handle money calculations and sensitive data masking.
- A simulated API is used because a live backend is not provided.
- INR is used for financial values.
- Asia/Kolkata is used for Indian week calculations.
- Fictional vendor data is used for demonstration.

## 11. Part E – Money Component Bug Review

The original `MoneyWeeks` component supplied with the assessment was not available in the project files. Therefore, its original implementation could not be reviewed directly.

The following potential issues were identified by reviewing the available `MoneyTab.jsx` implementation.

| No. | Issue                                                | Impact                                                                | Suggested Fix                                                 |
| --- | ---------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Effect depends on the complete vendor object         | Unnecessary API requests may occur when the object reference changes. | Use a stable vendor ID or relevant dependencies.              |
| 2   | API response is not fully validated                  | Unexpected response data may be treated as an empty money object.     | Validate the response structure before updating state.        |
| 3   | Missing money data is treated as empty data          | Missing information can appear like a genuine zero balance.           | Distinguish missing data from a valid empty result.           |
| 4   | Summary amounts use direct Number conversion         | Invalid numeric strings may display NaN.                              | Validate amounts and use consistent paise conversion.         |
| 5   | Weekly aggregation includes all transaction statuses | Failed payouts may be included in totals, making them misleading.     | Apply status-aware aggregation rules.                         |
| 6   | Transaction keys fall back to array indexes          | React may incorrectly reuse rows when records change.                 | Use unique transaction IDs.                                   |
| 7   | Trip-level payout breakdown is not displayed         | Gross, commission, TDS and net payable are not individually visible.  | Add the required payout breakdown when API data is available. |
| 8   | Invalid dates are not clearly reported               | Invalid transaction records may not appear in weekly groups.          | Validate dates and handle invalid records.                    |

### Part D Record References

Vendor 902 contains a failed payout transaction and a negative recovery adjustment. These records can be used to test status-aware aggregation, failed payout handling and negative amount rendering.

Exact matching with the original Part D fixture values has not been verified.

### Part E Limitations

- The original `MoneyWeeks` source code was unavailable.
- The findings above relate to the available `MoneyTab.jsx`, not the missing original component.
- Exact Part D fixture matching remains unverified.

## 12. Known Limitations and Pending Verification

The following items still require verification against the original assessment:

- Exact supplied vendor fixture records and transaction values.
- Full gross, commission, TDS and net payout presentation.
- Complete suspend, ban and reactivate workflows.
- API 403 handling and request lifecycle behaviour.
- Prevention of duplicate status submissions.
- Deep-link behaviour and restoration of list state.
- Selected money-week deep links.
- Automated browser tests.
- Accessibility checks and Lighthouse performance target.

## 13. Development and AI Assistance

ChatGPT was used as a learning and development assistant for understanding requirements, implementation guidance, debugging, code review and documentation.

Development and local testing were performed in the local environment.

**Total development time:** [Enter your actual development hours.]

## 14. Deployment

### GitHub Repository

https://github.com/matapatishiva/aorbo-vendor-dashboard

### Live Application

https://aorbo-vendor-dashboard-da0q085dq-matapatishiva.vercel.app/

---

**Project:** AORBO TREKS – Vendor Management Admin Panel  
**Type:** Frontend Development Technical Assessment  
**Status:** Developed; remaining assessment requirements are listed under Known Limitations and Pending Verification.
