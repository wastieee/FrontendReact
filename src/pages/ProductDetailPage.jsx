import { useState } from "react";
import DraftOrder from "../components/DraftOrder";
import { formatPrice } from "../utils/catalogLogic";

export default function ProductDetailPage({
  product,
  user,
  draftItems,
  clientName,
  onBack,
  onGoToLogin,
  onAddToDraft,
  onRemoveDraftItem,
  onConfirmOrder,
  onCancelOrder,
}) {
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [fieldError, setFieldError] = useState("");

  if (!product) {
    return (
      <div className="panel">
        <button className="btn" onClick={onBack}>
          ← Назад
        </button>
        <p>Товар не найден</p>
      </div>
    );
  }

  // сколько этого размера уже лежит в черновике
  const getDraftQuantity = (variantId) => {
    let sum = 0;
    draftItems.forEach((item) => {
      if (item.variant_id === variantId) {
        sum += item.quantity;
      }
    });
    return sum;
  };

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const available = selectedVariant
    ? selectedVariant.quantity - getDraftQuantity(selectedVariant.id)
    : 0;

  const handleSelectVariant = (variant) => {
    setSelectedVariantId(variant.id);
    setQuantity("1");
    setFieldError("");
  };

  // проверяем что вводят только целое число больше нуля и не больше остатка
  const handleQuantityChange = (event) => {
    const value = event.target.value;

    if (!/^\d*$/.test(value)) {
      setFieldError("Введите целое положительное число.");
      return;
    }
    if (value !== "" && Number(value) === 0) {
      setFieldError("Количество должно быть больше нуля.");
      return;
    }
    if (Number(value) > available) {
      setFieldError(`Доступно не более ${available} шт.`);
      return;
    }

    setFieldError("");
    setQuantity(value === "" ? "" : String(Number(value)));
  };

  const handleAddToDraft = () => {
    if (!selectedVariant) {
      setFieldError("Выберите размер.");
      return;
    }
    if (quantity === "") {
      setFieldError("Введите количество.");
      return;
    }

    onAddToDraft({
      variant_id: selectedVariant.id,
      product_id: product.id,
      product_name: product.name,
      manufacturer_name: product.manufacturer_name,
      size: selectedVariant.size,
      quantity: Number(quantity),
      unit_price: product.discountedPrice,
    });

    setSelectedVariantId(null);
    setQuantity("1");
    setFieldError("");
  };

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = "/picture.png";
  };

  return (
    <div>
      <div className="panel">
        <div className="page-bar">
          <h1>Карточка товара</h1>
          <button className="btn" onClick={onBack}>
            ← Назад
          </button>
        </div>

        <div className="detail-grid">
          <img
            className="detail-image"
            src={product.image ? product.image : "/picture.png"}
            alt={product.name}
            onError={handleImageError}
          />

          <div className="detail-info">
            <h2>
              {product.manufacturer_name} | {product.name}
            </h2>
            <p>Категория: {product.categoryName}</p>
            <p>Состав: {product.composition}</p>
            <p>{product.description}</p>
            <p>
              Остаток: <strong>{product.totalStock} шт.</strong> ({product.stockLabel})
            </p>

            <div className="detail-price">
              {product.discountPercent > 0 && (
                <span className="price-old">{formatPrice(product.base_price)}</span>
              )}
              <span className="price-current">{formatPrice(product.discountedPrice)}</span>
              {product.discountPercent > 0 ? (
                <span className="discount-badge">Скидка −{product.discountPercent}%</span>
              ) : (
                <span className="field-hint">Без скидки</span>
              )}
            </div>

            <strong>Размеры:</strong>
            <div className="size-buttons">
              {product.variants.map((variant) => {
                const left = variant.quantity - getDraftQuantity(variant.id);
                const className = variant.id === selectedVariantId ? "size-btn active" : "size-btn";

                return (
                  <button
                    key={variant.id}
                    className={className}
                    disabled={left <= 0}
                    onClick={() => handleSelectVariant(variant)}
                  >
                    {variant.size}
                  </button>
                );
              })}
            </div>

            {user ? (
              <div className="form-row">
                <div className="field">
                  <label htmlFor="quantity-input">
                    <strong>Количество:</strong>
                  </label>
                  <input
                    id="quantity-input"
                    className="input qty-input"
                    value={quantity}
                    onChange={handleQuantityChange}
                    disabled={!selectedVariant}
                  />
                  {selectedVariant && <div className="field-hint">Доступно: {available} шт.</div>}
                  {fieldError && <div className="field-error">{fieldError}</div>}
                </div>
                <button className="btn btn-primary" onClick={handleAddToDraft}>
                  Добавить в заказ
                </button>
              </div>
            ) : (
              <div>
                <p>Чтобы оформить заказ, войдите в систему.</p>
                <button className="btn btn-primary" onClick={onGoToLogin}>
                  Войти
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {user && (
        <DraftOrder
          draftItems={draftItems}
          clientName={clientName}
          onRemoveItem={onRemoveDraftItem}
          onConfirm={onConfirmOrder}
          onCancel={onCancelOrder}
        />
      )}
    </div>
  );
}
