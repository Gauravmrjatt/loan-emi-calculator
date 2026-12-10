import { useMemo, useState } from 'react';

function formatINR(value) {
  return value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });
}

export default function App() {
  const [loanAmount, setLoanAmount] = useState('500000');
  const [annualRate, setAnnualRate] = useState('10.5');
  const [tenureMonths, setTenureMonths] = useState('24');
  const { result, error } = useMemo(() => {
    const principal = Number(loanAmount);
    const rate = Number(annualRate);
    const months = Number(tenureMonths);
    if (!principal || principal <= 0) return { result: null, error: 'Please enter a loan amount greater than zero.' };
    if (Number.isNaN(rate) || rate < 0) return { result: null, error: 'Please enter a valid annual interest rate.' };
    if (!months || months <= 0 || !Number.isInteger(months)) return { result: null, error: 'Please enter tenure as a whole number of months.' };
    const monthlyRate = rate / 12 / 100;
    const emi = monthlyRate === 0 ? principal / months : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalAmount = emi * months;
    return { error: '', result: { principal, monthlyRate, months, emi, totalInterest: totalAmount - principal, totalAmount } };
  }, [loanAmount, annualRate, tenureMonths]);

  const breakdown = useMemo(() => {
    if (!result) return [];
    const rows = [];
    let balance = result.principal;
    for (let month = 1; month <= Math.min(3, result.months); month += 1) {
      const interest = balance * result.monthlyRate;
      const principalPaid = result.emi - interest;
      balance = Math.max(balance - principalPaid, 0);
      rows.push({ month, interest, principalPaid, balance });
    }
    return rows;
  }, [result]);

  const yearly = useMemo(() => {
    if (!result) return [];
    const rows = [];
    let balance = result.principal;
    let yearPrincipal = 0;
    let yearInterest = 0;
    for (let month = 1; month <= result.months; month += 1) {
      const interest = balance * result.monthlyRate;
      const principalPaid = Math.min(result.emi - interest, balance);
      balance = Math.max(balance - principalPaid, 0);
      yearPrincipal += principalPaid;
      yearInterest += interest;
      if (month % 12 === 0 || month === result.months) {
        rows.push({ year: Math.ceil(month / 12), principalPaid: yearPrincipal, interest: yearInterest, balance });
        yearPrincipal = 0;
        yearInterest = 0;
      }
    }
    return rows;
  }, [result]);

  function handleCalculate(event) { event.preventDefault(); }

  return (
    <main className="page">
      <section className="card">
        <h1>Loan EMI Calculator</h1>
        <p className="subtitle">
          Calculate your monthly EMI, total interest and total payable amount.
        </p>

        <form onSubmit={handleCalculate}>
          <label>
            Loan amount (Rs)
            <input
              type="number"
              min="1"
              value={loanAmount}
              onChange={(event) => setLoanAmount(event.target.value)}
              placeholder="e.g. 500000"
            />
          </label>

          <label>
            Annual interest rate (%)
            <input
              type="number"
              min="0"
              step="0.01"
              value={annualRate}
              onChange={(event) => setAnnualRate(event.target.value)}
              placeholder="e.g. 10.5"
            />
          </label>

          <label>
            Tenure (months)
            <input
              type="number"
              min="1"
              step="1"
              value={tenureMonths}
              onChange={(event) => setTenureMonths(event.target.value)}
              placeholder="e.g. 24"
            />
          </label>

          {error ? <p className="error">{error}</p> : null}

          <button type="submit">Calculate</button>
        </form>

        {result ? (
          <div className="results">
            <div className="result-grid">
              <div>
                <span>Monthly EMI</span>
                <strong>{formatINR(result.emi)}</strong>
              </div>
              <div>
                <span>Total interest</span>
                <strong>{formatINR(result.totalInterest)}</strong>
              </div>
              <div>
                <span>Total amount</span>
                <strong>{formatINR(result.totalAmount)}</strong>
              </div>
            </div>

            <h2>First 3 months breakdown</h2>
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Principal paid</th>
                  <th>Interest paid</th>
                  <th>Balance left</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((row) => (
                  <tr key={row.month}>
                    <td>{row.month}</td>
                    <td>{formatINR(row.principalPaid)}</td>
                    <td>{formatINR(row.interest)}</td>
                    <td>{formatINR(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h2>Year by year amortisation</h2>
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Principal paid</th>
                  <th>Interest paid</th>
                  <th>Balance left</th>
                </tr>
              </thead>
              <tbody>
                {yearly.map((row) => (
                  <tr key={row.year}>
                    <td>{row.year}</td>
                    <td>{formatINR(row.principalPaid)}</td>
                    <td>{formatINR(row.interest)}</td>
                    <td>{formatINR(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        <div className="note">
          <h2>Approach and assumptions</h2>
          <p>
            I built this as a React component with controlled inputs with live calculation as you type. The EMI uses the standard reducing balance formula,
            EMI = P x r x (1 + r)^n / ((1 + r)^n - 1), where P is the loan amount,
            r is the monthly interest rate and n is the tenure in months.
          </p>
          <p>
            Assumptions: fixed interest rate for the full tenure, monthly
            compounding, EMI paid at the end of each month, and no processing
            fees, insurance, prepayment or part payment charges. The first three
            months breakdown is calculated month by month from the remaining
            balance, so the interest part reduces as the principal comes down.
          </p>
          <p>
            Worked example: Rs 5,00,000 at 10.5 percent for 24 months gives an EMI
            of Rs 23,188.02, total interest of Rs 56,512.50 and a total amount of
            Rs 5,56,512.50.
          </p>
        </div>
      </section>
    </main>
  );
}
