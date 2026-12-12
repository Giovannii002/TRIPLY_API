import * as model from './model.js';

// Deja que el catálogo asigne el estado activo inicial.
export const create = ({ name }) => model.insert({ name });

// Limita la selección a congregaciones activas.
export const listActive = () => model.findByStatus(true);

// Conserva el acceso por ID para poder reactivar una congregación.
export const getById = id => model.findById(id);

// Aplica solo los cambios solicitados sin reemplazar el registro.
export const update = (id, changes) => model.update(id, changes);
