import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidQuadrilateral,
  mapToDestinationCoordinates,
  mapToSourceCoordinates,
  solveAffineTransform,
  solveInversePerspective
} from "../public/mockup-studio.mjs";

test("perspective mapping sends the selected four corners to the artwork corners", () => {
  const corners = [
    { x: 100, y: 80 },
    { x: 380, y: 110 },
    { x: 340, y: 350 },
    { x: 70, y: 300 }
  ];
  const homography = solveInversePerspective(corners);
  const expected = [
    { u: 0, v: 0 },
    { u: 1, v: 0 },
    { u: 1, v: 1 },
    { u: 0, v: 1 }
  ];

  corners.forEach((corner, index) => {
    const mapped = mapToSourceCoordinates(corner.x, corner.y, homography);
    assert.ok(Math.abs(mapped.u - expected[index].u) < 1e-9);
    assert.ok(Math.abs(mapped.v - expected[index].v) < 1e-9);
  });
});

test("perspective mapping projects artwork corners onto the selected mockup corners", () => {
  const corners = [
    { x: 100, y: 80 },
    { x: 380, y: 110 },
    { x: 340, y: 350 },
    { x: 70, y: 300 }
  ];
  const inverse = solveInversePerspective(corners);
  const artworkCorners = [
    { u: 0, v: 0 }, { u: 1, v: 0 }, { u: 1, v: 1 }, { u: 0, v: 1 }
  ];

  artworkCorners.forEach(({ u, v }, index) => {
    const mapped = mapToDestinationCoordinates(u, v, inverse);
    assert.ok(Math.abs(mapped.x - corners[index].x) < 1e-8);
    assert.ok(Math.abs(mapped.y - corners[index].y) < 1e-8);
  });
});

test("normalized stage-two calendar corners remain valid for composition and export", () => {
  const corners = [
    { x: 0.2, y: 0.2 },
    { x: 0.8, y: 0.2 },
    { x: 0.8, y: 0.8 },
    { x: 0.2, y: 0.8 }
  ];
  const artworkCorners = [
    { u: 0, v: 0 },
    { u: 1, v: 0 },
    { u: 1, v: 1 },
    { u: 0, v: 1 }
  ];

  assert.equal(isValidQuadrilateral(corners), true);

  const perspective = solveInversePerspective(corners);
  artworkCorners.forEach(({ u, v }, index) => {
    const mapped = mapToDestinationCoordinates(u, v, perspective);
    assert.ok(Math.abs(mapped.x - corners[index].x) < 1e-9);
    assert.ok(Math.abs(mapped.y - corners[index].y) < 1e-9);
  });
});

test("affine mesh transforms map all three source vertices exactly", () => {
  const source = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 50 }];
  const destination = [{ x: 20, y: 30 }, { x: 180, y: 40 }, { x: 170, y: 120 }];
  const transform = solveAffineTransform(source, destination);

  source.forEach((point, index) => {
    assert.ok(Math.abs(transform.a * point.x + transform.c * point.y + transform.e - destination[index].x) < 1e-9);
    assert.ok(Math.abs(transform.b * point.x + transform.d * point.y + transform.f - destination[index].y) < 1e-9);
  });
});

test("perspective mapping rejects crossed or incomplete corner selections", () => {
  assert.equal(isValidQuadrilateral([
    { x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }, { x: 10, y: 0 }
  ]), false);
  assert.equal(isValidQuadrilateral([null, null, null, null]), false);
  assert.throws(() => solveInversePerspective([
    { x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }, { x: 10, y: 0 }
  ]), /Four distinct corners/);
});
