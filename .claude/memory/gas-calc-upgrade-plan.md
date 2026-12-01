---
name: gas-calc-upgrade-plan
description: Backend logic optimization and frontend interactivity enhancement plan
metadata:
  type: project
---

**Goal**: Upgrade the Seoul Gas Calculator with better accuracy, performance, and user interface interactivity.

**1. Backend Enhancements**
- `weather_tracker.py`:
  - **Caching**: Currently uses an in-memory dictionary. While functional, it's ephemeral. Will wrap the cache to check TTL and implement basic error logging for API calls.
  - **Fallback Logic**: Improve fallback series to be more representative of seasonal trends, reducing sudden spikes in estimated costs.
- `ml_model.py`:
  - **Inertia Modelling**: Improve the slab-heating model (`_setpoint_factor`) for better responsiveness to modern boiler control behaviors.

**2. Frontend Enhancements**
- `app.js` & `index.html`:
  - **Graph Interactivity**: Implement basic hover/tooltip functionality on the SVG charts (using native SVG handlers, keeping it dependency-free).
  - **Responsive Layout**: Ensure the grid system is more robust for tablets and smartphones.
  - **Animations**: Add subtle transitions when UI states change to provide immediate feedback.
- **UI Design System**:
  - Leverage taste-skill components for a more refined look while maintaining original functionality.

**3. Execution Plan**
- **Step 1**: Backup existing working files in `C:/Claude/Seoul-Gas-Calculator-redesigned/`.
- **Step 2**: Implement backend caching and logic improvements.
- **Step 3**: Update `app.js` for enhanced chart interactivity and responsiveness.
- **Step 4**: Verify and re-test with the browser.
- **Step 5**: If any breakage occurs, rollback using backups.
