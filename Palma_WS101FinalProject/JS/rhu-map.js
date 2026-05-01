(function () {
  const mapElement = document.getElementById("rhu-leaflet-map");
  if (!mapElement || typeof L === "undefined") {
    return;
  }
  const locations = {
    rhu: {
      label: "Anini-y RHU / Polyclinic",
      coords: [10.43366715240672, 121.92739220352023],
      note: "Anini-y Rural Health Unit, Brgy. Poblacion, Anini-y, Antique.",
      icon: "fa-house-medical",
      color: "bg-emerald-600",
    },
  }; 
  const defaultView = {
    center: locations.rhu.coords,
    zoom: 16,
  };
  const map = L.map(mapElement, {
    center: defaultView.center,
    zoom: defaultView.zoom,
    minZoom: 3,
    maxZoom: 19,
    zoomControl: true,
    scrollWheelZoom: true,
    doubleClickZoom: true,
    touchZoom: true,
    boxZoom: true,
    keyboard: true,
    zoomSnap: 0.5,
    wheelDebounceTime: 40,
    wheelPxPerZoomLevel: 80,
  });
  L.control.scale({ metric: true, imperial: false, position: "bottomleft" }).addTo(map);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  const makeIcon = (location) =>
    L.divIcon({
      className: "",
      html: `<span class="inline-flex h-10 w-10 items-center justify-center rounded-full ${location.color} text-white shadow-lg ring-4 ring-white"><i class="fa-solid ${location.icon}"></i></span>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });
  const markers = Object.values(locations).map((location) =>
    L.marker(location.coords, { icon: makeIcon(location) })
      .bindPopup(
        `<strong>${location.label}</strong><br><span>${location.note}</span>`
      )
      .addTo(map)
  );
  const serviceRadius = L.circle(locations.rhu.coords, {
    radius: 350,
    color: "#0d9488",
    weight: 2,
    fillColor: "#99f6e4",
    fillOpacity: 0.2,
  })
    .bindPopup("Approximate walking-area reference around the RHU location.")
    .addTo(map);
  const statusElement = document.getElementById("rhu-map-status");
  const setStatus = (message) => {
    if (statusElement) {
      statusElement.textContent = message;
    }
  };
  const focusRhu = () => {
    map.setView(locations.rhu.coords, 17);
    markers[0].openPopup();
    setStatus("Focused on the approximate Anini-y RHU / Polyclinic area.");
  };
  const showContext = () => {
    const group = L.featureGroup([...markers, serviceRadius]);
    map.fitBounds(group.getBounds().pad(0.4));
    setStatus("Showing RHU, Poblacion, and municipal reference points.");
  };
  document.getElementById("rhu-map-reset")?.addEventListener("click", () => {
    map.setView(defaultView.center, defaultView.zoom);
    map.closePopup();
    setStatus("Map view reset to the RHU local area.");
  });
  document.getElementById("rhu-map-focus")?.addEventListener("click", focusRhu);
  document
    .getElementById("rhu-map-context")
    ?.addEventListener("click", showContext);
  document
    .getElementById("rhu-map-open-google")
    ?.addEventListener("click", () => {
      window.open(
        "https://www.google.com/maps?q=10.43366715240672,121.92739220352023",
        "_blank",
        "noopener,noreferrer"
      );
    });
  const trackBtn = document.getElementById("rhu-map-track");
  const stopTrackBtn = document.getElementById("rhu-map-stop-track");
  const guidancePanel = document.getElementById("rhu-guidance-panel");
  const guidanceDistance = document.getElementById("rhu-guidance-distance");
  const guidanceEta = document.getElementById("rhu-guidance-eta");
  const guidanceNext = document.getElementById("rhu-guidance-next");
  let personMarker = null;
  let accuracyCircle = null;
  let routingControl = null;
  let watchId = null;
  let orientationHandler = null;
  let currentHeading = 0;
  let lastPosition = null;
  let manualHeadingOverride = false;
  let hasFitInitialBounds = false;
  const buildPersonIcon = () =>
    L.divIcon({
      className: "rhu-person-marker-wrapper",
      html: `
        <div class="rhu-person-marker" role="img" aria-label="Your location and facing direction">
          <span class="rhu-person-marker__ring"></span>
          <span class="rhu-person-marker__cone"></span>
          <span class="rhu-person-marker__avatar"><i class="fa-solid fa-person-walking"></i></span>
          <span class="rhu-person-marker__hint">You</span>
        </div>
      `,
      iconSize: [54, 54],
      iconAnchor: [27, 27],
      popupAnchor: [0, -28],
    });
  const applyHeading = (heading) => {
    if (typeof heading !== "number" || Number.isNaN(heading)) return;
    currentHeading = heading;
    if (!personMarker) return;
    const el = personMarker.getElement();
    if (!el) return;
    const cone = el.querySelector(".rhu-person-marker");
    if (cone) {
      cone.style.setProperty("--rhu-heading", `${heading}deg`);
    }
  };
  const formatDistance = (meters) => {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(2)} km`;
  };
  const formatEta = (seconds) => {
    if (seconds < 60) return `${Math.round(seconds)} sec`;
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return `${hrs}h ${rem}m`;
  };
  const showGuidance = () => {
    guidancePanel?.classList.remove("hidden");
  };
  const hideGuidance = () => {
    guidancePanel?.classList.add("hidden");
  };
  const updateGuidance = (route) => {
    if (!route) return;
    const summary = route.summary || {};
    const distance = summary.totalDistance || 0;
    const time = summary.totalTime || 0;
    if (guidanceDistance) guidanceDistance.textContent = formatDistance(distance);
    if (guidanceEta) guidanceEta.textContent = formatEta(time);
    const instructions = route.instructions || [];
    const upcoming = instructions.find(
      (ins) => ins.type !== "DestinationReached" && ins.distance > 0
    );
    if (guidanceNext && upcoming) {
      guidanceNext.textContent = `Next: ${upcoming.text} (${formatDistance(
        upcoming.distance
      )})`;
    } else if (guidanceNext) {
      guidanceNext.textContent = "Continue toward the RHU.";
    }
    showGuidance();
  };
  const ensureRoutingControl = () => {
    if (routingControl || typeof L.Routing === "undefined") return routingControl;
    routingControl = L.Routing.control({
      waypoints: [],
      router: L.Routing.osrmv1({
        serviceUrl: "https://router.project-osrm.org/route/v1",
        profile: "foot",
      }),
      lineOptions: {
        styles: [
          { color: "#0f766e", opacity: 0.25, weight: 10 },
          { color: "#14b8a6", opacity: 0.95, weight: 5 },
          { color: "#ffffff", opacity: 1, weight: 1.5, dashArray: "2,8" },
        ],
        addWaypoints: false,
      },
      addWaypoints: false,
      draggableWaypoints: false,
      fitSelectedRoutes: false,
      show: false,
      createMarker: () => null,
    }).addTo(map);
    routingControl.on("routesfound", (e) => {
      const route = e.routes && e.routes[0];
      if (route) updateGuidance(route);
    });
    routingControl.on("routingerror", () => {
      if (guidanceNext) {
        guidanceNext.textContent =
          "Routing service unavailable — showing direct line instead.";
      }
    });
    return routingControl;
  };
  const updateRoute = (latlng) => {
    const control = ensureRoutingControl();
    if (!control) return;
    control.setWaypoints([
      L.latLng(latlng.lat, latlng.lng),
      L.latLng(locations.rhu.coords[0], locations.rhu.coords[1]),
    ]);
  };
  const computeBearing = (a, b) => {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    const dLon = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  };
  const enableManualRotation = () => {
    if (!personMarker) return;
    const el = personMarker.getElement();
    if (!el) return;
    const inner = el.querySelector(".rhu-person-marker");
    if (!inner) return;
    const onPointerDown = (e) => {
      e.stopPropagation();
      manualHeadingOverride = true;
      map.dragging.disable();
      const rect = inner.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rotate = (ev) => {
        const p = ev.touches ? ev.touches[0] : ev;
        const dx = p.clientX - cx;
        const dy = p.clientY - cy;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        applyHeading((angle + 360) % 360);
      };
      rotate(e);
      const onMove = (ev) => rotate(ev);
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onUp);
        map.dragging.enable();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("touchmove", onMove, { passive: false });
      window.addEventListener("touchend", onUp);
    };
    inner.addEventListener("pointerdown", onPointerDown);
    inner.addEventListener("touchstart", onPointerDown, { passive: true });
  };
  const placeOrMovePerson = (latlng, accuracy) => {
    if (!personMarker) {
      personMarker = L.marker(latlng, {
        icon: buildPersonIcon(),
        zIndexOffset: 1000,
        interactive: true,
      }).addTo(map);
      personMarker.bindPopup(
        "<strong>Your current location</strong><br>Drag the compass cone to rotate the facing direction manually."
      );
      setTimeout(() => {
        enableManualRotation();
        applyHeading(currentHeading);
      }, 0);
    } else {
      personMarker.setLatLng(latlng);
    }
    if (!accuracyCircle) {
      accuracyCircle = L.circle(latlng, {
        radius: accuracy || 15,
        color: "#0d9488",
        weight: 1,
        fillColor: "#5eead4",
        fillOpacity: 0.15,
      }).addTo(map);
    } else {
      accuracyCircle.setLatLng(latlng);
      if (accuracy) accuracyCircle.setRadius(accuracy);
    }
  };
  const startDeviceOrientation = () => {
    const handler = (event) => {
      if (manualHeadingOverride) return;
      let heading;
      if (typeof event.webkitCompassHeading === "number") {
        heading = event.webkitCompassHeading;
      } else if (event.absolute && typeof event.alpha === "number") {
        heading = 360 - event.alpha;
      } else if (typeof event.alpha === "number") {
        heading = 360 - event.alpha;
      }
      if (typeof heading === "number") {
        applyHeading(heading);
      }
    };
    const attach = () => {
      window.addEventListener("deviceorientationabsolute", handler, true);
      window.addEventListener("deviceorientation", handler, true);
      orientationHandler = handler;
    };
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission === "function"
    ) {
      DeviceOrientationEvent.requestPermission()
        .then((state) => {
          if (state === "granted") attach();
        })
        .catch(() => {
        });
    } else {
      attach();
    }
  };
  const stopDeviceOrientation = () => {
    if (orientationHandler) {
      window.removeEventListener(
        "deviceorientationabsolute",
        orientationHandler,
        true
      );
      window.removeEventListener("deviceorientation", orientationHandler, true);
      orientationHandler = null;
    }
  };
  const handlePosition = (position) => {
    const { latitude, longitude, accuracy, heading } = position.coords;
    const latlng = L.latLng(latitude, longitude);
    placeOrMovePerson(latlng, accuracy);
    if (
      !manualHeadingOverride &&
      typeof heading === "number" &&
      !Number.isNaN(heading)
    ) {
      applyHeading(heading);
    } else if (!manualHeadingOverride && lastPosition) {
      const prev = L.latLng(lastPosition.lat, lastPosition.lng);
      if (prev.distanceTo(latlng) > 3) {
        applyHeading(computeBearing(prev, latlng));
      }
    }
    lastPosition = latlng;
    if (!hasFitInitialBounds) {
      const bounds = L.latLngBounds([latlng, locations.rhu.coords]).pad(0.25);
      map.fitBounds(bounds, { maxZoom: 16 });
      hasFitInitialBounds = true;
    }
    updateRoute(latlng);
    const distanceMeters = latlng.distanceTo(L.latLng(locations.rhu.coords));
    setStatus(
      `Tracking active · ${formatDistance(distanceMeters)} (straight line) to RHU.`
    );
  };
  const handleGeoError = (err) => {
    const messages = {
      1: "Permission denied. Please allow location access in your browser to use guidance.",
      2: "Location unavailable right now. Try moving to an open area or check your connection.",
      3: "Location request timed out. Please try again.",
    };
    setStatus(messages[err.code] || `Location error: ${err.message}`);
    stopTracking();
  };
  const startTracking = () => {
    if (!("geolocation" in navigator)) {
      setStatus("Geolocation is not supported in this browser.");
      return;
    }
    setStatus("Requesting GPS permission...");
    manualHeadingOverride = false;
    startDeviceOrientation();
    watchId = navigator.geolocation.watchPosition(handlePosition, handleGeoError, {
      enableHighAccuracy: true,
      maximumAge: 2000,
      timeout: 15000,
    });
    trackBtn?.classList.add("hidden");
    stopTrackBtn?.classList.remove("hidden");
  };
  const stopTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    stopDeviceOrientation();
    if (personMarker) {
      map.removeLayer(personMarker);
      personMarker = null;
    }
    if (accuracyCircle) {
      map.removeLayer(accuracyCircle);
      accuracyCircle = null;
    }
    if (routingControl) {
      map.removeControl(routingControl);
      routingControl = null;
    }
    hideGuidance();
    lastPosition = null;
    manualHeadingOverride = false;
    hasFitInitialBounds = false;
    trackBtn?.classList.remove("hidden");
    stopTrackBtn?.classList.add("hidden");
    setStatus("Tracking stopped. Map reset to RHU area.");
  };
  trackBtn?.addEventListener("click", startTracking);
  stopTrackBtn?.addEventListener("click", stopTracking);
  const refreshMapSize = () => {
    map.invalidateSize({ pan: false });
  };
  const refreshMapSizeAfterPaint = () => {
    refreshMapSize();
    requestAnimationFrame(refreshMapSize);
  };
  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(refreshMapSizeAfterPaint);
    resizeObserver.observe(mapElement);
  }
  window.addEventListener("resize", refreshMapSizeAfterPaint);
  window.addEventListener("load", () => {
    refreshMapSizeAfterPaint();
    focusRhu();
  });
  [100, 350, 800].forEach((delay) => {
    setTimeout(refreshMapSizeAfterPaint, delay);
  });
  setTimeout(focusRhu, 150);
})();
