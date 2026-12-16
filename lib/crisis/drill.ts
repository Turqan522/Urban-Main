// Training-only model. No API, citizen identifiers, or live incident data.
import { routes } from "./engine";
import { seed } from "./seed";
import type { Route, State } from "./types";

export const campus = seed(0, "sample-drill-start");
export const exerciseTypes = ["normal", "closure", "full"] as const;
export type Exercise = {
  origin: string;
  people: number;
  stepFree: number;
  event: (typeof exerciseTypes)[number];
  reserve: boolean;
};

export const initialExercise: Exercise = {
  origin: "n5",
  people: 960,
  stepFree: 64,
  event: "full",
  reserve: false,
};
export const maxPeople = 2000;
export const presetGroups = [
  [120, 8],
  [480, 36],
  [960, 64],
] as const;
const integer = (x: unknown, limit: number) =>
  typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= limit;
export function isExercise(x: unknown): x is Exercise {
  if (!x || typeof x !== "object") return false;
  const obj = x as Exercise;
  return (
    campus.nodes.some((n) => n.id === obj.origin) &&
    integer(obj.people, maxPeople) &&
    obj.people > 0 &&
    integer(obj.stepFree, obj.people) &&
    exerciseTypes.includes(obj.event) &&
    typeof obj.reserve === "boolean"
  );
}
export function encodeExercise(e: Exercise) {
  return [e.origin, e.people, e.stepFree, e.event, Number(e.reserve)].join(".");
}
export function decodeExercise(value: string): Exercise | null {
  const [origin, people, stepFree, event, reserve, ...extra] = value.split(".");
  const data = {
    origin,
    people: Number(people),
    stepFree: Number(stepFree),
    event,
    reserve: reserve === "1",
  };
  return !extra.length && isExercise(data) && encodeExercise(data) === value
    ? data
    : null;
}
export type Movement = {
  route: Route;
  count: number;
  stepFree: boolean;
  minutes: number;
};
export function availableSlots(
  capacity: number,
  occupied: number,
  limit: number,
) {
  return Math.max(0, Math.floor((capacity * limit) / 100) - occupied);
}
// One starting point, no edge throughput model. Give the constrained cohort
// first choice, then fill remaining slots in ascending travel-time order.
export function simulate(input: Exercise, base: State = campus) {
  if (!isExercise(input)) throw new Error("Invalid exercise");
  const origin = base.nodes.find((n) => n.id === input.origin)!;
  const closest = routes(base, origin)[0];
  const blocked =
    input.event === "closure"
      ? base.roads.find((r) => r.id === closest?.roadIds[0])
      : undefined;
  const full = input.event === "full" ? closest?.shelter : undefined;
  const state = {
    ...base,
    roads: base.roads.map((r) => (r === blocked ? { ...r, closed: true } : r)),
    shelters: base.shelters.map((sh) =>
      sh === full
        ? { ...sh, occupied: sh.capacity }
        : sh.reserve && input.reserve
          ? { ...sh, open: true }
          : sh,
    ),
  };
  const accessible = routes(state, origin, true);
  const standard = routes(state, origin);
  const rows = state.shelters.map((shelter) => {
    const route = standard.find((r) => r.shelter.id === shelter.id);
    const slots = route
      ? availableSlots(
          shelter.capacity,
          shelter.occupied,
          state.config.routeLimit,
        )
      : 0;
    return {
      shelter,
      slots,
      allocated: 0,
      stepFree: 0,
      minutes: 0,
      movements: [] as Movement[],
    };
  });
  const movements: Movement[] = [];
  function assign(list: Route[], demand: number, stepFree: boolean) {
    for (const route of list) {
      const row = rows.find((r) => r.shelter.id === route.shelter.id)!;
      const count = Math.min(demand, row.slots - row.allocated);
      if (count <= 0) continue;
      const minutes = route.meters === 0 ? 0 : route.minutes;
      const movement = { route, count, stepFree, minutes };
      row.allocated += count;
      if (stepFree) row.stepFree += count;
      row.minutes = Math.max(row.minutes, minutes);
      row.movements.push(movement);
      movements.push(movement);
      demand -= count;
      if (!demand) break;
    }
    return demand;
  }
  const missingAccessible = assign(accessible, input.stepFree, true);
  const missing =
    missingAccessible + assign(standard, input.people - input.stepFree, false);
  const duration = Math.max(0, ...movements.map((m) => m.minutes));
  return {
    input,
    origin,
    blocked,
    full,
    rows,
    movements,
    missing,
    missingAccessible,
    duration,
    assigned: input.people - missing,
    limit: state.config.routeLimit,
  };
}
export type Outcome = ReturnType<typeof simulate>;
export function arrivedAt(result: Outcome, minute: number) {
  return result.movements.reduce(
    (count, m) => count + (m.minutes <= minute ? m.count : 0),
    0,
  );
}
