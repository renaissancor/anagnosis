import { getCorrectionRatio } from 'sigma/utils';

function _regeneratorDefine(e, r, n, t) {
  var i = Object.defineProperty;
  try {
    i({}, "", {});
  } catch (e) {
    i = 0;
  }
  _regeneratorDefine = function (e, r, n, t) {
    function o(r, n) {
      _regeneratorDefine(e, r, function (e) {
        return this._invoke(r, n, e);
      });
    }
    r ? i ? i(e, r, {
      value: n,
      enumerable: !t,
      configurable: !t,
      writable: !t
    }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2));
  }, _regeneratorDefine(e, r, n, t);
}

function _regenerator() {
  /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */
  var e,
    t,
    r = "function" == typeof Symbol ? Symbol : {},
    n = r.iterator || "@@iterator",
    o = r.toStringTag || "@@toStringTag";
  function i(r, n, o, i) {
    var c = n && n.prototype instanceof Generator ? n : Generator,
      u = Object.create(c.prototype);
    return _regeneratorDefine(u, "_invoke", function (r, n, o) {
      var i,
        c,
        u,
        f = 0,
        p = o || [],
        y = !1,
        G = {
          p: 0,
          n: 0,
          v: e,
          a: d,
          f: d.bind(e, 4),
          d: function (t, r) {
            return i = t, c = 0, u = e, G.n = r, a;
          }
        };
      function d(r, n) {
        for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) {
          var o,
            i = p[t],
            d = G.p,
            l = i[2];
          r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0));
        }
        if (o || r > 1) return a;
        throw y = !0, n;
      }
      return function (o, p, l) {
        if (f > 1) throw TypeError("Generator is already running");
        for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) {
          i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u);
          try {
            if (f = 2, i) {
              if (c || (o = "next"), t = i[o]) {
                if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object");
                if (!t.done) return t;
                u = t.value, c < 2 && (c = 0);
              } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1);
              i = e;
            } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break;
          } catch (t) {
            i = e, c = 1, u = t;
          } finally {
            f = 1;
          }
        }
        return {
          value: t,
          done: y
        };
      };
    }(r, o, i), !0), u;
  }
  var a = {};
  function Generator() {}
  function GeneratorFunction() {}
  function GeneratorFunctionPrototype() {}
  t = Object.getPrototypeOf;
  var c = [][n] ? t(t([][n]())) : (_regeneratorDefine(t = {}, n, function () {
      return this;
    }), t),
    u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c);
  function f(e) {
    return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e;
  }
  return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine(u), _regeneratorDefine(u, o, "Generator"), _regeneratorDefine(u, n, function () {
    return this;
  }), _regeneratorDefine(u, "toString", function () {
    return "[object Generator]";
  }), (_regenerator = function () {
    return {
      w: i,
      m: f
    };
  })();
}

function asyncGeneratorStep(n, t, e, r, o, a, c) {
  try {
    var i = n[a](c),
      u = i.value;
  } catch (n) {
    return void e(n);
  }
  i.done ? t(u) : Promise.resolve(u).then(r, o);
}
function _asyncToGenerator(n) {
  return function () {
    var t = this,
      e = arguments;
    return new Promise(function (r, o) {
      var a = n.apply(t, e);
      function _next(n) {
        asyncGeneratorStep(a, r, o, _next, _throw, "next", n);
      }
      function _throw(n) {
        asyncGeneratorStep(a, r, o, _next, _throw, "throw", n);
      }
      _next(void 0);
    });
  };
}

function _toPrimitive(t, e) {
  if ("object" != typeof t && "function" != typeof t || !t) return t;
  for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != typeof (o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o;
  throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value");
}

function _toPropertyKey(t) {
  var i = _toPrimitive(t, "string");
  return "symbol" == typeof i ? i : i + "";
}

function _defineProperty(e, r, t) {
  return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
    value: t,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[r] = t, e;
}

function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function (r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread2(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), !0).forEach(function (r) {
      _defineProperty(e, r, t[r]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
      Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
    });
  }
  return e;
}

var DEFAULT_FIT_VIEWPORT_TO_NODES_OPTIONS = {
  animate: true
};

/**
 * This function takes a Sigma instance and a list of nodes as input, and returns a CameraState so that the camera fits
 * the best to the given groups of nodes (i.e. the camera is as zoomed as possible while keeping all nodes on screen).
 *
 * @param sigma A Sigma instance
 * @param nodes A list of nodes IDs
 * @param opts  An optional and partial FitViewportToNodesOptions object
 */
