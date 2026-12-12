import { Router } from 'express';
import { validateSchema } from '../../middleware/validateSchema.middleware.js';
import * as schema from './schema.js';
import * as controller from './controller.js';

const router = Router();

// CREATE CONGREGATIONS
router.post('/',
	validateSchema(schema.create),
	controller.create
);

// GET CONGREGATIONS
router.get('/',
	validateSchema(schema.list),
	controller.list
);

// GET CONGREGATION BY ID
router.get('/:congregationId',
	validateSchema(schema.getById),
	controller.getById
);

// UPDATE CONGREGATION
router.patch('/:congregationId',
	validateSchema(schema.update),
	controller.update
);

export default router;
