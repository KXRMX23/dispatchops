declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: "ADMIN" | "DISPATCHER" | "DRIVER";
      };
    }
  }
}

export {};