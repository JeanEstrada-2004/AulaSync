import { db } from "./db";

export async function ensureSeed() {
  try {
    await db.open();                             // abre la BD
    const table = (db as any).cache_classrooms;  // anticipo contra import viejo
    if (!table || typeof table.count !== "function") return;

    const n = await db.cache_classrooms.count();
    if (n === 0) {
      await db.cache_classrooms.bulkAdd([
        { id: "seed-5A", name: "5A", teacher_id: "seed" },
        { id: "seed-5B", name: "5B", teacher_id: "seed" },
      ]);
    }
  } catch (e) {
    console.warn("Seed omitido:", e);
  }
}
