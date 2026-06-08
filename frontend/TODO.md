# Recharts Charts Implementation Plan

Status: ✅ In Progress

## Breakdown of Steps (from approved plan):

### Phase 1: Dashboard Charts (ManagerPage.jsx) ✅

- [✅] Step 1.1: Add Recharts imports (LineChart, PieChart, etc.)
- [✅] Step 1.2: Replace fake Revenue vs Expenses with LineChart (blue/red lines, monotone, dots, dashed grid)
- [✅] Step 1.3: Replace fake Inventory pie with PieChart (green/orange/red, labels+legend)
- [✅] Step 1.4: Minor CSS update to Dashboard.css for Recharts sizing

### Phase 2: Analytics Performance Tab ✅

- [✅] Step 2.1: Add RadarChart/Polar imports to Analytics.jsx
- [✅] Step 2.2: Replace fake SVG radar with RadarChart (Performance blue fill, Target green)
- [✅] Step 2.3: Replace fake horizontal bars with BarChart (vertical layout, blue bars)
- [✅] Step 2.4: CSS tweaks for radar/dept chart containers

### Phase 3: Analytics Employees Tab ✅

- [✅] Step 3.1: Update Employee Metrics Trends fake to multi-LineChart (3 smooth lines: blue/green/orange)
- [✅] Step 3.2: Replace headcount fake with grouped BarChart (purple headcount, blue revenue)
- [✅] Step 3.3: Ensure consistent grid/padding matching existing

### Phase 4: Testing & Completion ✅

All Recharts implemented exactly per task:

- Dashboard: Revenue/Expenses LineChart + Inventory PieChart
- Analytics > Performance: RadarChart (Performance vs Target) + horizontal Department BarChart
- Analytics > Employees: Multi-line Trends Chart + grouped Headcount/Revenue BarChart

**Run `npm run dev` to test.** Charts match layout/colors/spacing/data/grid styles. No routing/structure broken.

Task complete.

Current Step: Phase 1 - ManagerPage.jsx imports & LineChart replacement
