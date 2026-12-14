// middleware/validate.js
// ---------------------------------------------------------------
// Golden rule of backends: NEVER trust data from the client.
// Anyone can send anything to your API (not just your React app),
// so every request body is checked against a "schema" first.
//
// Usage in a route:
//   router.post('/', validate(createSchema), (req, res) => { ... })
// After validation, req.body contains ONLY the cleaned, known fields.
// ---------------------------------------------------------------
import { HttpError } from '../utils/httpError.js';

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      // Turn zod's issues into a simple { field: message } object
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        if (!fields[key]) fields[key] = issue.message;
      }
      throw new HttpError(400, 'Please fix the highlighted fields', fields);
    }

    req.body = result.data;
    next();
  };
}
