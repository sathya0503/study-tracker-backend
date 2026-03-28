export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const errors = {
  UNAUTHORIZED: new AppError(401, "Unauthorized"),
  INVALID_USERNAME: new AppError(400, "Invalid username"),
  USER_NOT_FOUND: new AppError(404, "User not found"),
  INVALID_REQUEST: new AppError(400, "Invalid request"),
  NOT_FOUND: new AppError(404, "Resource not found"),
  INTERNAL_ERROR: new AppError(500, "Internal server error"),
};
