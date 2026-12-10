# Loan EMI Calculator

A small React web component that calculates loan EMI, total interest and
total payable amount, live as you type, with a breakdown of the first
3 months and a year by year amortisation table (principal, interest
and balance for each year). Invalid inputs show validation messages.

Live demo: https://loan-emi-calculator-rust.vercel.app

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Approach and assumptions

Built as a React component with controlled inputs with live calculation. EMI uses the standard reducing balance formula:
EMI = P x r x (1 + r)^n / ((1 + r)^n - 1), where P is the loan amount,
r is the monthly interest rate and n is the tenure in months.

Assumptions: fixed interest rate, monthly compounding, EMI paid at the end
of each month, no processing fees, insurance, prepayment or part payment
charges.

Worked example: Rs 5,00,000 at 10.5 percent for 24 months gives EMI
Rs 23,188.02, total interest Rs 56,512.50, total amount Rs 5,56,512.50.
