import { strict as assert } from "node:assert";
import {
  simulate,
  campus,
  exerciseTypes,
  initialExercise,
  arrivedAt,
  encodeExercise,
  decodeExercise,
  maxPeople,
} from "../lib/crisis/drill";

const snapshot = JSON.stringify(campus);
let tested = 0;
const run = (people: number, stepFree: number) => {
  for (const { id: origin } of campus.nodes) {
    for (const event of exerciseTypes) {
      const common = { people, stepFree, origin, event };
      const a = simulate({ ...common, reserve: false }),
        b = simulate({ ...common, reserve: true });
      assert(b.missing <= a.missing);
      assert(b.missingAccessible <= a.missingAccessible);
      for (const r of [a, b]) {
        tested++;
        assert.deepEqual(decodeExercise(encodeExercise(r.input)), r.input);
        assert.equal(r.assigned + r.missing, people);
        assert.equal(r.assigned, arrivedAt(r, r.duration));
        assert.equal(
          r.missingAccessible + r.rows.reduce((s, x) => s + x.stepFree, 0),
          stepFree,
        );
        assert(r.missing >= r.missingAccessible);
        for (const row of r.rows) {
          assert(row.allocated >= 0 && row.allocated <= row.slots);
          assert(row.stepFree <= row.allocated);
          if (row.stepFree) assert(row.shelter.accessible);
          if (row.allocated)
            assert(
              row.shelter.open &&
                row.allocated + row.shelter.occupied <=
                  Math.floor((row.shelter.capacity * r.limit) / 100),
            );
          for (const m of row.movements) {
            assert(m.count > 0);
            assert.equal(m.route.nodeIds[0], origin);
            assert.equal(m.route.nodeIds.at(-1), row.shelter.node);
            if (m.route.meters === 0) assert.equal(m.minutes, 0);
            for (const id of m.route.roadIds) {
              assert.notEqual(r.blocked?.id, id);
              const road = campus.roads.find((x) => x.id === id)!;
              assert(!road.closed && (!m.stepFree || road.accessible));
            }
          }
        }
      }
    }
  }
};
for (const people of [
  1,
  120,
  480,
  816,
  817,
  960,
  992,
  993,
  1446,
  1622,
  maxPeople,
])
  for (const free of new Set([0, 1, Math.floor(people / 2), people]))
    run(people, free);
assert.equal(snapshot, JSON.stringify(campus));
assert.equal(simulate(initialExercise).missing, 144);
assert.equal(simulate({ ...initialExercise, reserve: true }).missing, 0);
for (const hash of [
  "n5.30.40.full.0",
  "n5.1.1.<script>.0",
  "n99.5.0.full.0",
  "n5.0.0.normal.0",
  "n5.1.0.full.2",
  "n5.1.0.full.0.extra",
  "n5.999999.0.normal.0",
])
  assert.equal(decodeExercise(hash), null);
console.log(
  tested,
  "valid cases passed, including route continuity endpoints, capacity and step-free limits.",
);
