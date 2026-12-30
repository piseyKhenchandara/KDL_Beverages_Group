import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useLanguage } from '../../language/LanguageContext'

interface DistrictData {
  district: string
  count: number
}

interface Props {
  districtData: DistrictData[]
}

// Display names for GADM district IDs
const DISTRICT_NAMES_EN: Record<string, string> = {
  'khm.8.1_2': 'Angk Snuol',
  'khm.8.2_2': 'Kandal Stueng',
  'khm.8.3_2': 'Kaoh Thum',
  'khm.8.4_2': 'Khsach Kandal',
  'khm.8.5_2': 'Kien Svay',
  'khm.8.6_2': 'Leuk Daek',
  'khm.8.7_2': 'Lvea Aem',
  'khm.8.8_2': 'Mukh Kampul',
  'khm.8.9_2': 'Ponhea Lueu',
  'khm.8.10_2': "S'ang",
  'khm.8.11_2': 'Ta Khmao',
}

const DISTRICT_NAMES_KM: Record<string, string> = {
  'khm.8.1_2': 'អង្គស្នួល',
  'khm.8.2_2': 'កណ្តាលស្ទឹង',
  'khm.8.3_2': 'កោះធំ',
  'khm.8.4_2': 'ខ្សាច់កណ្តាល',
  'khm.8.5_2': 'កៀនស្វាយ',
  'khm.8.6_2': 'លើកដែក',
  'khm.8.7_2': 'ល្វាអែម',
  'khm.8.8_2': 'មុខកំពូល',
  'khm.8.9_2': 'ព្ញាលើ',
  'khm.8.10_2': 'ស្អាង',
  'khm.8.11_2': 'តាខ្មៅ',
}

