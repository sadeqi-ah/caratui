/** From the left and from the top, both from 0 to 100. */
export type CurvePoint = [x: number, y: number]

const round = (value: number) => Math.round(value * 100) / 100

/**
 * A soft line through points that go from left to right. It never rises above a
 * peak or falls below a low, so it shows no value that was not there.
 */
export function getCurve(points: CurvePoint[]) {
  const slopes = points
    .slice(1)
    .map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]))
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i] ?? 0
    const after = slopes[i] ?? before
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })

  const path = points
    .map(([x, y], i) => {
      if (i === 0) return `M${round(x)} ${round(y)}`
      const [lastX, lastY] = points[i - 1]
      const third = (x - lastX) / 3
      return `C${[
        lastX + third,
        lastY + tangents[i - 1] * third,
        x - third,
        y - tangents[i] * third,
        x,
        y,
      ]
        .map(round)
        .join(" ")}`
    })
    .join("")

  // The space under the line for clip-path, which only takes straight parts.
  const steps = Math.max(1, Math.ceil(160 / points.length))
  const edge = points.flatMap(([x, y], i) => {
    if (i === 0) return [[x, y]]
    const [lastX, lastY] = points[i - 1]
    const width = x - lastX
    return Array.from({ length: steps }, (_, step) => {
      const t = (step + 1) / steps
      const [t2, t3] = [t * t, t * t * t]
      return [
        lastX + width * t,
        (2 * t3 - 3 * t2 + 1) * lastY +
          (t3 - 2 * t2 + t) * width * tangents[i - 1] +
          (3 * t2 - 2 * t3) * y +
          (t3 - t2) * width * tangents[i],
      ]
    })
  })
  const start = points[0]?.[0] ?? 0
  const end = points[points.length - 1]?.[0] ?? 0
  const area = `polygon(${[...edge, [end, 100], [start, 100]]
    .map(([x, y]) => `${round(x)}% ${round(y)}%`)
    .join(",")})`

  return { path, area }
}
