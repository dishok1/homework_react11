import React, { useState, useEffect, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import ToDoList from "./ToDoList";
import Select from "./Select";
import "./ToDoStyle.css";

const API_URL = "http://localhost:3030/todos";

function ToDo() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    completed: false,
  });
  const [editingId, setEditingId] = useState(null);

  
  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Server Error");
        return res.json();
      })
      .then((data) => {
        setTodos(data);
        setIsLoading(false);
      })
      .catch(() => {
        
        navigate("/error-page");
      });
  }, [navigate]);

  const openAddForm = useCallback(() => {
    setEditingId(null);
    setFormData({ name: "", description: "", completed: false });
    setShowForm(true);
  }, []);

  const openEditForm = useCallback((todoId) => {
    setIsProcessing(true);
    fetch(`${API_URL}/${todoId}`)
      .then((res) => {
       
        if (res.status === 404) {
           navigate("/not-found-page");
           return;
        }
        if (!res.ok) throw new Error("Server Error");
        return res.json();
      })
      .then((data) => {
        if (data) {
            setEditingId(todoId);
            setFormData({
              name: data.name,
              description: data.description,
              completed: data.completed,
            });
            setShowForm(true);
        }
      })
      .catch((err) => {
        
        if (err.message !== "Failed to fetch") navigate("/error-page");
      })
      .finally(() => setIsProcessing(false));
  }, [navigate]);

  useEffect(() => {
    if (id && id !== "new") {
      openEditForm(id);
    } else if (id === "new") {
      openAddForm();
    } else {
      setShowForm(false);
      setEditingId(null);
    }
  }, [id, openAddForm, openEditForm]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Save Error");

      const savedTodo = await res.json();

      if (editingId) {
        setTodos(prev => prev.map((t) => (t.id === editingId ? savedTodo : t)));
      } else {
        setTodos(prev => [...prev, savedTodo]);
      }

      navigate("/todo-list");
    } catch (err) {
      navigate("/error-page"); 
    } finally {
      setIsProcessing(false);
    }
  };

  const removeTodo = (id) => {
    if (!window.confirm("Видалити це завдання?")) return;
    setIsProcessing(true);
    fetch(`${API_URL}/${id}`, { method: "DELETE" })
      .then((res) => {
        if (!res.ok) throw new Error("Delete Error");
        setTodos(prev => prev.filter((t) => t.id !== id));
      })
      .catch(() => navigate("/error-page")) // РЕДІРЕКТ ПРИ ПОМИЛЦІ ВИДАЛЕННЯ
      .finally(() => setIsProcessing(false));
  };

  const filteredTodos = todos.filter((t) =>
    filter === "active" ? !t.completed : filter === "completed" ? t.completed : true
  );

  if (isLoading) return <div className="loader">Завантаження...</div>;

  return (
    <div className="todo-container">
      {showForm && (
        <div className="modal">
          <form className="todo-form" onSubmit={handleSubmit}>
            <h3>{editingId ? "Редагувати" : "Додати"} Todo</h3>
            <input
              placeholder="Назва"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              disabled={isProcessing}
            />
            <textarea
              placeholder="Опис"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isProcessing}
            />
            <label>
              Виконано:
              <input
                type="checkbox"
                checked={formData.completed}
                onChange={(e) => setFormData({ ...formData, completed: e.target.checked })}
                disabled={isProcessing}
              />
            </label>
            <div className="form-buttons">
              <button type="submit" className="save-btn" disabled={isProcessing}>
                {isProcessing ? "Збереження..." : "Зберегти"}
              </button>
              <Link to="/todo-list" className="cancel-btn">Скасувати</Link>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <>
          <Link to="/todo-list/new" className="add-btn-link">Додати todo</Link>
          {todos.length === 0 ? (
            <div className="empty-state"><p>У вас ще немає завдань.</p></div>
          ) : (
            <>
              <Select value={filter} onChange={setFilter} />
              <h2>Всього: {filteredTodos.length}</h2>
              <ToDoList todos={filteredTodos} onRemove={removeTodo} />
            </>
          )}
        </>
      )}
    </div>
  );
}

export default ToDo;
