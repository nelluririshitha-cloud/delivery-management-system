import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:8080/delivery";

function App() {
  const [deliveries, setDeliveries] = useState([]);
  console.log(deliveries);
  const [form, setForm] = useState({
    customerName: "",
    address: "",
    product: "",
    expectedDate: ""
  });

  const fetchData = async () => {
    const res = await axios.get(API + "/all");
    setDeliveries(res.data);
  };

  useEffect(() => {
    fetchData();
  }, []);
const handleChange = (e) => {
  setForm({
    ...form,
    [e.target.name]: e.target.value
  });
};

  const addDelivery = async () => {
    await axios.post(API + "/add", form);
    fetchData();
  };

  const updateStatus = async (id) => {
    await axios.put(API + "/next/" + id);
    fetchData();
  };

  const deleteDelivery = async (id) => {
    await axios.delete(API + "/delete/" + id);
    fetchData();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>🚚 Delivery Management System</h1>
      <input
  name="customerName"
  placeholder="Name"
  value={form.customerName}
  onChange={handleChange}
/>

<input
  name="product"
  placeholder="Product"
  value={form.product}
  onChange={handleChange}
/>

<input
  type="date"
  name="expectedDate"
  value={form.expectedDate}
  onChange={handleChange}
/>
      <br /><br />
      <button onClick={addDelivery}>Add Delivery</button>

      <hr />

      <table border="1">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Product</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {deliveries.map((d) => (
         <tr key={d.id}>
  <td>{d.id}</td>
  <td>{d.customerName}</td>
  <td>{d.product}</td>
  <td>{d.status}</td>
  <td>{d.expectedDate}</td>
  <td>
    <button onClick={() => updateStatus(d.id)}>Next</button>
    <button onClick={() => deleteDelivery(d.id)}>Delete</button>
  </td>
</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;