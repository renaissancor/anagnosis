/**
 * The sigma 4.1 UMD global, checked once. The page loads
 * /shared/vendor/sigma-4.1/sigma.min.js as a classic <script> before any module;
 * the shims beside this file re-export it for the import map in
 * docs/frontend/graph-libraries.md ("Opting in to sigma 4.1 and a map layer").
 */
const Sigma = globalThis.Sigma;
// DEFAULT_STYLES is new in 4.1; 4.0.6 (public/shared/vendor/sigma.min.js) lacks it.
if (typeof Sigma !== 'function' || !Sigma.DEFAULT_STYLES || !Sigma.utils) {
  throw new Error('sigma 4.1 shim: load /shared/vendor/sigma-4.1/sigma.min.js (not the 4.0.6 sigma.min.js) before any module that imports "sigma"');
}
export default Sigma;
