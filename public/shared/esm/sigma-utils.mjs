/** Import-map target for "sigma/utils": the 4.1 global's utils, with the same names as sigma 4.1.4's utils/dist/sigma-utils.esm.js. */
import Sigma from './sigma-global.mjs';
export const {
  ANIMATE_DEFAULTS, HTML_COLORS, addPositionToDepthRanges, animateNodes, assign, colorToArray,
  colorToGLSLString, colorToIndex, colorToVec4, createElement, createNormalizationFunction, cubicIn,
  cubicInOut, cubicOut, easings, exponentialIn, exponentialInOut, exponentialOut, extend, floatColor,
  getCorrectionRatio, getMatrixImpact, getPixelColor, getPixelRatio, hasBackdrop, hasForcedLabel,
  hasNewPartialProps, identity, indexToColor, linear, matrixFromCamera, multiply, multiplyVec2,
  nodeRotationFlags, packItemsOnPage, parseColor, parseFontString, pickingPixelCoords, quadraticIn,
  quadraticInOut, quadraticOut, removePositionFromDepthRanges, resolveEasing, rgbaToFloat, rotate,
  rotateVec2, scale, setMembership, shallowEqual, translate, validateGraph
} = Sigma.utils;
