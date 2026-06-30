# PowerSense Data Visualisation Module Context

## Project Overview

Building a PowerSense dashboard for machine monitoring and analytics.

### Technology Stack

- React.js
- Tailwind CSS
- React Router
- Axios
- React Leaflet
- React DatePicker
- Node.js Backend
- MySQL

---

# Organization Page

## API

```js
getClientById(clientId);
```

### Response

```json
{
  "success": true,
  "client": {
    "client_id": 17,
    "organization_name": "XYZ Corporation",
    "organization_type": "Manufacturing",
    "address": "Plot 12, Industrial Area, Bangalore",
    "total_machines": 4,
    "active_machines": 3,
    "inactive_machines": 1,
    "machines": [...]
  }
}
```

## Features Implemented

- Fetch organization using clientId from sessionStorage
- Display organization details
- Display machine statistics
- Display machine cards
- Search machines by:
  - machine_name
  - table_name
  - machine_id

### Empty State

```jsx
{
  filteredMachines.length === 0 && (
    <div className="col-span-3 flex justify-center items-center h-[20vh]">
      <p className="text-[1vw] text-white/70">No machines found</p>
    </div>
  );
}
```

---

# Navigation Flow

## Super Admin Dashboard

Clicking a client card:

```js
sessionStorage.setItem("clientId", client.client_id);
navigate("/organization");
```

---

## Organization Page

Clicking View button:

```js
sessionStorage.setItem("sensorID", machine.machine_id);
navigate("/data-visualisation");
```

---

# Data Visualisation Page

## Route

```js
/data-visualisation
```

### Reads

```js
const sensorID = sessionStorage.getItem("sensorID");
```

---

# Machine Details API

## Service

```js
export const getSensorInfoById = async (machineId) => {
  const response = await axios.get(`${apiURL2}/machine/by-id/${machineId}`);

  return response.data;
};
```

## Example Response

```json
{
  "success": true,
  "data": {
    "machine_id": 32,
    "machine_name": "Sperry Sound 130",
    "table_name": "DData",
    "lat": 28.7167,
    "lon": 77.8904
  }
}
```

---

# Layout Structure

## Page Layout

```txt
Navbar

Machine Name + Date Selector + Export Button

--------------------------------------------------
|                     |                           |
|      Map            |     Graph 1              |
|                     |---------------------------|
|                     |     Graph 2              |
--------------------------------------------------

--------------------------------------------------
|              Hourly Session Table              |
--------------------------------------------------
```

### Height Ratio

```txt
Top Section = 65%
Table Section = 35%
```

---

# Machine Location Component

## Props

```jsx
<MachineLocation lat={sensorData?.lat} lon={sensorData?.lon} />
```

## Notes

- Uses React Leaflet
- Uses OpenStreetMap tiles
- Marker displayed on machine coordinates

---

# Available Dates API

## Endpoint

```txt
GET
/api/sensor/data/available-dates/:tableName
```

Example:

```txt
/api/sensor/data/available-dates/DData?year=2025&month=6
```

---

## Service

```js
export const getAvailableDates = async (
  tableName,
  year = null,
  month = null,
) => {
  let url = `${apiURL2}/sensor/data/available-dates/${tableName}`;

  const params = new URLSearchParams();

  if (year) params.append("year", year);
  if (month) params.append("month", month);

  if (params.toString()) {
    url += `?${params.toString()}`;
  }

  const response = await axios.get(url);

  return response.data;
};
```

---

## Response

```json
{
  "success": true,
  "machine_id": 32,
  "machine_name": "Sperry Sound 130",
  "table_name": "DData",
  "total_dates": 25,
  "dates": ["2025-06-14", "2025-06-10", "2025-06-07"]
}
```

---

# Date Picker Logic

## Current Requirement

1. Fetch dates after machine details load.

```js
useEffect(() => {
  if (sensorData?.table_name) {
    fetchAvailableDates(sensorData.table_name);
  }
}, [sensorData]);
```

2. Sort newest first.

```js
const sortedDates = [...response.dates].sort(
  (a, b) => new Date(b) - new Date(a),
);
```

3. Auto-select latest available date.

```js
if (sortedDates.length) {
  setSelectedDate(sortedDates[0]);
}
```

4. Disable unavailable dates.

```jsx
<DatePicker includeDates={availableDates.map((date) => new Date(date))} />
```

---

# DatePicker Styling Fix

Problem:

- White input background appears.

Solution:

```jsx
<DatePicker
  className="
    bg-transparent
    text-white
    border-none
    outline-none
  "
/>
```

Additional CSS:

```css
.react-datepicker__input-container input {
  background: transparent !important;
  color: white !important;
  border: none !important;
}
```

---

# Loading States

## Map

```jsx
{
  loading ? (
    <p>Loading Map...</p>
  ) : sensorData?.lat && sensorData?.lon ? (
    <MachineLocation lat={sensorData.lat} lon={sensorData.lon} />
  ) : (
    <p>Location Data Not Available</p>
  );
}
```

---

# Pending Features

## Current Graph

Container ready.

Need API integration.

---

## Peak Power Graph

Container ready.

Need API integration.

---

## Hourly Session Log

Container ready.

Need API integration.

---

## Export Report

Button exists.

Need:

- PDF Export
- Excel Export
- CSV Export

---

# Session Storage Keys

```js
sessionStorage.setItem("clientId", client.client_id);

sessionStorage.setItem("sensorID", machine.machine_id);

sessionStorage.setItem("role", role);

sessionStorage.setItem("userID", userID);
```

---

# UI Theme

## Main Background

```css
#060D1A
```

## Card Background

```css
#132D3A80
```

## Border

```css
#2D4E61
```

## Accent

```css
#19D3F3
```

## Button Gradient

```css
linear-gradient(
  360deg,
  #276C85 100%,
  #10C2BD 100%
)
```
