/** Shown to the admin as-is. */
export class ValidationError extends Error {
  name = 'ValidationError'
}

/** Someone else saved the same document since this form was loaded. */
export class ConflictError extends Error {
  name = 'ConflictError'
}

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string; fieldErrors?: Record<string, string> }

export function actionError(e: unknown): { ok: false; error: string } {
  if (e instanceof ValidationError || e instanceof ConflictError) return { ok: false, error: e.message }
  console.error(e)
  return { ok: false, error: 'Có lỗi xảy ra, vui lòng thử lại.' }
}
