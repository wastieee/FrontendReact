import { calcTotal, formatPrice } from "../utils/catalogLogic";

// Черновик заказа (то, что выбрал пользователь, но ещё не подтвердил)
export default function DraftOrder({ draftItems, clientName, onRemoveItem, onConfirm, onCancel }) {
  if (draftItems.length === 0) {
    return null;
  }

  return (
    <div className="panel">
      <h2 className="section-title">Черновик заказа</h2>
      <p>
        Заказ оформляется на: <strong>{clientName}</strong>
      </p>

      <table className="table">
        <thead>
          <tr>
            <th>Модель</th>
            <th>Размер</th>
            <th>Кол-во</th>
            <th>Цена за ед.</th>
            <th>Сумма</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {draftItems.map((item) => (
            <tr key={item.variant_id}>
              <td>
                {item.manufacturer_name} | {item.product_name}
              </td>
              <td>{item.size}</td>
              <td>{item.quantity}</td>
              <td>{formatPrice(item.unit_price)}</td>
              <td>{formatPrice(item.quantity * item.unit_price)}</td>
              <td>
                <button className="btn btn-danger" onClick={() => onRemoveItem(item.variant_id)}>
                  Убрать
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p>
        <strong>Итого: {formatPrice(calcTotal(draftItems))}</strong>
      </p>

      <div className="draft-actions">
        <button className="btn btn-primary" onClick={onConfirm}>
          Подтвердить заказ
        </button>
        <button className="btn btn-danger" onClick={onCancel}>
          Отказаться от заказа
        </button>
      </div>
    </div>
  );
}
