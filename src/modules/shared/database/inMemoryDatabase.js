const store = new Map();

export function getCollection(collectionName) {
  if (!store.has(collectionName)) {
    store.set(collectionName, []);
  }

  return store.get(collectionName);
}

export function resetDatabase() {
  store.clear();
}


