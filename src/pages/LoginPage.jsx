export default function LoginPage({ loginInput, setLoginInput, onSubmit, onBack }) {
  return (
    <div className="panel login-box">
      <div className="page-bar">
        <h1>Авторизация</h1>
        <button className="btn" onClick={onBack}>
          ← Назад
        </button>
      </div>

      <form onSubmit={onSubmit}>
        <label htmlFor="login-input">
          <strong>Логин пользователя:</strong>
        </label>
        <input
          id="login-input"
          className="input"
          value={loginInput}
          onChange={(event) => setLoginInput(event.target.value)}
          placeholder="Например: client1, manager1, admin1"
        />
        <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 12 }}>
          Войти
        </button>
      </form>
    </div>
  );
}
