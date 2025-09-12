import express from "express";
import { swaggerUi, swaggerSpec } from "../../api/configs/swagger.config.js";

const router = express.Router();

router.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
router.get('/', (req, res) => {
    res.redirect('/swagger');
});

export default router;