export default function KandalMap({ districtData }: Props) {
  const { language } = useLanguage()
  const DISTRICT_NAMES = language === 'km' ? DISTRICT_NAMES_KM : DISTRICT_NAMES_EN
  const svgRef = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; name: string; count: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [geoData, setGeoData] = useState<GeoJSON.FeatureCollection | null>(null)

  useEffect(() => {
    fetch('/geo/kandal-districts.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load map data')
        return res.json()
      })
      .then((data: GeoJSON.FeatureCollection) => {
        setGeoData(data)
      })
      .catch(err => {
        console.error('KandalMap: Failed to load geometry', err)
        setError('Map data unavailable')
      })
  }, [])

  useEffect(() => {
    if (!svgRef.current || !geoData) return

    try {
      const svg = d3.select(svgRef.current)
      svg.selectAll('*').remove()

      const width = 480
      const height = 600
      const margin = 20

      svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('height', 'auto')

      const g = svg.append('g').attr('transform', `translate(${margin},${margin})`)

      const innerWidth = width - margin * 2
      const innerHeight = height - margin * 2

      // Create projection fitted to Kandal extent
      const projection = d3.geoIdentity()
        .fitSize([innerWidth, innerHeight], geoData)

      const path = d3.geoPath(projection)

      // Color scale: sequential red ramp
      const maxCount = Math.max(...districtData.map(d => d.count), 1)
      const colorScale = d3.scaleSequential()
        .domain([0, maxCount])
        .interpolator(d3.interpolateReds)

      // Draw districts
      g.selectAll('path')
        .data(geoData.features)
        .join('path')
        .attr('d', path as any)
        .attr('fill', (d: any) => {
          const districtId = d.properties?.id
          const data = districtData.find(dd => dd.district === districtId)
          return data && data.count > 0 ? colorScale(data.count) : '#F3F4F6'
        })
        .attr('stroke', '#D1D5DB')
        .attr('stroke-width', 1)
        .attr('opacity', 0.9)
        .style('cursor', 'pointer')
        .on('mouseover', function(event: any, d: any) {
          d3.select(this).attr('opacity', 1).attr('stroke', '#6B7280').attr('stroke-width', 2)
          const districtId = d.properties?.id
          const data = districtData.find(dd => dd.district === districtId)
          const [x, y] = d3.pointer(event, svgRef.current)
          setTooltip({
            x,
            y,
            name: DISTRICT_NAMES[districtId] ?? districtId,
            count: data?.count ?? 0,
          })
        })
        .on('mousemove', function(event: any) {
          const [x, y] = d3.pointer(event, svgRef.current)
          setTooltip(prev => prev ? { ...prev, x, y } : null)
        })
        .on('mouseout', function() {
          d3.select(this).attr('opacity', 0.9).attr('stroke', '#D1D5DB').attr('stroke-width', 1)
          setTooltip(null)
        })

      // Small count labels inside districts
      g.selectAll('text')
        .data(geoData.features)
        .join('text')
        .attr('x', (d: any) => (path.centroid(d as any))[0])
        .attr('y', (d: any) => (path.centroid(d as any))[1])
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .style('font-size', '14px')
        .style('font-weight', '800')
        .style('fill', '#FFFFFF')
        .style('text-shadow', '0 1px 2px rgba(0,0,0,0.5)')
        .style('pointer-events', 'none')
        .text((d: any) => {
          const districtId = d.properties?.id
          const data = districtData.find(dd => dd.district === districtId)
          return data && data.count > 0 ? `${data.count}` : ''
        })

      // Legend
      const legendG = svg.append('g').attr('transform', `translate(${width - 130},${height - 35})`)
      const legendScale = d3.scaleLinear().domain([0, maxCount]).range([0, 90])

      legendG.append('defs').append('linearGradient')
        .attr('id', 'kandal-legend-grad')
        .selectAll('stop')
        .data(d3.range(0, 1.1, 0.1))
        .join('stop')
        .attr('offset', (d: number) => `${d * 100}%`)
        .attr('stop-color', (d: number) => colorScale(d * maxCount))

      legendG.append('rect')
        .attr('width', 90)
        .attr('height', 10)
        .attr('rx', 3)
        .style('fill', 'url(#kandal-legend-grad)')

      legendG.append('text').attr('x', 0).attr('y', -4).attr('font-size', '9px').attr('fill', '#9CA3AF').text('Low')
      legendG.append('text').attr('x', 90).attr('y', -4).attr('font-size', '9px').attr('fill', '#9CA3AF').attr('text-anchor', 'end').text('High')
      legendG.append('text').attr('x', 45).attr('y', 24).attr('font-size', '9px').attr('fill', '#6B7280').attr('text-anchor', 'middle').text('Orders')
    } catch (err) {
      console.error('KandalMap: Render error', err)
      setError('Map data unavailable')
    }
  }, [geoData, districtData, DISTRICT_NAMES])

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-500">{error}</p>
      </div>
    )
  }

  if (!geoData) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-500">Loading map...</p>
      </div>
    )
  }

  // Build legend data sorted by count descending
  const legendItems = geoData.features
    .map(d => {
      const districtId = d.properties?.id
      const data = districtData.find(dd => dd.district === districtId)
      return {
        id: districtId,
        name: DISTRICT_NAMES[districtId] ?? districtId,
        count: data?.count ?? 0,
      }
    })
    .sort((a, b) => b.count - a.count)

  return (
    <div className="w-full">
      <div className="flex items-start gap-4 w-full">
        {/* Map */}
        <div className="relative flex-1 min-w-0">
          <svg ref={svgRef} className="w-full" />
          {tooltip && (
            <div
              className="absolute pointer-events-none bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-xl z-10 whitespace-nowrap"
              style={{ left: tooltip.x + 14, top: tooltip.y - 10 }}
            >
              <p className="font-bold text-sm">{tooltip.name}</p>
              <p className="text-gray-300 mt-0.5">{tooltip.count} {tooltip.count === 1 ? 'order' : 'orders'}</p>
            </div>
          )}
        </div>

        {/* District Legend — bar style matching Top Products */}
        <div className="flex-1 space-y-2 py-2">
          {legendItems.map(item => {
            const maxCount = legendItems[0]?.count || 1
            const pct = Math.max((item.count / maxCount) * 100, 20)
            return (
              <div key={item.id} className="flex items-center gap-2">
                <div className="flex-1 h-7 overflow-hidden">
                  <div
                    className="h-full transition-all duration-500 flex items-center justify-center"
                    style={{ width: `${pct}%`, backgroundColor: '#22C55E' }}
                  >
                    <span className="text-[10px] font-semibold text-white truncate px-2">{item.name}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-gray-800 tabular-nums w-5 text-right flex-shrink-0">{item.count}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
