// Every API response has the same shape, so the frontend always knows what to expect:
//   success → { "success": true,  "data": ... }
//   failure → { "success": false, "error": { "statusCode": 400, "message": "...", "details": {...} } }

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    statusCode: number;
    message: string;
    /** Field-by-field problems, e.g. { "phone": ["Please enter a valid phone number."] } */
    details?: Record<string, string[]>;
  };
}
