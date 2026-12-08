/** 서버 액션이 클라이언트에 돌려주는 결과. */
export type ActionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export const SAVE_FAILED_MESSAGE = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";
