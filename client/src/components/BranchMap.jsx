import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function BranchMap({ branches, selectedBranch, onSelectBranch }) {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersLayerRef = useRef(null);

    // 1. Initialize the map once on mount
    useEffect(() => {
        if (!mapContainerRef.current || mapInstanceRef.current) return;

        const map = L.map(mapContainerRef.current, {
            center: [selectedBranch.lat, selectedBranch.lng],
            zoom: 14,
            zoomControl: false,
            scrollWheelZoom: false,
            attributionControl: false
        });

        // Clean light map style without an API key (OpenStreetMap + subtle desaturate filter for modern UI)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            className: 'urbanride-map-tiles'
        }).addTo(map);

        // Subtle +/- zoom controls in the bottom-right corner
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        // Subtle minimal attribution in the corner
        L.control
            .attribution({ prefix: false, position: 'bottomleft' })
            .addAttribution('© OpenStreetMap')
            .addTo(map);

        markersLayerRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;

        // Responsiveness: automatically refresh map dimensions when container width changes
        const resizeObserver = new ResizeObserver(() => {
            map.invalidateSize();
        });
        resizeObserver.observe(mapContainerRef.current);

        return () => {
            resizeObserver.disconnect();
            map.remove();
            mapInstanceRef.current = null;
        };
    }, []);

    // 2. Render custom UrbanRide markers and smoothly pan the camera
    useEffect(() => {
        const map = mapInstanceRef.current;
        const markersLayer = markersLayerRef.current;
        if (!map || !markersLayer) return;

        markersLayer.clearLayers();

        branches.forEach((branch) => {
            const isActive = branch.city === selectedBranch.city;

            const customIcon = L.divIcon({
                className: 'urbanride-custom-pin',
                html: isActive
                    ? `
                        <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
                            <div style="background:#020617;color:#ffffff;padding:5px 11px;border-radius:9999px;font-size:11px;font-weight:700;letter-spacing:0.02em;white-space:nowrap;box-shadow:0 10px 25px rgba(2,6,23,0.28);border:1.5px solid rgba(255,255,255,0.18);display:flex;align-items:center;gap:6px;">
                                <span style="width:7px;height:7px;border-radius:9999px;background:#10b981;display:inline-block;"></span>
                                UrbanRide ${branch.city}
                            </div>
                            <div style="width:2px;height:8px;background:#020617;"></div>
                            <div style="width:12px;height:12px;border-radius:9999px;background:#020617;border:2.5px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>
                        </div>
                    `
                    : `
                        <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;" title="UrbanRide ${branch.city}">
                            <div style="width:14px;height:14px;border-radius:9999px;background:#ffffff;border:3px solid #334155;box-shadow:0 2px 6px rgba(15,23,42,0.25);"></div>
                        </div>
                    `,
                iconSize: [0, 0],
                iconAnchor: [0, 0]
            });

            const marker = L.marker([branch.lat, branch.lng], {
                icon: customIcon,
                zIndexOffset: isActive ? 1000 : 100
            });

            marker.on('click', () => {
                if (onSelectBranch) onSelectBranch(branch);
            });

            marker.addTo(markersLayer);
        });

        // Smooth camera transition to the selected branch
        map.flyTo([selectedBranch.lat, selectedBranch.lng], 14, {
            duration: 0.85,
            easeLinearity: 0.25
        });
    }, [branches, selectedBranch, onSelectBranch]);

    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${selectedBranch.lat},${selectedBranch.lng}`;

    return (
        <div className="relative w-full h-72 sm:h-80 lg:h-[360px] bg-slate-100 overflow-hidden">
            <div ref={mapContainerRef} className="w-full h-full z-0" />

            {/* Top-left subtle badge showing the active city */}
            <div className="absolute top-3.5 left-3.5 z-[400] bg-white/95 backdrop-blur-xs border border-slate-200/80 px-3 py-1.5 rounded-xl shadow-xs flex items-center gap-2 pointer-events-none">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-900">
                    {selectedBranch.city} Branch
                </span>
            </div>

            {/* Top-right "Open in Google Maps" link */}
            <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-3.5 right-3.5 z-[400] bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
                <span>Directions</span>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
            </a>

            {/* Subtle styling of map tiles and controls for a modern, light appearance */}
            <style>{`
                .urbanride-map-tiles {
                    filter: grayscale(65%) contrast(95%) brightness(103%);
                }
                .leaflet-control-zoom {
                    border: 1px solid rgba(226, 232, 240, 0.9) !important;
                    border-radius: 12px !important;
                    overflow: hidden;
                    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08) !important;
                }
                .leaflet-control-zoom a {
                    color: #0f172a !important;
                    background: rgba(255, 255, 255, 0.95) !important;
                    width: 30px !important;
                    height: 30px !important;
                    line-height: 28px !important;
                    font-weight: 700 !important;
                }
                .leaflet-control-zoom a:hover {
                    background: #f8fafc !important;
                }
                .leaflet-control-attribution {
                    background: rgba(255, 255, 255, 0.75) !important;
                    backdrop-filter: blur(4px);
                    padding: 2px 8px !important;
                    border-radius: 6px;
                    margin: 6px !important;
                    font-size: 10px !important;
                    color: #64748b !important;
                }
            `}</style>
        </div>
    );
}

export default BranchMap;