import ProductCard from "../components/ProductCard";
import DraftOrder from "../components/DraftOrder";
import { enrichProduct } from "../utils/catalogLogic";

export default function CatalogPage({
  title,
  products,
  categories,
  orders,
  user,
  search,
  setSearch,
  categoryId,
  setCategoryId,
  sortBy,
  setSortBy,
  onSelectProduct,
  draftItems,
  clientName,
  onRemoveDraftItem,
  onConfirmOrder,
  onCancelOrder,
}) {
  const enrichedProducts = products.map((item) => enrichProduct(item, categories, orders));

  let visibleProducts = enrichedProducts;

  // поиск, фильтр и сортировка работают только после входа
  if (user) {
    const query = search.trim().toLowerCase();

    visibleProducts = enrichedProducts
      .filter((item) => {
        if (categoryId !== "all" && String(item.category_id) !== categoryId) {
          return false;
        }
        if (query === "") {
          return true;
        }
        return (
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") {
          return a.discountedPrice - b.discountedPrice;
        }
        if (sortBy === "price_desc") {
          return b.discountedPrice - a.discountedPrice;
        }
        return 0;
      });
  }

  return (
    <div>
      <div className="page-bar">
        <h1>{title}</h1>
      </div>

      {user && (
        <>
          <DraftOrder
            draftItems={draftItems}
            clientName={clientName}
            onRemoveItem={onRemoveDraftItem}
            onConfirm={onConfirmOrder}
            onCancel={onCancelOrder}
          />

          <div className="filters-bar">
            <input
              className="input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по названию и описанию..."
            />
            <select
              className="select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="all">Все категории</option>
              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              className="select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="">Цена: без сортировки</option>
              <option value="price_asc">Цена: по возрастанию</option>
              <option value="price_desc">Цена: по убыванию</option>
            </select>
          </div>
        </>
      )}

      {visibleProducts.length === 0 && (
        <div className="panel empty-state">Ничего не найдено</div>
      )}

      <div className="catalog-list">
        {visibleProducts.map((item) => (
          <ProductCard key={item.id} product={item} onSelect={onSelectProduct} />
        ))}
      </div>
    </div>
  );
}
