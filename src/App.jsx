import { useEffect, useState } from "react";
import rawMockData from "./data/mockData.json";
import { loadFromStorage, saveToStorage } from "./services/storage";
import { changeStock, enrichProduct, getTodayString } from "./utils/catalogLogic";
import Header from "./components/Header";
import Notification from "./components/Notification";
import CatalogPage from "./pages/CatalogPage";
import LoginPage from "./pages/LoginPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OrdersPage from "./pages/OrdersPage";

// Вариант А - обувь ("variantA"), вариант Б - спортинвентарь ("variantB")
const ACTIVE_VARIANT = "variantA";
const STORAGE_KEY = `pr_de_state_${ACTIVE_VARIANT}`;

const dataset = rawMockData[ACTIVE_VARIANT];
const COMPANY_NAME = dataset.companyName;

const PAGE_TITLES = {
  catalog: `${COMPANY_NAME} — ${dataset.catalogTitle}`,
  detail: `${COMPANY_NAME} — Карточка товара`,
  login: `${COMPANY_NAME} — Авторизация`,
  orders: `${COMPANY_NAME} — Управление заказами`,
};

// берём данные из localStorage, а если там пусто - из mockData.json
function loadInitialState() {
  const saved = loadFromStorage(STORAGE_KEY, null);

  if (saved && Array.isArray(saved.products) && Array.isArray(saved.orders)) {
    return saved;
  }
  return { products: dataset.products, orders: dataset.orders };
}

