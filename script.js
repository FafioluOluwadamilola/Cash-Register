let price = 1.87;
let cid = [
  ['PENNY', 1.01],
  ['NICKEL', 2.05],
  ['DIME', 3.1],
  ['QUARTER', 4.25],
  ['ONE', 90],
  ['FIVE', 55],
  ['TEN', 20],
  ['TWENTY', 60],
  ['ONE HUNDRED', 100]
];

// DOM elements
const cashInput = document.getElementById("cash");
const purchaseBtn = document.getElementById("purchase-btn");
const changeDue = document.getElementById("change-due");

// denomination values in cents (highest → lowest)
const DENOMS = [
  { name: "ONE HUNDRED", val: 10000 },
  { name: "TWENTY", val: 2000 },
  { name: "TEN", val: 1000 },
  { name: "FIVE", val: 500 },
  { name: "ONE", val: 100 },
  { name: "QUARTER", val: 25 },
  { name: "DIME", val: 10 },
  { name: "NICKEL", val: 5 },
  { name: "PENNY", val: 1 }
];

function toCents(num) {
  return Math.round(Number(num) * 100);
}

function fromCents(cents) {
  return (cents / 100).toFixed(2);
}

function cidToCents(cid) {
  const map = {};
  cid.forEach(([name, amount]) => map[name] = toCents(amount));

  return DENOMS.map(d => ({
    name: d.name,
    val: d.val,
    totalCents: map[d.name] || 0
  }));
}

function totalCid(centsCid) {
  return centsCid.reduce((sum, item) => sum + item.totalCents, 0);
}

function computeChange(changeNeeded, centsCid) {
  let remaining = changeNeeded;
  const changeArray = [];

  for (let item of centsCid) {
    const maxUnitsNeeded = Math.floor(remaining / item.val);
    if (maxUnitsNeeded <= 0) continue;

    const unitsAvailable = Math.floor(item.totalCents / item.val);
    const unitsToGive = Math.min(maxUnitsNeeded, unitsAvailable);

    if (unitsToGive > 0) {
      const amountGiven = unitsToGive * item.val;
      changeArray.push([item.name, amountGiven]);
      remaining -= amountGiven;
    }
  }

  return { changeArray, remaining };
}

purchaseBtn.addEventListener("click", () => {
  const cash = toCents(cashInput.value);
  const priceCents = toCents(price);

  if (!cashInput.value || cash < priceCents) {
    alert("Customer does not have enough money to purchase the item");
    return;
  }

  if (cash === priceCents) {
    changeDue.textContent = "No change due - customer paid with exact cash";
    return;
  }

  const changeNeeded = cash - priceCents;
  const centsCid = cidToCents(cid);
  const drawerTotal = totalCid(centsCid);

  // CLOSED CASE
  if (drawerTotal === changeNeeded) {
    const parts = ["Status: CLOSED"];
    cid.forEach(([name, amount]) => {
      parts.push(`${name}: $${Number(amount).toFixed(2)}`);
    });
    changeDue.textContent = parts.join(" ");
    return;
  }

  // TRY TO GIVE CHANGE
  const { changeArray, remaining } = computeChange(changeNeeded, centsCid);

  if (remaining !== 0) {
    changeDue.textContent = "Status: INSUFFICIENT_FUNDS";
    return;
  }

  // OPEN CASE
  const parts = ["Status: OPEN"];
  changeArray.forEach(([name, centsAmount]) => {
    parts.push(`${name}: $${fromCents(centsAmount)}`);
  });

  changeDue.textContent = parts.join(" ");
});
