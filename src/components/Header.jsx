export default function Header({ companyName, user, canManageOrders, navigateTo, onLogout }) {
  return (
    <header className="app-header">
      <div className="brand" onClick={() => navigateTo("catalog")}>
        <img src="/logo.png" alt="Логотип" />
        <div>
          <div className="brand-title">{companyName}</div>
          <div className="brand-subtitle">Система оформления заказов</div>
        </div>
      </div>

      <div className="header-actions">
        {canManageOrders && (
          <button className="btn" onClick={() => navigateTo("orders")}>
            Заказы
          </button>
        )}

        {user ? (
          <>
            <div className="user-badge">
              <div className="user-fio">{user.full_name}</div>
              <div className="user-role">{user.role_name}</div>
            </div>
            <button className="btn" onClick={onLogout}>
              Выйти
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={() => navigateTo("login")}>
            Войти
          </button>
        )}
      </div>
    </header>
  );
}
