import type { GoalView } from "@/lib/queries/goals";
import { inputClass } from "../ui";

type Props = {
  goals: GoalView[];
  /** 이 연도의 목표를 맨 위에 보여 준다 (보통 그 주의 연도). */
  preferredYear: number;
  defaultValue?: string | null;
  invalid?: boolean;
};

/** 주간 목표를 연결할 1년 목표를 고르는 select. 폼 필드 이름은 goalId. */
export function GoalPicker({ goals, preferredYear, defaultValue, invalid }: Props) {
  const years = [...new Set(goals.map((g) => g.year))].sort((a, b) => {
    if (a === preferredYear) return -1;
    if (b === preferredYear) return 1;
    return b - a;
  });

  return (
    <select
      name="goalId"
      defaultValue={defaultValue ?? ""}
      aria-label="연결할 1년 목표"
      aria-invalid={invalid}
      className={inputClass}
    >
      <option value="">1년 목표와 연결 안 함</option>
      {years.map((year) => (
        <optgroup key={year} label={`${year}년`}>
          {goals
            .filter((g) => g.year === year)
            .map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}
