import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Style from "./Login.module.scss";

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      
      const userRes = await fetch("http://localhost:3030/user");
      const validUser = await userRes.json();
      
      if (email === validUser.email && name === validUser.name) {
        
        await fetch("http://localhost:3030/auth", {
          method: "PATCH", 
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isLogged: true }),
        });

        
        onLogin(true);
        navigate("/");
      } else {
        setError("Невірне ім'я або пошта!");
      }
    } catch (err) {
      setError("Помилка з'єднання з сервером");
    }
  };

  return (
    <div className={Style.loginPage}>
      <form onSubmit={handleSubmit} className={Style.loginForm}>
        <h1>Вхід в систему</h1>
        {error && <p className={Style.errorMessage}>{error}</p>}
        
        <input 
          type="text" 
          placeholder="Ваше ім'я" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          required 
        />
        
        <input 
          type="email" 
          placeholder="Електронна пошта" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required 
        />
        
        <button type="submit">Увійти</button>
      </form>
    </div>
  );
};

export default Login;
