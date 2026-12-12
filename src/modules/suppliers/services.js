import * as model from './model.js';

// Deja que el catálogo asigne el estado activo inicial.
export const create = data => model.insert(data);

// Aplica todos los filtros a la misma página del catálogo.
export const list = query => model.search(query);

// Incluye proveedores inactivos en la consulta individual.
export const getById = id => model.findById(id);

// Conserva la identidad al corregir el tipo o sustituir datos de contacto.
export const update = (id, changes) => model.update(id, changes);
