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

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            className: 'urbanride-map-tiles'
        }).addTo(map);

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        L.control
            .attribution({ prefix: false, position: 'bottomleft' })
            .addAttribution('© OpenStreetMap')
            .addTo(map);

        markersLayerRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;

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
                            <div style="background:#0f172a;color:#ffffff;padding:5px 10px;border-radius:8px;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 4px 12px rgba(15,23,42,0.2);display:flex;align-items:center;gap:6px;">
                                <span style="width:6px;height:6px;border-radius:9999px;background:#10b981;display:inline-block;"></span>
                                UrbanRide ${branch.city}
                            </div>
                            <div style="width:2px;height:7px;background:#0f172a;"></div>
                            <div style="width:10px;height:10px;border-radius:9999px;background:#0f172a;border:2px solid #ffffff;box-shadow:0 1px 4px rgba(15,23,42,0.3);"></div>
                        </div>
                    `
                    : `
                        <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;" title="UrbanRide ${branch.city}">
                            <div style="width:12px;height:12px;border-radius:9999px;background:#ffffff;border:2.5px solid #334155;box-shadow:0 1px 4px rgba(15,23,42,0.2);"></div>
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

        map.flyTo([selectedBranch.lat, selectedBranch.lng], 14, {
            duration: 0.75,
            easeLinearity: 0.25
        });
    }, [branches, selectedBranch, onSelectBranch]);

    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${selectedBranch.lat},${selectedBranch.lng}`;

    return (
        <div className="relative w-full h-72 sm:h-80 lg:h-[360px] bg-slate-100 overflow-hidden">
            <div ref={mapContainerRef} className="w-full h-full z-0" />

            {/* Active city badge */}
            <div className="absolute top-3.5 left-3.5 z-[400] bg-white/95 border border-slate-200/80 px-3 py-1.5 rounded-lg flex items-center gap-2 pointer-events-none">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-slate-900">
                    {selectedBranch.city} Branch
                </span>
            </div>

            {/* Open in Google Maps link */}
            <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-3.5 right-3.5 z-[400] bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
                <span>Directions</span>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
            </a>

            <style>{`
                .urbanride-map-tiles {
                    filter: grayscale(60%) contrast(96%) brightness(102%);
                }
                .leaflet-control-zoom {
                    border: 1px solid rgba(226, 232, 240, 0.9) !important;
                    border-radius: 8px !important;
                    overflow: hidden;
                    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06) !important;
                }
                .leaflet-control-zoom a {
                    color: #0f172a !important;
                    background: #ffffff !important;
                    width: 28px !important;
                    height: 28px !important;
                    line-height: 26px !important;
                    font-weight: 600 !important;
                }
                .leaflet-control-zoom a:hover {
                    background: #f8fafc !important;
                }
                .leaflet-control-attribution {
                    background: rgba(255, 255, 255, 0.85) !important;
                    padding: 2px 7px !important;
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