import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import './hr-dashboard.css';

/**
 * WeeklyAttendance
 *
 * Props:
 *   data: Array<{
 *     day: string,          // x-axis label e.g. 'Mon'
 *     Present: number,
 *     Absent: number,
 *   }>
 *   presentColor?: string   // default '#10B981'
 *   absentColor?:  string   // default '#EF4444'
 *   yMax?:         number   // default 160
 *   yTicks?:       number[] // default [0,40,80,120,160]
 */
export default function WeeklyAttendance({
  data = [],
  presentColor = '#10B981',
  absentColor  = '#EF4444',
  yMax         = 160,
  yTicks       = [0, 40, 80, 120, 160],
}) {
  return (
    <div className="hr-attendance-card">
      <h3 className="hr-card-title">Weekly Attendance</h3>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart
          data={data}
          barSize={22}
          barGap={4}
          margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#CCCCCC" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 12, fill: '#666666', fontFamily: 'Inter, Arial' }}
            axisLine={{ stroke: '#666666' }}
            tickLine={{ stroke: '#666666' }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#666666', fontFamily: 'Inter, Arial' }}
            axisLine={false}
            tickLine={false}
            domain={[0, yMax]}
            ticks={yTicks}
          />
          <Tooltip
            contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }}
          />
          <Legend
            wrapperStyle={{ fontSize: 14, paddingTop: 16, fontFamily: 'Arial' }}
            iconType="square"
            iconSize={12}
            formatter={(value) => (
              <span style={{ color: value === 'Absent' ? absentColor : presentColor }}>
                {value}
              </span>
            )}
          />
          <Bar dataKey="Present" fill={presentColor} radius={[3, 3, 0, 0]} />
          <Bar dataKey="Absent"  fill={absentColor}  radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}