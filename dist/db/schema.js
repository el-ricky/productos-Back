"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productos = void 0;
const sqlite_core_1 = require("drizzle-orm/sqlite-core");
exports.productos = (0, sqlite_core_1.sqliteTable)('productos', {
    id: (0, sqlite_core_1.integer)('id').primaryKey({ autoIncrement: true }),
    nombre: (0, sqlite_core_1.text)('nombre', { length: 100 }).notNull(),
    precio: (0, sqlite_core_1.real)('precio').notNull()
});
