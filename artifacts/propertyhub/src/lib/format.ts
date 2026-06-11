export function formatIndianCurrency(amount: number): string {
  if (amount < 100000) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  } else if (amount < 10000000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, '')} Lakh`;
  } else {
    return `₹${(amount / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
}

export function formatArea(sqft: number): string {
  return new Intl.NumberFormat('en-IN').format(sqft) + ' sq.ft.';
}
