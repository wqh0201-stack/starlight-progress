// Ported verbatim from Hana Player (ui/index.html, .strip-sparkles).
// 36 flights: position in the bar, six grain sizes, per-spark pulse and flow cycles.
export type SparkSpec = {
  left: number; // % from the left edge of the bar
  top: number; // % across the 14px band
  size: number; // px at the production 14px height
  period: number; // s, twinkle cycle
  delay: number; // s, negative = already in progress
  x: number; // px, horizontal drift over one flow cycle
  y: number; // px, vertical drift over one flow cycle
  color: number; // 0..5 -> star palette slot
  flow: number; // s, right-to-left travel
  flowDelay: number; // s
};

export const SPARKS: SparkSpec[] = [
  {left: 3, top: 15, size: 1.4, period: 2.4, delay: 0, x: 4, y: -2, color: 0, flow: 5.2, flowDelay: -0.182},
  {left: 64.8, top: 79, size: 2.3, period: 2.771, delay: -0.839, x: -3, y: 3, color: 1, flow: 5.365, flowDelay: -3.504},
  {left: 32.61, top: 28, size: 1.1, period: 3.142, delay: -1.678, x: 6, y: 2, color: 2, flow: 5.53, flowDelay: -1.499},
  {left: 94.41, top: 84, size: 1.8, period: 3.513, delay: -2.517, x: -5, y: -3, color: 3, flow: 5.696, flowDelay: -5.064},
  {left: 62.21, top: 14, size: 2.8, period: 3.884, delay: -3.356, x: 3, y: 4, color: 4, flow: 5.861, flowDelay: -2.972},
  {left: 30.02, top: 76, size: 1.5, period: 4.255, delay: -4.195, x: -4, y: -2, color: 5, flow: 6.026, flowDelay: -0.754},
  {left: 91.82, top: 15, size: 1.4, period: 4.626, delay: -5.034, x: 4, y: -2, color: 0, flow: 6.191, flowDelay: -4.601},
  {left: 59.62, top: 79, size: 2.3, period: 4.997, delay: -5.873, x: -3, y: 3, color: 1, flow: 6.356, flowDelay: -2.296},
  {left: 27.43, top: 28, size: 1.1, period: 5.368, delay: -0.812, x: 6, y: 2, color: 2, flow: 6.522, flowDelay: -6.386},
  {left: 89.23, top: 84, size: 1.8, period: 5.739, delay: -1.651, x: -5, y: -3, color: 3, flow: 6.687, flowDelay: -3.994},
  {left: 57.03, top: 14, size: 2.8, period: 2.61, delay: -2.49, x: 3, y: 4, color: 4, flow: 6.852, flowDelay: -1.476},
  {left: 24.84, top: 76, size: 1.5, period: 2.981, delay: -3.329, x: -4, y: -2, color: 5, flow: 7.017, flowDelay: -5.848},
  {left: 86.64, top: 15, size: 1.4, period: 3.352, delay: -4.168, x: 4, y: -2, color: 0, flow: 7.182, flowDelay: -3.242},
  {left: 54.44, top: 79, size: 2.3, period: 3.723, delay: -5.007, x: -3, y: 3, color: 1, flow: 7.348, flowDelay: -0.51},
  {left: 22.25, top: 28, size: 1.1, period: 4.094, delay: -5.846, x: 6, y: 2, color: 2, flow: 7.513, flowDelay: -5.165},
  {left: 84.05, top: 84, size: 1.8, period: 4.465, delay: -0.785, x: -5, y: -3, color: 3, flow: 7.678, flowDelay: -2.346},
  {left: 51.85, top: 14, size: 2.8, period: 4.836, delay: -1.624, x: 3, y: 4, color: 4, flow: 7.843, flowDelay: -7.244},
  {left: 19.66, top: 76, size: 1.5, period: 5.207, delay: -2.463, x: -4, y: -2, color: 5, flow: 8.008, flowDelay: -4.337},
  {left: 81.46, top: 15, size: 1.4, period: 5.578, delay: -3.302, x: 4, y: -2, color: 0, flow: 8.174, flowDelay: -1.305},
  {left: 49.26, top: 79, size: 2.3, period: 2.449, delay: -4.141, x: -3, y: 3, color: 1, flow: 8.339, flowDelay: -6.485},
  {left: 17.07, top: 28, size: 1.1, period: 2.82, delay: -4.98, x: 6, y: 2, color: 2, flow: 5.304, flowDelay: -2.099},
  {left: 78.87, top: 84, size: 1.8, period: 3.191, delay: -5.819, x: -5, y: -3, color: 3, flow: 5.469, flowDelay: -0.075},
  {left: 46.67, top: 14, size: 2.8, period: 3.562, delay: -0.758, x: 3, y: 4, color: 4, flow: 5.634, flowDelay: -3.56},
  {left: 14.48, top: 76, size: 1.5, period: 3.933, delay: -1.597, x: -4, y: -2, color: 5, flow: 5.8, flowDelay: -1.449},
  {left: 76.28, top: 15, size: 1.4, period: 4.304, delay: -2.436, x: 4, y: -2, color: 0, flow: 5.965, flowDelay: -5.176},
  {left: 44.08, top: 79, size: 2.3, period: 4.675, delay: -3.275, x: -3, y: 3, color: 1, flow: 6.13, flowDelay: -2.978},
  {left: 11.89, top: 28, size: 1.1, period: 5.046, delay: -4.114, x: 6, y: 2, color: 2, flow: 6.295, flowDelay: -0.654},
  {left: 73.69, top: 84, size: 1.8, period: 5.417, delay: -4.953, x: -5, y: -3, color: 3, flow: 6.46, flowDelay: -4.664},
  {left: 41.5, top: 14, size: 2.8, period: 5.788, delay: -5.792, x: 3, y: 4, color: 4, flow: 6.626, flowDelay: -2.252},
  {left: 9.3, top: 76, size: 1.5, period: 2.659, delay: -0.731, x: -4, y: -2, color: 5, flow: 6.791, flowDelay: -6.506},
  {left: 71.1, top: 15, size: 1.4, period: 3.03, delay: -1.57, x: 4, y: -2, color: 0, flow: 6.956, flowDelay: -4.007},
  {left: 38.91, top: 79, size: 2.3, period: 3.401, delay: -2.409, x: -3, y: 3, color: 1, flow: 7.121, flowDelay: -1.382},
  {left: 6.71, top: 28, size: 1.1, period: 3.772, delay: -3.248, x: 6, y: 2, color: 2, flow: 7.286, flowDelay: -5.917},
  {left: 68.51, top: 84, size: 1.8, period: 4.143, delay: -4.087, x: -5, y: -3, color: 3, flow: 7.452, flowDelay: -3.205},
  {left: 36.32, top: 14, size: 2.8, period: 4.514, delay: -4.926, x: 3, y: 4, color: 4, flow: 7.617, flowDelay: -0.367},
  {left: 4.12, top: 76, size: 1.5, period: 4.885, delay: -5.765, x: -4, y: -2, color: 5, flow: 7.782, flowDelay: -5.184},
];
