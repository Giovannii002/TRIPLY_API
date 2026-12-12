import { Router } from 'express';
import { validateSchema } from '../../middleware/validateSchema.middleware.js';
import * as schema from './schema.js';
import * as controller from './controller.js';

const router = Router();

// CREATE PERSON
router.post('/',
	validateSchema(schema.create),
	controller.create
);

// GET PEOPLE
router.get('/',
	validateSchema(schema.list),
	controller.list
);

// GET PERSON BY ID
router.get('/:personId',
	validateSchema(schema.getById),
	controller.getById
);

// UPDATE PERSON
router.patch('/:personId',
	validateSchema(schema.update),
	controller.update
);

export default router;
