/* Positions of asteroid 7889 (1994 LX) and Earth around the Sun.
   Asteroid elements: JPL Horizons, epoch JD 2460864.5, ecliptic J2000. Units: AU and days. */
(function (root) {
  "use strict";
  const RAD = Math.PI / 180;
  const ASTEROID = { a: 1.2616157, e: 0.3462803, i: 36.908799, node: 111.260003, peri: 349.189318, n: 0.6955261, T: 2460633.4202 };
  const PERIOD = 360 / ASTEROID.n;

  function solveKepler(M, e) {
    let E = M;
    for (let k = 0; k < 30; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    return E;
  }
  function asteroidAt(jd) {
    const o = ASTEROID, M = ((o.n * (jd - o.T)) % 360) * RAD, E = solveKepler(M, o.e);
    const x = o.a * (Math.cos(E) - o.e), y = o.a * Math.sqrt(1 - o.e * o.e) * Math.sin(E);
    const w = o.peri * RAD, N = o.node * RAD, i = o.i * RAD;
    const u = x * Math.cos(w) - y * Math.sin(w), v = x * Math.sin(w) + y * Math.cos(w);
    return {
      x: u * Math.cos(N) - v * Math.cos(i) * Math.sin(N),
      y: u * Math.sin(N) + v * Math.cos(i) * Math.cos(N),
      z: v * Math.sin(i),
      r: o.a * (1 - o.e * Math.cos(E))
    };
  }
  function earthAt(jd) {
    const d = jd - 2451545, e = 0.016709, p = 102.937;
    const M = ((357.529 + 0.98560028 * d) % 360) * RAD, E = solveKepler(M, e);
    const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    const r = 1 - e * Math.cos(E), L = nu + p * RAD;
    return { x: r * Math.cos(L), y: r * Math.sin(L), r };
  }
  const julianDay = (date) => date.getTime() / 86400000 + 2440587.5;
  root.Orbit = { asteroidAt, earthAt, julianDay, PERIOD, perihelion: ASTEROID.T };
})(typeof window === "undefined" ? globalThis : window);