export default function App() {
  const [initialState] = useState(loadInitialState);

  const [products, setProducts] = useState(initialState.products);
  const [orders, setOrders] = useState(initialState.orders);
  const users = dataset.users;
  const categories = dataset.categories;

  // текущий пользователь (null - гость)
  const [user, setUser] = useState(null);
  const [loginInput, setLoginInput] = useState("");

  // экраны: "catalog" | "detail" | "login" | "orders"
  const [screen, setScreen] = useState("catalog");
  const [prevScreen, setPrevScreen] = useState("catalog");
  const [selectedProductId, setSelectedProductId] = useState(null);

  // поиск, категория и сортировка
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("");

  // черновик заказа и клиент, на которого оформляем
  const [draftItems, setDraftItems] = useState([]);
  const [targetClient, setTargetClient] = useState(null);

  // уведомление: { type: "info" | "warning" | "error", title, message }
  const [notice, setNotice] = useState(null);

  // название вкладки браузера
  useEffect(() => {
    document.title = PAGE_TITLES[screen];
  }, [screen]);

  // сохраняем товары и заказы в localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEY, { products, orders });
  }, [products, orders]);

  const isAdmin = user !== null && user.role_code === "admin";
  const canManageOrders = isAdmin || (user !== null && user.role_code === "manager");

  const navigateTo = (nextScreen) => {
    setPrevScreen(screen);
    setScreen(nextScreen);
    setNotice(null);
  };

  const handleBack = () => {
    setNotice(null);
    if (prevScreen !== screen) {
      setScreen(prevScreen);
    } else {
      setScreen("catalog");
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProductId(productId);
    navigateTo("detail");
  };

  // вход только по логину, пароля нет
  const handleLogin = (event) => {
    event.preventDefault();
    const login = loginInput.trim();

    if (login === "") {
      setNotice({ type: "error", title: "Ошибка авторизации", message: "Введите логин." });
      return;
    }

    const foundUser = users.find((item) => item.login === login);

    if (!foundUser) {
      setNotice({
        type: "error",
        title: "Ошибка авторизации",
        message: "Пользователь с таким логином не найден.",
      });
      return;
    }

    setUser(foundUser);
    setTargetClient(foundUser);
    setLoginInput("");
    setScreen("catalog");
    setNotice({
      type: "info",
      title: "Вход выполнен",
      message: `Добро пожаловать, ${foundUser.full_name} (${foundUser.role_name}).`,
    });
  };

  const handleLogout = () => {
    setUser(null);
    setTargetClient(null);
    setDraftItems([]);
    setSearch("");
    setCategoryId("all");
    setSortBy("");
    setScreen("catalog");
    setNotice(null);
  };

  const handleTargetClientChange = (clientId) => {
    setTargetClient(users.find((item) => item.id === clientId));
  };

  // ----- черновик заказа -----

  const handleAddToDraft = (newItem) => {
    const existing = draftItems.find((item) => item.variant_id === newItem.variant_id);

    if (existing) {
      // такой размер уже есть - просто увеличиваем количество
      setDraftItems(
        draftItems.map((item) =>
          item.variant_id === newItem.variant_id
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        )
      );
    } else {
      setDraftItems([...draftItems, newItem]);
    }

    setNotice({
      type: "info",
      title: "Позиция добавлена",
      message: `${newItem.product_name}, размер ${newItem.size}: ${newItem.quantity} шт.`,
    });
  };

  const handleRemoveDraftItem = (variantId) => {
    setDraftItems(draftItems.filter((item) => item.variant_id !== variantId));
  };

  const handleCancelOrder = () => {
    setDraftItems([]);
    setTargetClient(user);
    setNotice({
      type: "warning",
      title: "Заказ отменён",
      message: "Черновик очищен, остатки не изменились.",
    });
  };

  // подтверждение заказа: создаём заказ и списываем остатки
  const handleConfirmOrder = () => {
    const orderOwner = targetClient || user;

    if (!orderOwner || draftItems.length === 0) {
      return;
    }

    const newOrderId = orders.length > 0 ? Math.max(...orders.map((order) => order.id)) + 1 : 1;
    const allItemIds = orders.flatMap((order) => order.items.map((item) => item.id));
    const maxItemId = Math.max(1000, ...allItemIds);

    const newOrder = {
      id: newOrderId,
      user_id: orderOwner.id,
      client_full_name: orderOwner.full_name,
      order_date: getTodayString(),
      items: draftItems.map((item, index) => ({
        id: maxItemId + index + 1,
        variant_id: item.variant_id,
        product_id: item.product_id,
        product_name: item.product_name,
        manufacturer_name: item.manufacturer_name,
        size: item.size,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    };

    setProducts(changeStock(products, newOrder.items, -1));
    setOrders([newOrder, ...orders]);
    setDraftItems([]);
    setTargetClient(user);

    // если заказ делали из раздела "Заказы" - возвращаемся туда
    if (screen === "orders" || (screen === "detail" && prevScreen === "orders")) {
      setScreen("orders");
    } else {
      setScreen("catalog");
    }

    setNotice({
      type: "info",
      title: "Заказ оформлен",
      message: `Заказ №${newOrder.id} успешно сохранён.`,
    });
  };

  // ----- заказы (менеджер и админ) -----

  const handleDeleteOrder = (orderId) => {
    if (!canManageOrders) {
      return;
    }

    const confirmed = window.confirm(
      `Удалить заказ №${orderId}? Операция необратима, товары вернутся в остатки.`
    );
    if (!confirmed) {
      return;
    }

    const order = orders.find((item) => item.id === orderId);
    setProducts(changeStock(products, order.items, 1));
    setOrders(orders.filter((item) => item.id !== orderId));
    setNotice({
      type: "info",
      title: "Заказ удалён",
      message: `Заказ №${orderId} удалён, остатки возвращены в каталог.`,
    });
  };

  // удалять позицию из заказа может только админ
  const handleDeleteOrderItem = (orderId, itemId) => {
    if (!isAdmin) {
      return;
    }

    const confirmed = window.confirm(
      "Удалить позицию из заказа? Операция необратима, количество вернётся в остатки."
    );
    if (!confirmed) {
      return;
    }

    const order = orders.find((item) => item.id === orderId);
    const orderItem = order.items.find((item) => item.id === itemId);

    setProducts(changeStock(products, [orderItem], 1));

    if (order.items.length === 1) {
      // позиция последняя - удаляем весь заказ
      setOrders(orders.filter((item) => item.id !== orderId));
    } else {
      setOrders(
        orders.map((item) =>
          item.id === orderId
            ? { ...item, items: item.items.filter((line) => line.id !== itemId) }
            : item
        )
      );
    }

    setNotice({
      type: "info",
      title: "Позиция удалена",
      message: `Позиция удалена из заказа №${orderId}, остатки возвращены.`,
    });
  };

  // менять дату заказа может только админ
  const handleChangeOrderDate = (orderId, newDate) => {
    if (!isAdmin || newDate === "") {
      return;
    }

    setOrders(orders.map((item) => (item.id === orderId ? { ...item, order_date: newDate } : item)));
  };

  const selectedRawProduct = products.find((item) => item.id === selectedProductId);
  const selectedProduct = selectedRawProduct
    ? enrichProduct(selectedRawProduct, categories, orders)
    : null;

  return (
    <div>
      <Header
        companyName={COMPANY_NAME}
        user={user}
        canManageOrders={canManageOrders}
        navigateTo={navigateTo}
        onLogout={handleLogout}
      />

      <main className="container">
        <Notification notice={notice} onClose={() => setNotice(null)} />

        {screen === "login" && (
          <LoginPage
            loginInput={loginInput}
            setLoginInput={setLoginInput}
            onSubmit={handleLogin}
            onBack={handleBack}
          />
        )}

        {screen === "catalog" && (
          <CatalogPage
            title={dataset.catalogTitle}
            products={products}
            categories={categories}
            orders={orders}
            user={user}
            search={search}
            setSearch={setSearch}
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onSelectProduct={handleSelectProduct}
            draftItems={draftItems}
            clientName={targetClient ? targetClient.full_name : ""}
            onRemoveDraftItem={handleRemoveDraftItem}
            onConfirmOrder={handleConfirmOrder}
            onCancelOrder={handleCancelOrder}
          />
        )}

        {screen === "detail" && (
          <ProductDetailPage
            key={selectedProductId}
            product={selectedProduct}
            user={user}
            draftItems={draftItems}
            clientName={targetClient ? targetClient.full_name : ""}
            onBack={handleBack}
            onGoToLogin={() => navigateTo("login")}
            onAddToDraft={handleAddToDraft}
            onRemoveDraftItem={handleRemoveDraftItem}
            onConfirmOrder={handleConfirmOrder}
            onCancelOrder={handleCancelOrder}
          />
        )}

        {screen === "orders" && canManageOrders && (
          <OrdersPage
            user={user}
            users={users}
            orders={orders}
            products={products}
            categories={categories}
            draftItems={draftItems}
            targetClient={targetClient}
            onTargetClientChange={handleTargetClientChange}
            onBack={handleBack}
            onSelectProduct={handleSelectProduct}
            onRemoveDraftItem={handleRemoveDraftItem}
            onConfirmOrder={handleConfirmOrder}
            onCancelOrder={handleCancelOrder}
            onDeleteOrder={handleDeleteOrder}
            onDeleteItem={handleDeleteOrderItem}
            onChangeDate={handleChangeOrderDate}
          />
        )}
      </main>
    </div>
  );
}
