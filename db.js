const db = {
  async add(flight) {
    flight.id = Date.now();
    flight.createdAt = new Date().toISOString();
    flight.updatedAt = new Date().toISOString();
    return localforage.setItem(flight.id.toString(), flight);
  },
  async update(id, data) {
    const f = await localforage.getItem(id.toString());
    Object.assign(f, data);
    f.updatedAt = new Date().toISOString();
    return localforage.setItem(id.toString(), f);
  },
  async all() {
    const items = [];
    await localforage.iterate((v) => items.push(v));
    return items.sort((a,b) => new Date(a.date) - new Date(b.date));
  },
  async get(id) {
    return localforage.getItem(id.toString());
  },
  async remove(id) {
    return localforage.removeItem(id.toString());
  }
};