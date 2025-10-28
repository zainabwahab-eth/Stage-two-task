# 🌍 Exchange Rate API — Stage Two Task

This project is a Node.js and Express-based API that provides information about countries, including their names, populations, GDP, and exchange rates.  
It also supports refreshing data, searching, deleting, and generating summary images dynamically.

---

## 🚀 Tech Stack

- **Node.js** + **Express**
- **Prisma ORM**
- **MySQL (Aiven Cloud)**
- **Canvas** (for image generation)

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/zainabwahab-eth/Stage-two-task
cd Stage-two-task
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Setup Environment Variables

Create a `.env` file in the root directory and add your database connection string:

```env
DATABASE_URL="mysql://<user>:<password>@<host>:<port>/<database>?ssl-mode=REQUIRED"
PORT=3000
```

### 4️⃣ Run Prisma Migrations

```bash
npx prisma migrate dev --name init
```

(Optional) To view your database tables:

```bash
npx prisma studio
```

### 5️⃣ Start the Server

```bash
npm run dev
```

The server will run at:

```
http://localhost:3000
```

---

## 📖 API Endpoints

### 1️⃣ **POST /countries/refresh**

Fetches country and exachange rate data from external APIs, updates the database, and saves each country record with its details.

**Responses:**

- ✅ 200: Countries refreshed successfully
- ⚠️ 500: Error fetching or storing countries

---

### 2️⃣ **GET /countries**

Fetch all countries stored in the database and also accept filters and sort

**Responses:**

- ✅ 200: Returns an array of countries
- ⚠️ 404: No countries found

---

### 3️⃣ **GET /countries/:name**

Fetch details for a single country by name.

**Example:**  
`GET /countries/Nigeria`

**Responses:**

- ✅ 200: Returns country data
- ⚠️ 404: Country not found
- ⚠️ 400: Invalid or empty name

---

### 4️⃣ **DELETE /countries/:name**

Delete a country record from the database using its name.

**Example:**  
`DELETE /countries/Nigeria`

**Responses:**

- ✅ 204: Country deleted successfully
- ⚠️ 404: Country not found

---

### 5️⃣ **GET /status**

Shows total countries stored and the last refresh timestamp.

**Response Example:**

```json
{
  "totalCountries": 195,
  "lastRefreshedAt": "2025-10-26T15:45:00.000Z"
}
```

---

### 6️⃣ **GET /countries/image**

Generates and serves a summary image showing:

- Total countries stored
- Last refresh date

The image is dynamically created using **Canvas**.

**Response:**  
Returns a `.png` image in the browser.

---

## 🧠 Key Features

- ✅ Real-time country data refresh
- ✅ Case-insensitive country search
- ✅ Database-driven stats
- ✅ Dynamic image generation
- ✅ Structured error handling

---

## 🧩 Project Structure

```
Stage-two-task/
│
├── cache
│   └── summary.png
│
├── controller/
│   └── countriesController.js
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── route/
│   └── countryRoutes.js
│
├── utils/
│   └── image.js
│
├── app.js
├── server.js
├── package.json
└── .env
```

---

## 🧾 Example Response

**GET /countries/Nigeria**

```json
{
  "message": "Country 'Nigeria' retrieved successfully.",
  "data": {
    "id": 1,
    "name": "Nigeria",
    "capital": "Abuja",
    "region": "Africa",
    "population": 206139589,
    "currency_code": "NGN",
    "exchange_rate": 1500.45,
    "estimated_gdp": 440.0,
    "flag_url": "https://flagcdn.com/ng.svg"
  }
}
```

---

## 🧑‍💻 Developer Notes

- Run the `/countries/refresh` route first to populate your database.
- Make sure your database connection string in `.env` is **valid and accessible**.
- You can modify the image colors, fonts, and layout in the `/countries/image` route using the Canvas API.

---

## 🪪 Author

**Zainab Wahab**  
Backend Developer | UI/UX Designer | Software Engineer  
🌐 [LinkedIn](https://www.linkedin.com/in/zainab-wahab-8280ba326) • 🐦 [Twitter](https://x.com/zaynab_eth)
