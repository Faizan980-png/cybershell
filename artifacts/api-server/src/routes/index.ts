import { Router, type IRouter } from "express";
import healthRouter from "./health";
import passwordRouter from "./password";
import urlScannerRouter from "./urlScanner";
import hashToolsRouter from "./hashTools";
import lookupRouter from "./lookup";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(passwordRouter);
router.use(urlScannerRouter);
router.use(hashToolsRouter);
router.use(lookupRouter);
router.use(dashboardRouter);

export default router;
