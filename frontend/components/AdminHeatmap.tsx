'use client';

import React, { useEffect, useState } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { apiClient } from '@/lib/api';
import { Loader } from 'lucide-react';

// Use a public India TopoJSON source
const INDIA_TOPO_JSON = 'https://raw.githubusercontent.com/shantanuo/india-map/master/india-states.json';

const colorScale = scaleLinear<string>()
  .domain([0, 100])
  .range(['#fee2e2', '#b91c1c']); // Light red to dark red (or logic for literacy)

export function AdminHeatmap() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch mock demographic data for the heatmap
    const loadHeatmapData = async () => {
      try {
        const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api') + '/admin/heatmap', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      } catch (error) {
        console.error('Failed to load heatmap data', error);
      } finally {
        setLoading(false);
      }
    };
    loadHeatmapData();
  }, []);

  if (loading) return <Loader className="animate-spin mx-auto text-indigo-500 my-8" />;

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 mt-8">
      <h3 className="text-xl font-bold mb-2">India Demographic Insights</h3>
      <p className="text-sm text-slate-500 mb-6">Financial literacy scores and scam exposure risks mapped by state.</p>
      
      <div className="flex flex-col lg:flex-row gap-8 items-center">
        <div className="w-full lg:w-1/2 bg-slate-50 dark:bg-slate-900 rounded-lg p-4 overflow-hidden" style={{ height: '400px' }}>
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{ scale: 800, center: [80, 22] }} // India center
            width={800}
            height={600}
          >
            <ZoomableGroup center={[80, 22]} zoom={1.5}>
              <Geographies geography={INDIA_TOPO_JSON}>
                {({ geographies }) =>
                  geographies.map((geo) => {
                    // Match State IDs or Names
                    const stateName = geo.properties.ST_NM || geo.properties.name;
                    const d = data.find((s) => s.state === stateName) || { literacyScore: Math.random() * 50 + 20 };
                    
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={colorScale(d.literacyScore)}
                        stroke="#FFF"
                        strokeWidth={0.5}
                        style={{
                          default: { outline: 'none' },
                          hover: { fill: '#F53', outline: 'none', cursor: 'pointer' },
                          pressed: { outline: 'none' },
                        }}
                      />
                    );
                  })
                }
              </Geographies>
            </ZoomableGroup>
          </ComposableMap>
        </div>

        <div className="w-full lg:w-1/2">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="p-3">State</th>
                <th className="p-3">Users</th>
                <th className="p-3">Literacy Score</th>
                <th className="p-3 text-right">Scam Risk</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-b border-slate-200 dark:border-slate-700">
                  <td className="p-3 font-medium">{row.state}</td>
                  <td className="p-3">{row.users.toLocaleString()}</td>
                  <td className="p-3">
                    <div className="w-full bg-slate-200 rounded-full h-2.5 dark:bg-slate-700">
                      <div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${row.literacyScore}%` }}></div>
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      row.scamRisk === 'High' ? 'bg-red-100 text-red-700' :
                      row.scamRisk === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {row.scamRisk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
