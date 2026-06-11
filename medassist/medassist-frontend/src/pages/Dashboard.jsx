import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAuthHeaders, removeToken } from "../utils/authUtils";
import "./Dashboard.css";

export default function Dashboard() {
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState("");
  const [filterUrgency, setFilterUrgency] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const navigate = useNavigate();

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/emergency", {
        headers: getAuthHeaders()
      });
      
      if (response.status === 401) {
        removeToken();
        navigate("/login");
        return;
      }
      
      const data = await response.json();
      setCases(data);
    } catch (error) {
      console.error(error);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await fetch(`http://localhost:5000/api/emergency/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      fetchCases();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteCase = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/emergency/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      fetchCases();
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate("/login");
  };

  // Filtering logic
  const filteredCases = cases.filter((item) => {
    const matchesSearch =
      item.symptoms?.toLowerCase().includes(search.toLowerCase());

    const matchesUrgency =
      filterUrgency === "All" || item.urgency === filterUrgency;

    const matchesStatus =
      filterStatus === "All" || item.status === filterStatus;

    return matchesSearch && matchesUrgency && matchesStatus;
  });

  return (
    <div className="dashboard-wrapper">

      {/* Sidebar */}
      <div className="sidebar">
        <h2>MedAssist</h2>
        <ul>
          <li className="active">Dashboard</li>
          <li>Cases</li>
          <li>Analytics</li>
          <li onClick={handleLogout}>Logout</li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">

        {/* Header */}
        <div className="dashboard-header">
          <h1>Doctor Dashboard</h1>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* Filters */}
        <div className="filters">
          <input
            type="text"
            placeholder="Search symptoms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select onChange={(e) => setFilterUrgency(e.target.value)}>
            <option value="All">All Urgency</option>
            <option value="Emergency">Emergency</option>
            <option value="Moderate">Moderate</option>
            <option value="Mild">Mild</option>
          </select>

          <select onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Table */}
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Symptoms</th>
                <th>Pain</th>
                <th>Age</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Actions</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredCases.map((item) => (
                <tr key={item._id}>
                  <td>{item.symptoms}</td>
                  <td>{item.painLevel}</td>
                  <td>{item.age}</td>

                  <td>
                    <span className={`badge ${item.urgency?.toLowerCase()}`}>
                      {item.urgency}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`badge status-${(item.status || "Pending")
                        .replace(" ", "-")}`}
                    >
                      {item.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <select
                      onChange={(e) =>
                        updateStatus(item._id, e.target.value)
                      }
                    >
                      <option>Update</option>
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                    </select>

                    <button
                      className="delete-btn"
                      onClick={() => deleteCase(item._id)}
                    >
                      Delete
                    </button>
                  </td>

                  <td>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}




