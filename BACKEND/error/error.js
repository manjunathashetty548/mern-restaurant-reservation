class ErrorHandler extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorMiddleware = (err, req, res, next) => {
  let error = err;

  error.message = error.message || "Internal Server Error";
  error.statusCode = error.statusCode || 500;

  // Invalid MongoDB ObjectId
  if (error.name === "CastError") {
    const message = `Resource not found. Invalid: ${error.path}`;
    error = new ErrorHandler(message, 400);
  }

  // Mongoose Validation Error
  if (error.name === "ValidationError") {
    const validationErrors = Object.values(error.errors).map(
      (e) => e.message
    );
    return res.status(400).json({
      success: false,
      message: validationErrors.join(", "),
    });
  }

  return res.status(error.statusCode).json({
    success: false,
    message: error.message,
  });
};

export default ErrorHandler;
