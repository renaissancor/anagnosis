/**
 * Import-map target for "sigma": the 4.1 UMD global as an ES module (see sigma-global.mjs).
 * Same export names as sigma 4.1.4's dist/sigma.esm.js; the UMD keeps the depth layers under
 * Sigma.primitives and easings under Sigma.utils.
 */
import Sigma from './sigma-global.mjs';
export default Sigma;
export { Sigma };
export const { Camera, DEFAULT_CAMERA_STATE, DEFAULT_STYLES, DEPTHLESS_STYLES, MouseCaptor, SDFAtlasManager, TouchCaptor } = Sigma;
export const { DEFAULT_DEPTH_LAYERS, DEFAULT_EDGE_DEPTH_LAYERS, DEFAULT_NODE_DEPTH_LAYERS } = Sigma.primitives;
export const { easings } = Sigma.utils;
