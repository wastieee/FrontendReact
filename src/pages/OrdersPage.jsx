import { useState } from "react";
import DraftOrder from "../components/DraftOrder";
import { enrichProduct, calcTotal, formatPrice } from "../utils/catalogLogic";

export default function OrdersPage({
  user,
  users,
  orders,
  products,
  categories,
  draftItems,
  targetClient,
  onTargetClientChange,
  onBack,
  onSelectProduct,
  onRemoveDraftItem,
  onConfirmOrder,
  onCancelOrder,
  onDeleteOrder,
  onDeleteItem,
  onChangeDate,
}) {
  const [productQuery, setProductQuery] = useState("");

  const isAdmin = user.role_code === "admin";

  // новые заказы сверху
  const sortedOrders = [...orders].sort((a, b) => b.id - a.id);

  const foundProducts = products
    .map((item) => enrichProduct(item, categories, orders))
    .filter((item) => item.name.toLowerCase().includes(productQuery.trim().toLowerCase()));

  return (
    <div>
      <div className="panel">
        <div className="page-bar">
          <h1>Управление заказами ({user.role_name})</h1>
          <button className="btn" onClick={onBack}>
            ← Назад
          </button>
        </div>

        <h2 className="section-title">Новый заказ</h2>
        <div className="form-row">
          <div className="field">
            <label htmlFor="target-client">
              <strong>Клиент:</strong>
            </label>
            <select
              id="target-client"
              className="select"
              value={targetClient ? targetClient.id : ""}
              onChange={(event) => onTargetClientChange(Number(event.target.value))}
            >
              {users.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.full_name} ({item.role_name})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="product-search">
              <strong>Поиск товара по наименованию:</strong>
            </label>
            <input
              id="product-search"
              className="input"
              value={productQuery}
              onChange={(event) => setProductQuery(event.target.value)}
              placeholder="Например: кроссовки"
            />
          </div>
        </div>

        <div className="result-list">
          {foundProducts.map((item) => (
            <div key={item.id} className="result-row">
              <span>
                {item.manufacturer_name} | {item.name} — {formatPrice(item.discountedPrice)}
              </span>
              <button className="btn" onClick={() => onSelectProduct(item.id)}>
                Выбрать размер и количество
              </button>
            </div>
          ))}
          {foundProducts.length === 0 && <div>Товары не найдены</div>}
        </div>
      </div>

      <DraftOrder
        draftItems={draftItems}
        clientName={targetClient ? targetClient.full_name : user.full_name}
        onRemoveItem={onRemoveDraftItem}
        onConfirm={onConfirmOrder}
        onCancel={onCancelOrder}
      />

      <div className="panel">
        <h2 className="section-title">Все заказы ({orders.length})</h2>

        {sortedOrders.length === 0 && <div className="empty-state">Заказов пока нет</div>}

        {sortedOrders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-head">
              <div className="order-head-info">
                <strong>Заказ №{order.id}</strong>
                <span>{order.order_date}</span>
                <span>{order.client_full_name}</span>
                <strong>{formatPrice(calcTotal(order.items))}</strong>
              </div>
              <button className="btn btn-danger" onClick={() => onDeleteOrder(order.id)}>
                Удалить заказ
              </button>
            </div>

            {/* менять дату может только админ */}
            {isAdmin && (
              <div className="order-admin-row">
                <label htmlFor={`order-date-${order.id}`}>Дата заказа:</label>
                <input
                  id={`order-date-${order.id}`}
                  type="date"
                  className="input"
                  value={order.order_date}
                  onChange={(event) => onChangeDate(order.id, event.target.value)}
                />
              </div>
            )}

            <table className="table order-items">
              <thead>
                <tr>
                  <th>Модель</th>
                  <th>Размер</th>
                  <th>Кол-во</th>
                  <th>Цена за ед.</th>
                  <th>Сумма</th>
                  {isAdmin && <th></th>}
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.manufacturer_name} | {item.product_name}
                    </td>
                    <td>{item.size}</td>
                    <td>{item.quantity}</td>
                    <td>{formatPrice(item.unit_price)}</td>
                    <td>{formatPrice(item.quantity * item.unit_price)}</td>
                    {isAdmin && (
                      <td>
                        <button
                          className="btn btn-danger"
                          onClick={() => onDeleteItem(order.id, item.id)}
                        >
                          Удалить позицию
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}