function getCameraStateToFitViewportToNodes(sigma, nodes) {
  if (!nodes.length) throw new Error("getCameraStateToFitViewportToNodes: There should be at least one node.");
  var groupMinX = Infinity;
  var groupMaxX = -Infinity;
  var groupMinY = Infinity;
  var groupMaxY = -Infinity;
  var groupFramedMinX = Infinity;
  var groupFramedMaxX = -Infinity;
  var groupFramedMinY = Infinity;
  var groupFramedMaxY = -Infinity;
  var graph = sigma.getGraph();
  nodes.forEach(function (node) {
    var data = sigma.getNodeDisplayData(node);
    if (!data) throw new Error("getCameraStateToFitViewportToNodes: Node ".concat(node, " not found in sigma's graph."));
    var _graph$getNodeAttribu = graph.getNodeAttributes(node),
      x = _graph$getNodeAttribu.x,
      y = _graph$getNodeAttribu.y;
    var framedX = data.x,
      framedY = data.y;
    groupMinX = Math.min(groupMinX, x);
    groupMaxX = Math.max(groupMaxX, x);
    groupMinY = Math.min(groupMinY, y);
    groupMaxY = Math.max(groupMaxY, y);
    groupFramedMinX = Math.min(groupFramedMinX, framedX);
    groupFramedMaxX = Math.max(groupFramedMaxX, framedX);
    groupFramedMinY = Math.min(groupFramedMinY, framedY);
    groupFramedMaxY = Math.max(groupFramedMaxY, framedY);
  });
  var _ref = sigma.getCustomBBox() || sigma.getBBox(),
    x = _ref.x,
    y = _ref.y;
  var graphWidth = x[1] - x[0] || 1;
  var graphHeight = y[1] - y[0] || 1;
  var groupCenterX = (groupFramedMinX + groupFramedMaxX) / 2;
  var groupCenterY = (groupFramedMinY + groupFramedMaxY) / 2;
  var groupWidth = groupMaxX - groupMinX;
  var groupHeight = groupMaxY - groupMinY;
  var _sigma$getDimensions = sigma.getDimensions(),
    width = _sigma$getDimensions.width,
    height = _sigma$getDimensions.height;
  var correction = getCorrectionRatio({
    width: width,
    height: height
  }, {
    width: graphWidth,
    height: graphHeight
  });
  var camera = sigma.getCamera();
  // A group without width or height fits by its other side, and a single point keeps the current zoom:
  var ratio = groupWidth || groupHeight ? (groupHeight / groupWidth < height / width ? groupWidth : groupHeight) / Math.max(graphWidth, graphHeight) * correction : camera.ratio;
  return _objectSpread2(_objectSpread2({}, camera.getState()), {}, {
    angle: 0,
    x: groupCenterX,
    y: groupCenterY,
    ratio: ratio
  });
}

/**
 * This function takes a Sigma instance and a list of nodes as input, and updates the camera so that the camera fits the
 * best to the given groups of nodes (i.e. the camera is as zoomed as possible while keeping all nodes on screen).
 *
 * @param sigma A Sigma instance
 * @param nodes A list of nodes IDs
 * @param opts  An optional and partial FitViewportToNodesOptions object
 */
function fitViewportToNodes(_x, _x2) {
  return _fitViewportToNodes.apply(this, arguments);
}
function _fitViewportToNodes() {
  _fitViewportToNodes = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(sigma, nodes) {
    var opts,
      _DEFAULT_FIT_VIEWPORT,
      animate,
      camera,
      newCameraState,
      _args = arguments;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          opts = _args.length > 2 && _args[2] !== undefined ? _args[2] : {};
          _DEFAULT_FIT_VIEWPORT = _objectSpread2(_objectSpread2({}, DEFAULT_FIT_VIEWPORT_TO_NODES_OPTIONS), opts), animate = _DEFAULT_FIT_VIEWPORT.animate;
          camera = sigma.getCamera();
          newCameraState = getCameraStateToFitViewportToNodes(sigma, nodes);
          if (!animate) {
            _context.n = 2;
            break;
          }
          _context.n = 1;
          return camera.animate(newCameraState);
        case 1:
          _context.n = 3;
          break;
        case 2:
          camera.setState(newCameraState);
        case 3:
          return _context.a(2);
      }
    }, _callee);
  }));
  return _fitViewportToNodes.apply(this, arguments);
}

/**
 * This function takes a Sigma instance and a bounding box in graph coordinates, and returns a CameraState so that the
 * camera fits the box (i.e. the camera is as zoomed as possible while keeping the whole box on screen). Fitting the
 * graph's own bounding box gives the default camera state.
 *
 * @param sigma A Sigma instance
 * @param bbox  A bounding box, in graph coordinates
 */
function getCameraStateToFitBBox(sigma, bbox) {
  var min = sigma.graphToFramedGraph({
    x: bbox.x[0],
    y: bbox.y[0]
  });
  var max = sigma.graphToFramedGraph({
    x: bbox.x[1],
    y: bbox.y[1]
  });

  // The box's size on screen with the default camera, where ratio 1 fills the padded viewport:
  var cameraState = {
    x: 0.5,
    y: 0.5,
    ratio: 1,
    angle: 0
  };
  var a = sigma.framedGraphToViewport(min, {
    cameraState: cameraState
  });
  var b = sigma.framedGraphToViewport(max, {
    cameraState: cameraState
  });
  var _sigma$getDimensions = sigma.getDimensions(),
    width = _sigma$getDimensions.width,
    height = _sigma$getDimensions.height;
  var padding = sigma.getStagePadding();
  var ratio = Math.max(Math.abs(b.x - a.x) / (width - 2 * padding), Math.abs(b.y - a.y) / (height - 2 * padding));
  return {
    x: (min.x + max.x) / 2,
    y: (min.y + max.y) / 2,
    angle: 0,
    // A single point has no size to fit:
    ratio: ratio || 1
  };
}

/**
 * This function takes a Sigma instance and returns the list of all nodes visible in the viewport.
 *
 * @param sigma A Sigma instance
 */
function getNodesInViewport(sigma) {
  var _sigma$getDimensions = sigma.getDimensions(),
    width = _sigma$getDimensions.width,
    height = _sigma$getDimensions.height;
  var graph = sigma.getGraph();
  return graph.filterNodes(function (_, attributes) {
    var data = attributes;
    var _sigma$graphToViewpor = sigma.graphToViewport(data),
      x = _sigma$graphToViewpor.x,
      y = _sigma$graphToViewpor.y;
    var size = Math.max(sigma.scaleSize(data.size), sigma.getSetting("minNodeSize"));
    return x + size >= 0 && x - size <= width && y + size >= 0 && y - size <= height;
  });
}

export { DEFAULT_FIT_VIEWPORT_TO_NODES_OPTIONS, fitViewportToNodes, getCameraStateToFitBBox, getCameraStateToFitViewportToNodes, getNodesInViewport };
