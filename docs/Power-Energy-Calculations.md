# Power & Energy Calculations (Hourly Table)

This document explains how **PowerSense Frontend** calculates **Peak Power**, **Energy Consumed**, and **Average Power** in the hourly table on the Data Visualisation page.

Implementation file: `src/Components/Table/TablePowerData.jsx`

---

## 1. Data source

| Item | Detail |
|------|--------|
| **API** | `GET /sensor/data/{tableName}?date=YYYY-MM-DD` |
| **Hook** | `useSensorSocket` loads history + live socket updates |
| **Typical interval** | ~**5 seconds** between readings |
| **Fields used** | `current` (Amperes), `timestamp` |

Each API row looks like:

```json
{
  "id": 12345,
  "current": 10.5,
  "timestamp": "2026-06-30 09:00:05",
  "power": null,
  "adc": 512,
  "is_shot": 0
}
```

> **Note:** Power is **calculated from `current`** in the table (not taken directly from the `power` field).

---

## 2. Constants (configurable in code)

| Constant | Value | Meaning |
|----------|-------|---------|
| `VOLTAGE` | **220 V** | Single-phase supply voltage |
| `POWER_FACTOR` | **0.9** | Power factor (dimensionless) |
| `DEFAULT_SAMPLE_INTERVAL_SEC` | **5 s** | Used when only one reading exists in an hour |
| `MAX_SAMPLE_INTERVAL_SEC` | **120 s** | Gaps larger than this are ignored (bad/missing data) |

---

## 3. Unit reference

| Quantity | Symbol | Unit | Formula in app |
|----------|--------|------|----------------|
| Current | I | **A** (Amperes) | From API `current` |
| Voltage | V | **V** (Volts) | 220 (constant) |
| Power factor | PF | — | 0.9 (constant) |
| Instantaneous power | P | **kW** (kilowatts) | `(V × I × PF) / 1000` |
| Time | Δt | **hours** | `Δt_seconds / 3600` |
| Energy | E | **kWh** (kilowatt-hours) | `P × Δt` |
| Duration | — | **minutes** | `(last_time − first_time) / 60` |

### Unit check (dimensional analysis)

```
P [kW] = V [V] × I [A] × PF / 1000   →  (V·A) / 1000 = W / 1000 = kW  ✓

E [kWh] = P [kW] × Δt [h]            →  kW·h = kWh  ✓

Average power [kW] = E [kWh] / duration [h]  →  kWh / h = kW  ✓
```

---

## 4. Instantaneous power (each reading)

**Single-phase formula:**

```
P (kW) = (220 × I × 0.9) / 1000
       = 0.198 × I
```

### Example

| Current (A) | Calculation | Power (kW) |
|-------------|-------------|------------|
| 10 A | (220 × 10 × 0.9) / 1000 | **1.98** |
| 12 A | (220 × 12 × 0.9) / 1000 | **2.38** |
| 8 A  | (220 × 8 × 0.9) / 1000  | **1.58** |

---

## 5. Hourly grouping

All readings for the selected date are grouped by **clock hour** using `timestamp.getHours()`:

- Hour **9** → 09:00:00 – 09:59:59
- Hour **10** → 10:00:00 – 10:59:59

Within each hour, readings are sorted oldest → newest.

**Duration Per Hour** column shows: `first_reading_time – last_reading_time`  
(e.g. `09:00:00 - 09:45:30`)

---

## 6. Peak power (kW)

**Definition:** Maximum instantaneous power among all readings in that hour.

```
Peak Power = max( P₁, P₂, P₃, … Pₙ )
```

### Example (same hour)

| Time | Current (A) | Power (kW) |
|------|-------------|------------|
| 09:00:00 | 10 | 1.98 |
| 09:00:05 | 12 | **2.38** ← peak |
| 09:00:10 | 8  | 1.58 |

**Peak Power = 2.38 kW**

---

## 7. Energy consumed (kWh)

Energy is the **sum of power × time** for each interval between consecutive readings.

### Case A — Multiple readings (normal, ~5 s API interval)

For each pair of consecutive readings `(i → i+1)`:

```
Δt (hours) = (timestamp[i+1] − timestamp[i]) in seconds / 3600

Energy slice = P(i) × Δt
```

```
Total Energy (kWh) = Σ [ P(i) × Δt(i → i+1) ]
```

**Important:** The power at reading `i` is assumed constant until reading `i+1` (rectangular / forward-Euler integration).

Intervals where `Δt ≤ 0` or `Δt > 120 s` are skipped.

### Case B — Single reading in an hour

If only one sample exists, energy uses the default **5 second** window:

```
Energy = P × (5 / 3600) kWh
Duration = 5 / 60 = 0.083 min
```

### Worked example (3 readings, 5 s apart)

Readings at **09:00:00**, **09:00:05**, **09:00:10**:

