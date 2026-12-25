import { getCameraStateToFitViewportToNodes } from '@sigma/utils';
import { MercatorCoordinate, Map, LngLatBounds } from 'maplibre-gl';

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

/**
 * Given a geo point returns its graph coords.
 */
function latlngToGraph(coord) {
  var data = MercatorCoordinate.fromLngLat(coord);
  return {
    x: data.x,
    y: 1 - data.y
  };
}

/**
 * Given graph coords returns its lat/lng coords.
 */
function graphToLatlng(coords) {
  var mcoords = new MercatorCoordinate(coords.x, 1 - coords.y, 0);
  var data = mcoords.toLngLat();
  return {
    lat: data.lat,
    lng: data.lng
  };
}

/**
 * On the graph, we store the 2D projection of the geographical lat/long.
 *
 * @param sigma The sigma instance
 * @param opts.mapOptions Options that will be provided to map constructor.
 * @param opts.getNodeLatLng Function to retrieve lat/long values from a node's attributs (default is lat & lng)
 */
function bindMaplibreLayer(sigma, opts) {
  // Keeping data for the cleanup
  var isKilled = false;
  var prevSigmaSettings = sigma.getSettings();
  var prevCustomBBox = sigma.getCustomBBox();

  // `stagePadding: 0` is mandatory, so the bbox of the map & Sigma is the same.
  sigma.setSetting("stagePadding", 0);
  // disable camera rotation
  sigma.setSetting("enableCameraRotation", false);

  // Mercator graph coordinates are in [0,1]. Set customBBox to make
  // normalization identity, and force a synchronous refresh so the
  // normalization function is updated before camera constraints are applied.
  sigma.setCustomBBox({
    x: [0, 1],
    y: [0, 1]
  });

  // Function that updates graph node positions from geo coordinates to
  // Mercator [0,1] space
  function updateGraphCoordinates(graph) {
    graph.updateEachNodeAttributes(function (_node, attrs) {
      var coords = latlngToGraph(opts !== null && opts !== void 0 && opts.getNodeLatLng ? opts.getNodeLatLng(attrs) : {
        lat: attrs.lat,
        lng: attrs.lng
      });
      return _objectSpread2(_objectSpread2({}, attrs), {}, {
        x: coords.x,
        y: coords.y
      });
    });
  }

  // Update graph coordinates and refresh sigma so normalization is ready
  updateGraphCoordinates(sigma.getGraph());
  sigma.refresh();

  // Now that normalization is correct, fit the camera to the graph's
  // Mercator extent so the initial view frames the nodes.
  var graph = sigma.getGraph();
  if (graph.order) {
    sigma.getCamera().setState(getCameraStateToFitViewportToNodes(sigma, graph.nodes()));
  }

  // Apply camera constraints. cameraPanBoundaries triggers cleanCameraState
  // which uses graphToViewport — it needs the correct normalization.
  sigma.setSetting("cameraPanBoundaries", {
    boundaries: {
      x: [-1, 2],
      y: [0, 1]
    }
  });

  // Prevent zooming out beyond the world. The max ratio depends on the
  // viewport aspect ratio: for a square graph, the Y range [0,1] fills the
  // viewport height when ratio = min(width, height) / height.
  function updateMaxCameraRatio() {
    var _sigma$getDimensions = sigma.getDimensions(),
      width = _sigma$getDimensions.width,
      height = _sigma$getDimensions.height;
    sigma.setSetting("maxCameraRatio", Math.min(width, height) / height);
  }
  updateMaxCameraRatio();

  // Compute initial map bounds from sigma's current viewport, so the map's
  // first render is already at the correct position
  function getSigmaViewportBounds() {
    var dims = sigma.getDimensions();
    var graphBottomLeft = sigma.viewportToGraph({
      x: 0,
      y: dims.height
    }, {
      padding: 0
    });
    var graphTopRight = sigma.viewportToGraph({
      x: dims.width,
      y: 0
    }, {
      padding: 0
    });
    return new LngLatBounds(graphToLatlng(graphBottomLeft), graphToLatlng(graphTopRight));
  }

  // Creating map container
  var mapLayerName = "layer-maplibre";
  var mapContainer = sigma.createLayer(mapLayerName, "div", {
    style: {
      position: "absolute",
      inset: "0"
    },
    // 'stage' is the first sigma layer
    beforeLayer: "stage"
  });
  sigma.getContainer().prepend(mapContainer);

  // Initialize the map (non-interactive: sigma controls all interaction)
  var map = new Map(_objectSpread2(_objectSpread2({
    container: mapContainer,
    style: "https://demotiles.maplibre.org/style.json",
    minPitch: 0,
    maxPitch: 0
  }, opts === null || opts === void 0 ? void 0 : opts.mapOptions), {}, {
    interactive: false,
    bounds: getSigmaViewportBounds()
  }));

  // Camera state memoization to skip redundant fitBounds calls
  var lx = NaN,
    ly = NaN,
    lr = NaN,
    la = NaN;

  // Sync map bounds to match sigma's viewport
  function syncMapFromSigma() {
    var _sigma$getCamera$getS = sigma.getCamera().getState(),
      x = _sigma$getCamera$getS.x,
      y = _sigma$getCamera$getS.y,
      ratio = _sigma$getCamera$getS.ratio,
      angle = _sigma$getCamera$getS.angle;
    if (x === lx && y === ly && ratio === lr && angle === la) return;
    lx = x;
    ly = y;
    lr = ratio;
    la = angle;
    map.fitBounds(getSigmaViewportBounds(), {
      duration: 0
    });
  }

  // When sigma is resized, resize the map, recompute zoom limit, and re-sync
  function fnOnResize() {
    map.resize();
    updateMaxCameraRatio();
    lx = NaN;
    syncMapFromSigma();
  }

  // Clean up function to remove everything
  function clean() {
    if (!isKilled) {
      isKilled = true;
      map.remove();
      sigma.killLayer(mapLayerName);
      sigma.off("afterRender", syncMapFromSigma);
      sigma.off("resize", fnOnResize);
      sigma.off("kill", clean);

      // Reset settings
      sigma.setSetting("stagePadding", prevSigmaSettings.stagePadding);
      sigma.setSetting("enableCameraRotation", prevSigmaSettings.enableCameraRotation);
      sigma.setSetting("maxCameraRatio", prevSigmaSettings.maxCameraRatio);
      sigma.setSetting("cameraPanBoundaries", prevSigmaSettings.cameraPanBoundaries);
      sigma.setCustomBBox(prevCustomBBox);
    }
  }

  // When the map is ready, start syncing
  map.once("load", function () {
    sigma.on("afterRender", syncMapFromSigma);
    sigma.on("resize", fnOnResize);
    sigma.on("kill", clean);
  });
  return {
    clean: clean,
    map: map,
    updateGraphCoordinates: updateGraphCoordinates
  };
}

export { bindMaplibreLayer as default, graphToLatlng, latlngToGraph };
