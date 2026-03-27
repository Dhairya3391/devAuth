import { Request, Response, Router } from "express";

const router = Router();

/**
 * Test route to demonstrate rate limiting
 * GET /api/test/rate-limit
 */
router.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Rate limiting test endpoint",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Test route to demonstrate rate limiting with different limits
 * GET /api/test/rate-limit/high
 */
router.get("/high", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "High rate limit test endpoint",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Test route to demonstrate rate limiting with different limits
 * GET /api/test/rate-limit/low
 */
router.get("/low", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Low rate limit test endpoint",
    timestamp: new Date().toISOString(),
  });
});

export default router;
