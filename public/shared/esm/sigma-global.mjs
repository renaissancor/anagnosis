/**
 * The sigma 4.1 UMD global, checked once. The page loads
 * /shared/vendor/sigma-4.1/sigma.min.js as a classic <script> before any module;
 * the shims beside this file re-export it for the import map in
 * docs/frontend/graph-libraries.md ("Opting in to sigma 4.1 and a map layer").
 */
const Sigma = globalThis.Sigma;
// setStyles is new in 4.1; 4.0.6 (public/shared/vendor/sigma.min.js) has the same top-level
// keys (DEFAULT_STYLES, utils, ...) but no setStyles method.
if (typeof Sigma !== 'function' || typeof Sigma.prototype.setStyles !== 'function') {
  throw new Error('sigma 4.1 shim: load /shared/vendor/sigma-4.1/sigma.min.js (not the 4.0.6 sigma.min.js) before any module that imports "sigma"');
}
export default Sigma;
