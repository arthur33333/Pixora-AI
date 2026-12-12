const UNIT_SQUARE = [
  { u: 0, v: 0 },
  { u: 1, v: 0 },
  { u: 1, v: 1 },
  { u: 0, v: 1 }
];

export function isValidQuadrilateral(points) {
  if (!Array.isArray(points) || points.length !== 4
    || points.some(point => !Number.isFinite(point?.x) || !Number.isFinite(point?.y))) {
    return false;
  }

  const crosses = points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    const after = points[(index + 2) % points.length];
    return (next.x - point.x) * (after.y - next.y)
      - (next.y - point.y) * (after.x - next.x);
  });
  if (crosses.some(value => Math.abs(value) < 1e-6)) return false;
  if (!crosses.every(value => Math.sign(value) === Math.sign(crosses[0]))) return false;

  const area = Math.abs(points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point.x * next.y - next.x * point.y;
  }, 0)) / 2;
  return area >= 1e-6;
}

function solveLinearSystem(matrix, values) {
  const size = values.length;
  const rows = matrix.map((row, index) => [...row, values[index]]);

  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    }
    if (Math.abs(rows[pivot][column]) < 1e-12) {
      throw new TypeError("The selected corners do not define a stable perspective.");
    }
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];

    const divisor = rows[column][column];
    for (let entry = column; entry <= size; entry += 1) rows[column][entry] /= divisor;

    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column];
      for (let entry = column; entry <= size; entry += 1) {
        rows[row][entry] -= factor * rows[column][entry];
      }
    }
  }
  return rows.map(row => row[size]);
}

export function solveInversePerspective(points) {
  if (!isValidQuadrilateral(points)) {
    throw new TypeError("Four distinct corners in clockwise order are required.");
  }
  const matrix = [];
  const values = [];

  points.forEach((point, index) => {
    const { u, v } = UNIT_SQUARE[index];
    matrix.push([point.x, point.y, 1, 0, 0, 0, -u * point.x, -u * point.y]);
    values.push(u);
    matrix.push([0, 0, 0, point.x, point.y, 1, -v * point.x, -v * point.y]);
    values.push(v);
  });

  return solveLinearSystem(matrix, values);
}

export function mapToSourceCoordinates(x, y, homography) {
  if (!Array.isArray(homography) || homography.length !== 8
    || !homography.every(Number.isFinite)
    || !Number.isFinite(x) || !Number.isFinite(y)) {
    throw new TypeError("Perspective coordinates are invalid.");
  }
  const denominator = homography[6] * x + homography[7] * y + 1;
  if (Math.abs(denominator) < 1e-12) return null;
  return {
    u: (homography[0] * x + homography[1] * y + homography[2]) / denominator,
    v: (homography[3] * x + homography[4] * y + homography[5]) / denominator
  };
}

export function mapToDestinationCoordinates(u, v, inversePerspective) {
  if (!Array.isArray(inversePerspective) || inversePerspective.length !== 8
    || !inversePerspective.every(Number.isFinite)
    || !Number.isFinite(u) || !Number.isFinite(v)) {
    throw new TypeError("Perspective coordinates are invalid.");
  }
  const [a,b,c,d,e,f,g,h]=inversePerspective;
  const cofactors=[
    e-f*h,c*h-b,b*f-c*e,
    f*g-d,a-c*g,c*d-a*f,
    d*h-e*g,b*g-a*h,a*e-b*d
  ];
  const determinant=a*cofactors[0]+b*cofactors[3]+c*cofactors[6];
  if(Math.abs(determinant)<1e-12)throw new TypeError("Perspective cannot be inverted.");
  const matrix=cofactors.map(value=>value/determinant);
  const denominator=matrix[6]*u+matrix[7]*v+matrix[8];
  if(Math.abs(denominator)<1e-12)return null;
  return{
    x:(matrix[0]*u+matrix[1]*v+matrix[2])/denominator,
    y:(matrix[3]*u+matrix[4]*v+matrix[5])/denominator
  };
}

export function solveAffineTransform(source,destination) {
  if(!Array.isArray(source)||!Array.isArray(destination)||source.length!==3||destination.length!==3
    ||[...source,...destination].some(point=>!Number.isFinite(point?.x)||!Number.isFinite(point?.y))){
    throw new TypeError("An affine transform requires three finite source and destination points.");
  }
  const [s0,s1,s2]=source,[d0,d1,d2]=destination;
  const denominator=s0.x*(s1.y-s2.y)+s1.x*(s2.y-s0.y)+s2.x*(s0.y-s1.y);
  if(Math.abs(denominator)<1e-10)throw new TypeError("Affine source triangle is degenerate.");
  const coefficient=axis=>(
    d0[axis]*(s1.y-s2.y)+d1[axis]*(s2.y-s0.y)+d2[axis]*(s0.y-s1.y)
  )/denominator;
  const coefficientY=axis=>(
    d0[axis]*(s2.x-s1.x)+d1[axis]*(s0.x-s2.x)+d2[axis]*(s1.x-s0.x)
  )/denominator;
  const offset=axis=>(
    d0[axis]*(s1.x*s2.y-s2.x*s1.y)
      +d1[axis]*(s2.x*s0.y-s0.x*s2.y)
      +d2[axis]*(s0.x*s1.y-s1.x*s0.y)
  )/denominator;
  return{
    a:coefficient("x"),c:coefficientY("x"),e:offset("x"),
    b:coefficient("y"),d:coefficientY("y"),f:offset("y")
  };
}
