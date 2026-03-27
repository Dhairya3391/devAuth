import jwt, { SignOptions, Secret } from "jsonwebtoken";
import bcrypt from "bcrypt";

// JWT configuration
const jwtConfig = {
  secret: (process.env.JWT_SECRET || "your-super-secret-jwt-key") as Secret,
  expiresIn: process.env.JWT_EXPIRES_IN || "24h", // 24 hours by default
};

// Generate JWT token
export const generateToken = (payload: {
  userId: string;
  email: string;
  role: string;
}): string => {
  const options: SignOptions = {
    expiresIn: jwtConfig.expiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, jwtConfig.secret, options);
};

// Verify JWT token
export const verifyToken = (
  token: string,
): { userId: string; email: string; role: string } | null => {
  try {
    const decoded = jwt.verify(token, jwtConfig.secret) as {
      userId: string;
      email: string;
      role: string;
    };
    return decoded;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
};

// Hash password
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = parseInt(process.env.SALT_ROUNDS || "12");
  return await bcrypt.hash(password, saltRounds);
};

// Compare password
export const comparePassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

// Middleware to authenticate requests
export const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ error: "Invalid or expired token" });
  }

  // Add user info to request object
  req.userId = decoded.userId;
  req.userEmail = decoded.email;
  req.userRole = decoded.role;

  next();
};

// Middleware to check user role
export const requireRole = (roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
};
