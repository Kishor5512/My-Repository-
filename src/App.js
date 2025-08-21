import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import "./index.css";
import "./App.css";

const cropDataCSV = "/realistic_crops_with_images.csv";

function App() {
  const [crops, setCrops] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    fetch(cropDataCSV)
      .then((res) => res.text())
      .then((data) => {
        const workbook = XLSX.read(data, { type: "string" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const structured = [];
        jsonData.forEach((row) => {
          const existingCrop = structured.find((c) => c.name === row.name);
          if (existingCrop) {
            if (row.nutrient) existingCrop.nutrients.push({ name: row.nutrient, amount: row.amount });
            if (row.disease) existingCrop.diseases.push({
              name: row.disease,
              symptoms: row.symptoms,
              prevention: row.prevention,
              image: row.disease_image || ""
            });
          } else {
            structured.push({
              id: structured.length + 1,
              name: row.name,
              image: row.image || "",
              nutrients: row.nutrient ? [{ name: row.nutrient, amount: row.amount }] : [],
              diseases: row.disease ? [{
                name: row.disease,
                symptoms: row.symptoms,
                prevention: row.prevention,
                image: row.disease_image || ""
              }] : []
            });
          }
        });
        setCrops(structured);
      });
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleCropSelect = (crop) => {
    setSelectedCrop(crop);
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const filteredCrops = crops.filter((crop) =>
    crop.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen p-6 bg-white text-black dark:bg-gray-900 dark:text-white flex items-center justify-center">
      <div className="w-full max-w-4xl text-center">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <h1 className="text-3xl font-bold">🌾 Farmer's Friend</h1>
          <button
            onClick={toggleDarkMode}
            className="px-4 py-2 bg-green-600 text-white rounded-md shadow hover:bg-green-700"
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        {!selectedCrop && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <label htmlFor="cropSearch" className="block text-lg font-medium mb-2">
              Search for Crop
            </label>
            <input
              id="cropSearch"
              type="text"
              placeholder="Search crops..."
              className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-green-300 dark:bg-gray-700 dark:border-gray-600"
              value={searchTerm}
              onChange={handleSearchChange}
            />
            <ul>
              {filteredCrops.length > 0 ? (
                filteredCrops.map((crop) => (
                  <li
                    key={crop.id}
                    onClick={() => handleCropSelect(crop)}
                    className="cursor-pointer p-2 rounded hover:bg-green-100 dark:hover:bg-gray-700"
                  >
                    {crop.name}
                  </li>
                ))
              ) : (
                <li>No results found</li>
              )}
            </ul>
          </div>
        )}

        {selectedCrop && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <img
              src={selectedCrop.image}
              alt={selectedCrop.name}
              className="w-full rounded-lg mb-4"
            />
            <h2 className="text-2xl font-bold mb-4">{selectedCrop.name}</h2>

            <h3 className="text-xl font-semibold mb-2">Nutritional Requirements</h3>
            <div className="space-y-2 mb-6">
              {selectedCrop.nutrients.map((n, i) => (
                <div key={i} className="flex justify-between">
                  <span>{n.name}</span>
                  <span className="font-medium">{n.amount}</span>
                </div>
              ))}
            </div>

            <h3 className="text-xl font-semibold mb-2">Common Diseases</h3>
            <div className="space-y-4">
              {selectedCrop.diseases.map((disease, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                  <h4 className="text-lg font-bold mb-2">{disease.name}</h4>
                  <img
                    src={disease.image}
                    alt={disease.name}
                    className="w-full h-auto rounded mb-2"
                  />
                  <p><strong>Symptoms:</strong> {disease.symptoms}</p>
                  <p><strong>Prevention:</strong> {disease.prevention}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedCrop(null)}
              className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Back to Search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
