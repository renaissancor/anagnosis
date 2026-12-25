/** Import-map target for "sigma": the 4.1 UMD global as an ES module (see sigma-global.mjs). */
import Sigma from './sigma-global.mjs';
export default Sigma;
export const { Camera, DEFAULT_CAMERA_STATE, DEFAULT_STYLES, DEPTHLESS_STYLES, MouseCaptor, SDFAtlasManager, TouchCaptor } = Sigma;
export { Sigma };
