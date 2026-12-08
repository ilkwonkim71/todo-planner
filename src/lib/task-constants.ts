/**
 * 할 일 상태·우선순위와 표시 이름. 모델(서버 전용)과 클라이언트 컴포넌트가 함께 쓰므로
 * mongoose를 가져오지 않는 별도 파일에 둔다.
 */
export const TASK_STATUSES = ["todo", "doing", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "할 일",
  doing: "진행 중",
  done: "완료",
};

export const TASK_PRIORITIES = ["high", "medium", "low"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: "높음",
  medium: "보통",
  low: "낮음",
};

export const GOAL_HORIZONS = ["1y", "3y"] as const;
export type GoalHorizon = (typeof GOAL_HORIZONS)[number];
