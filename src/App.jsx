
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://mern-todo-list-wydy.onrender.com/api/tasks";

function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [tasks, setTasks] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // Get tasks from MongoDB
  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert("Cannot connect to backend. Check the server.");
    }
  }

  // Add task
  async function addTask() {
    if (!task.trim()) {
      alert("Please enter a task");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: task.trim(),
          priority,
          dueDate: dueDate || null
        })
      });

      if (!response.ok) {
        throw new Error("Unable to add task");
      }

      const newTask = await response.json();

      setTasks((previous) => [...previous, newTask]);
      setTask("");
      setPriority("Medium");
      setDueDate("");
    } catch (error) {
      console.error("Error adding task:", error);
      alert("Could not add task");
    }
  }

  // Complete or uncomplete task
  async function completeTask(id, completed) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ completed: !completed })
      });

      if (!response.ok) {
        throw new Error("Unable to update task");
      }

      const updatedTask = await response.json();

      setTasks((previous) =>
        previous.map((item) =>
          item._id === id ? updatedTask : item
        )
      );
    } catch (error) {
      console.error(error);
      alert("Could not update task");
    }
  }

  // Edit task title
  async function editTask(item) {
    const newTitle = window.prompt(
      "Edit your task:",
      item.title
    );

    if (newTitle === null || !newTitle.trim()) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${item._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: newTitle.trim()
        })
      });

      if (!response.ok) {
        throw new Error("Unable to edit task");
      }

      const updatedTask = await response.json();

      setTasks((previous) =>
        previous.map((task) =>
          task._id === item._id ? updatedTask : task
        )
      );
    } catch (error) {
      console.error(error);
      alert("Could not edit task");
    }
  }

  // Delete one task
  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete task");
      }

      setTasks((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (error) {
      console.error(error);
      alert("Could not delete task");
    }
  }

  // Clear all tasks
  async function clearTasks() {
    if (!window.confirm("Are you sure you want to delete all tasks?")) {
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to clear tasks");
      }

      setTasks([]);
    } catch (error) {
      console.error(error);
      alert("Could not clear tasks");
    }
  }

  // Search and filter tasks
  const filteredTasks = tasks.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && !item.completed) ||
      (filter === "completed" && item.completed);

    return matchesSearch && matchesFilter;
  });

  // Progress calculation
  const completedCount = tasks.filter(
    (item) => item.completed
  ).length;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="container">

      <h1>My To-Do List</h1>
      <p>Organize your daily tasks</p>

      {/* Add task section */}
      <div className="input-section">

        <input
          type="text"
          placeholder="Enter your task..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addTask();
          }}
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <button onClick={addTask}>Add Task</button>

      </div>

      {/* Search */}
      <input
        className="search-input"
        type="text"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Filters */}
      <div className="filter-section">
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("pending")}>Pending</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>

      {/* Progress bar */}
      <div className="progress-section">
        <p>Progress: {progress}%</p>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Task list */}
      <ul>
        {filteredTasks.map((item) => (

          <li key={item._id}>

            <div className="task-details">

              <span
                onClick={() =>
                  completeTask(item._id, item.completed)
                }
                className={item.completed ? "completed" : ""}
              >
                {item.completed ? "✓ " : "○ "}
                {item.title}
              </span>

              <div className="task-info">
                <span className={`priority ${item.priority || "Medium"}`}>
                  {item.priority || "Medium"}
                </span>

                {item.dueDate && (
                  <span className="due-date">
                    Due: {new Date(item.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>

            </div>

            <div className="task-actions">
              <button
                className="edit-btn"
                onClick={() => editTask(item)}
              >
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteTask(item._id)}
              >
                Delete
              </button>
            </div>

          </li>

        ))}
      </ul>

      {filteredTasks.length === 0 && (
        <p>No tasks found.</p>
      )}

      {/* Clear all */}
      {tasks.length > 0 && (
        <button className="clear-btn" onClick={clearTasks}>
          Clear All
        </button>
      )}

      {/* Task counts */}
      <p>Total Tasks: {tasks.length}</p>
      <p>Completed Tasks: {completedCount}</p>
      <p>Pending Tasks: {tasks.length - completedCount}</p>

    </div>
  );
}

export default App;
