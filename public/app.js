const BRL = (value) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

async function loadSummary() {
  const res = await fetch('/api/summary');
  const data = await res.json();
  document.getElementById('soldToday').textContent = BRL(data.soldToday);
  document.getElementById('soldMonth').textContent = BRL(data.soldMonth);
  document.getElementById('expensesMonth').textContent = BRL(data.expensesMonth);
  document.getElementById('balance').textContent = BRL(data.balance);
  document.getElementById('stockValue').textContent = BRL(data.stockValue);
}

async function loadProducts() {
  const res = await fetch('/api/products');
  const products = await res.json();
  const list = document.getElementById('productList');
  list.innerHTML = products
    .map(
      (p) => `<tr>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${BRL(p.price)}</td>
        <td>${p.stock}${p.stock <= p.minStock ? ' ⚠️' : ''}</td>
        <td><button data-delete="${p.id}">Excluir</button></td>
      </tr>`
    )
    .join('');

  const select = document.getElementById('saleProduct');
  select.innerHTML = products
    .map((p) => `<option value="${p.id}">${p.name} — ${BRL(p.price)}</option>`)
    .join('');

  list.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', async () => {
      await fetch(`/api/products/${button.dataset.delete}`, { method: 'DELETE' });
      await refresh();
    });
  });
}

async function refresh() {
  await loadSummary();
  await loadProducts();
}

document.getElementById('productForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const body = {
    name: form.name.value,
    category: form.category.value || 'Geral',
    price: Number(form.price.value),
    cost: Number(form.cost.value),
    stock: Number(form.stock.value),
    minStock: 0,
  };
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json();
    document.getElementById('formError').textContent = data.error;
    return;
  }
  document.getElementById('formError').textContent = '';
  form.reset();
  await refresh();
});

document.getElementById('saleForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const res = await fetch('/api/sales', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [
        {
          productId: Number(document.getElementById('saleProduct').value),
          quantity: Number(document.getElementById('saleQty').value),
        },
      ],
      payment: document.getElementById('salePayment').value,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    document.getElementById('saleError').textContent = data.error;
    document.getElementById('saleSuccess').textContent = '';
    return;
  }
  document.getElementById('saleError').textContent = '';
  document.getElementById('saleSuccess').textContent = `Venda registrada: ${BRL(data.total)}`;
  await refresh();
});

document.getElementById('expenseForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const res = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      description: form.description.value,
      amount: Number(form.amount.value),
    }),
  });
  if (!res.ok) {
    const data = await res.json();
    document.getElementById('expenseError').textContent = data.error;
    return;
  }
  document.getElementById('expenseError').textContent = '';
  form.reset();
  await refresh();
});

refresh();
