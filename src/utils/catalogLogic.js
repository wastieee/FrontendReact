// Функции для расчётов: скидка, остатки, суммы

// Есть ли заказы этого товара за прошлый календарный месяц
export function hasOrdersInPreviousMonth(productId, orders) {
  const today = new Date();
  // если сейчас январь, Date сам переведёт месяц -1 в декабрь прошлого года
  const prevDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const prevYear = prevDate.getFullYear();
  const prevMonth = prevDate.getMonth() + 1;

  return orders.some((order) => {
    const parts = order.order_date.split("-");
    const sameMonth = Number(parts[0]) === prevYear && Number(parts[1]) === prevMonth;

    if (!sameMonth) {
      return false;
    }
    return order.items.some((item) => item.product_id === productId);
  });
}

export function enrichProduct(product, categories, orders) {
  const totalStock = product.variants.reduce((sum, v) => sum + v.quantity, 0);
  const hasPrevOrders = hasOrdersInPreviousMonth(product.id, orders);
  const discountPercent = hasPrevOrders ? 0 : 25;
  const discountedPrice = Math.round(product.base_price * (1 - discountPercent / 100));
  const category = categories.find((c) => c.id === product.category_id);

  return {
    ...product,
    categoryName: category ? category.name : "Без категории",
    totalStock,
    stockLabel: totalStock > 5 ? "много" : "мало",
    isLowStock: totalStock <= 3,
    discountPercent,
    discountedPrice,
  };
}

// Сумма заказа или черновика
export function calcTotal(items) {
  return items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
}

// sign = -1 списать остатки, sign = 1 вернуть остатки
export function changeStock(products, items, sign) {
  return products.map((product) => {
    const newVariants = product.variants.map((variant) => {
      let change = 0;
      items.forEach((item) => {
        if (item.variant_id === variant.id) {
          change += item.quantity;
        }
      });
      return { ...variant, quantity: variant.quantity + sign * change };
    });
    return { ...product, variants: newVariants };
  });
}

// Дата в формате ГГГГ-ММ-ДД
export function getTodayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

export function formatPrice(value) {
  return `${value.toLocaleString("ru-RU")} ₽`;
}
