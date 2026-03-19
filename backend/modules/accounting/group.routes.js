const express = require('express');
const router = express.Router();
const groupController = require('./group.controller');

router.post('/', groupController.createGroup);
router.get('/:companyId', groupController.getGroups);
router.post('/seed/:companyId', groupController.seedGroups);

module.exports = router;
