import { useEffect, useState } from "react";
import axios from "axios";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import './App.css';

ChartJS.register(ArcElement, Tooltip, Legend);

const API_URL = "http://localhost:5000/api/entries";

function App() {
  const [text, setText] = useState("");
  const [mood, setMood] = useState("🙂");
  const [entries, setEntries] = useState([]);
  const [editId, setEditId] = useState(null);
  const [filterMood, setFilterMood] = useState("All");
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState([]);

  const fetchEntries = async () => {
    const params = {};
    if (filterMood && filterMood !== "All") params.mood = filterMood;
    if (search) params.q = search;

    const res = await axios.get(API_URL, { params });
    setEntries(res.data);
  };

  const fetchStats = async () => {
    const res = await axios.get(`${API_URL}/stats`);
    setStats(res.data);
  };

  useEffect(() => {
    fetchEntries();
    fetchStats();
  }, [filterMood, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      await axios.put(`${API_URL}/${editId}`, { text, mood });
      setEditId(null);
    } else {
      await axios.post(API_URL, { text, mood });
    }
    setText("");
    fetchEntries();
    fetchStats();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this entry?")) return;
    await axios.delete(`${API_URL}/${id}`);
    fetchEntries();
    fetchStats();
  };

  const handleEdit = (entry) => {
    setEditId(entry._id);
    setText(entry.text);
    setMood(entry.mood);
  };

  const chartData = {
    labels: stats.map(s => s._id),
    datasets: [
      {
        label: 'Mood Count',
        data: stats.map(s => s.count),
        backgroundColor: ['#4caf50', '#ff9800', '#2196f3', '#e91e63', '#9c27b0', '#ffc107'],
      },
    ],
  };

  return (
    <div className="container">
      <h1>🌈 Mood Journal Analytics</h1>

      <form onSubmit={handleSubmit} className="form">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind?"
          required
        />
        <select value={mood} onChange={(e) => setMood(e.target.value)}>
          <option>🙂</option>
          <option>😐</option>
          <option>🙁</option>
          <option>🤩</option>
          <option>😡</option>
        </select>
        <button type="submit">{editId ? "Update" : "Add"}</button>
      </form>

      <div className="filters">
        <input
          placeholder="🔍 Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filterMood} onChange={(e) => setFilterMood(e.target.value)}>
          <option>All</option>
          <option>🙂</option>
          <option>😐</option>
          <option>🙁</option>
          <option>🤩</option>
          <option>😡</option>
        </select>
      </div>

      <h2>📊 Mood Stats</h2>
      <div className="chart-box">
        {stats.length ? <Pie data={chartData} /> : <p>No data yet.</p>}
      </div>

      <h2>📝 Your Entries</h2>
      <ul>
        {entries.map((e) => (
          <li key={e._id}>
            <p>{e.mood} {e.text}</p>
            <small>{new Date(e.date).toLocaleString()}</small><br />
            <button onClick={() => handleEdit(e)}>Edit</button>
            <button onClick={() => handleDelete(e._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
