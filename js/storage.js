const ORBIT_STORAGE_KEY = "orbit_observations_v1";
const OrbitStore = {
  getAll() {
    try { return JSON.parse(localStorage.getItem(ORBIT_STORAGE_KEY) || "[]"); }
    catch { return []; }
  },
  save(record) {
    const records = this.getAll();
    records.push(record);
    localStorage.setItem(ORBIT_STORAGE_KEY, JSON.stringify(records));
    return records;
  },
  remove(id) {
    const records = this.getAll().filter(item => item.id !== id);
    localStorage.setItem(ORBIT_STORAGE_KEY, JSON.stringify(records));
    return records;
  },
  clear() { localStorage.removeItem(ORBIT_STORAGE_KEY); },
  export() {
    const payload = { project: "ORBIT", schema_version: "1.0", exported_at: new Date().toISOString(), observations: this.getAll() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "orbit-observations.json"; a.click();
    URL.revokeObjectURL(url);
  }
};