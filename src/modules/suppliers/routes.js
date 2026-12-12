import { Router } from 'express';
import { validateSchema } from '../../middleware/validateSchema.middleware.js';
import * as schema from './schema.js';
import * as controller from './controller.js';

const router = Router();

// CREATE SUPPLIER
router.post('/',
	validateSchema(schema.create),
	controller.create
);

// GET SUPPLIERS
router.get('/',
	validateSchema(schema.list),
	controller.list
);

// GET SUPPLIER BY ID
router.get('/:supplierId',
	validateSchema(schema.getById),
	controller.getById
);

// UPDATE SUPPLIER
router.patch('/:supplierId',
	validateSchema(schema.update),
	controller.update
);

export default router;