| Interval | Current | P (kW) | Δt (s) | Δt (h) | Energy slice (kWh) |
|----------|---------|--------|--------|--------|---------------------|
| 09:00:00 → 09:00:05 | 10 A | 1.98 | 5 | 0.001389 | 1.98 × 0.001389 = **0.00275** |
| 09:00:05 → 09:00:10 | 12 A | 2.38 | 5 | 0.001389 | 2.38 × 0.001389 = **0.00330** |

```
Total Energy = 0.00275 + 0.00330 = 0.00605 kWh
```

### Worked example (1 hour of stable 10 A, every 5 s)

- Samples per hour ≈ 3600 / 5 = **720**
- P = 1.98 kW each sample
- Energy per slice = 1.98 × (5/3600) = 0.00275 kWh
- Total ≈ 720 × 0.00275 ≈ **1.98 kWh**

This matches intuition: **~1.98 kW for 1 hour ≈ 1.98 kWh**.

---

## 8. Average power (kW)

**Definition:** Total energy divided by the **actual time span** of data in that hour.

```
Duration (minutes) = (last_timestamp − first_timestamp) / 60
Duration (hours)   = Duration (minutes) / 60

Average Power (kW) = Total Energy (kWh) / Duration (hours)
```

If duration is zero, average falls back to instantaneous power of the single reading.

### Example (continuing 3-reading case)

```
First:  09:00:00
Last:   09:00:10
Duration = 10 s = 10/60 = 0.167 min = 0.00278 h

Total Energy = 0.00605 kWh

Average Power = 0.00605 / 0.00278 = 2.18 kW
```

Check (time-weighted mean of 1.98 kW for 5s and 2.38 kW for 5s):

```
(1.98×5 + 2.38×5) / 10 = 2.18 kW  ✓
```

---

## 9. Duration (minutes) column

| Scenario | Duration shown |
|----------|----------------|
| Multiple readings | `(last_time − first_time)` in minutes |
| Single reading | **0.08 min** (5 seconds default) |
| Same first/last time | **0.08 min** fallback |

---

## 10. Table columns summary

| UI Column | Code field | Unit | How calculated |
|-----------|------------|------|----------------|
| Duration Per Hour | `time` | clock time | First – last reading in hour |
| Average Power | `avgPower` | **kW** | Energy ÷ duration (hours) |
| Peak Power | `peakPower` | **kW** | max(instantaneous power) |
| Energy Consumed | `energyKWh` | **kWh** | Σ P × Δt |
| Duration (Min) | `duration` | **min** | Actual span of readings |

---

## 11. Verifying 5-second API sampling

To confirm your API sends data every ~5 seconds:

1. Open Data Visualisation page for a machine.
2. Pick a date with continuous data.
3. In browser DevTools → Network, inspect `sensor/data/{tableName}?date=...`.
4. Sort rows by `timestamp` and compute differences.

Expected:

```
09:00:00
09:00:05   → +5 s
09:00:10   → +5 s
09:00:15   → +5 s
```

The app **uses actual timestamp gaps** when they are between 0 and 120 seconds. If the API is exactly 5 s, each interval contributes:

```
Energy per sample ≈ P(kW) × (5/3600) kWh
```

If gaps vary (4 s, 6 s, 5 s), the real gaps are used automatically.

---

## 12. Edge cases & limits

| Case | Behaviour |
|------|-----------|
| Missing `timestamp` | Row skipped |
| Gap > 120 s between readings | Interval skipped (not counted in energy) |
| Only 1 reading in hour | 5 s default interval for energy |
| `current = 0` | Power = 0, no energy added |
| Live socket adds new points | Table recalculates when `rawData` updates |

---

## 13. Quick validation checklist

- [ ] **Current** from API is in **Amperes (A)**
- [ ] **Voltage** constant = **220 V** (single-phase)
- [ ] **Power factor** = **0.9**
- [ ] **Power** displayed in **kW**
- [ ] **Energy** displayed in **kWh**
- [ ] **Duration** displayed in **minutes**
- [ ] API interval ≈ **5 seconds** (verify with timestamps)
- [ ] Peak ≥ Average (for same hour, when all P > 0)

---

## 14. Related components (different formulas)

| Component | Formula today | Notes |
|-----------|---------------|-------|
| **TablePowerData** | `220 × I × 0.9 / 1000` | Documented here |
| **PeakPowerGraph** | `√3 × 440 × I × 0.8 / 1000` | 3-phase chart — **not aligned** with table |

If table and peak graph must match, update `PeakPowerGraph.jsx` to use the same 220 V / 0.9 PF single-phase formula.

---

## 15. Code reference

```javascript
// Instantaneous power (kW)
const calcPowerKW = (current) =>
  (220 * Number(current || 0) * 0.9) / 1000;

// Energy slice between two readings
totalEnergyKWh += powerKW * (deltaSec / 3600);

// Average power for the hour
avgPowerKW = totalEnergyKWh / durationHours;

// Peak power for the hour
peakPowerKW = Math.max(...powers);
```

---

*Last updated: June 2026 — matches `TablePowerData.jsx` implementation.*
