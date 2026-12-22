export interface Point {
  x: number;
  y: number;
}

export interface Ellipse extends Point {
  rx: number;
  ry: number;
}

/** Distância normalizada ao centro: 1 é exatamente a borda. */
const reach = (point: Point, ellipse: Ellipse) =>
  Math.hypot((point.x - ellipse.x) / ellipse.rx, (point.y - ellipse.y) / ellipse.ry);

function projectToEdge(point: Point, ellipse: Ellipse, distance: number): Point {
  return {
    x: ellipse.x + (point.x - ellipse.x) / distance,
    y: ellipse.y + (point.y - ellipse.y) / distance,
  };
}

/** Traz para a borda quem saiu da área, o que faz o personagem deslizar por ela. */
export function keepInside(point: Point, area: Ellipse): Point {
  const distance = reach(point, area);
  return distance <= 1 ? point : projectToEdge(point, area, distance);
}

/** Mantém o ponto dentro de pelo menos uma das áreas, voltando à borda da mais próxima. */
export function keepInsideAny(point: Point, areas: readonly Ellipse[]): Point {
  let nearest = point;
  let shortest = Number.POSITIVE_INFINITY;
  for (const area of areas) {
    const distance = reach(point, area);
    if (distance <= 1) return point;
    const edge = projectToEdge(point, area, distance);
    const gap = Math.hypot(edge.x - point.x, edge.y - point.y);
    if (gap >= shortest) continue;
    nearest = edge;
    shortest = gap;
  }
  return nearest;
}

/** Empurra para a borda quem entrou no obstáculo. */
export function keepOutside(point: Point, obstacle: Ellipse): Point {
  const distance = reach(point, obstacle);
  if (distance >= 1) return point;
  // No centro exato não há direção de saída; sai pela frente.
  if (distance === 0) return { x: obstacle.x, y: obstacle.y + obstacle.ry };
  return projectToEdge(point, obstacle, distance);
}
