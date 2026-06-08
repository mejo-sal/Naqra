import React, { useState } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  FunnelChart, Funnel, LabelList,
  PieChart, Pie, Cell
} from 'recharts';
import {
  Users,
  TrendingUp,
  Target,
  Clock
} from "lucide-react";

import '../../styles/shared/Analytics.css';

export default function Analytics() {
  const [activeTab, setActiveTab] = useState('Financial');

  const tabs = [
    { id: 'Financial', label: 'Financial' },
    { id: 'Performance', label: 'Performance' },
    { id: 'Employees', label: 'Employees' },
    { id: 'Sales', label: 'Sales' }
  ];

  // Quarterly data for Bar + Line chart
  const quarterlyData = [
    { quarter: 'Q1', revenue: 120000, profit: 25000, growth: 5.2 },
    { quarter: 'Q2', revenue: 150000, profit: 32000, growth: 8.1 },
    { quarter: 'Q3', revenue: 180000, profit: 42000, growth: 12.3 },
    { quarter: 'Q4', revenue: 220000, profit: 55000, growth: 15.7 }
  ];

  // Monthly data for Area chart (stacked)
  const monthlyData = [
    { month: 'Jan', revenue: 35000, expenses: 25000, profit: 10000 },
    { month: 'Feb', revenue: 42000, expenses: 30000, profit: 12000 },
    { month: 'Mar', revenue: 48000, expenses: 32000, profit: 16000 },
    { month: 'Apr', revenue: 41000, expenses: 29000, profit: 12000 },
    { month: 'May', revenue: 52000, expenses: 35000, profit: 17000 },
    { month: 'Jun', revenue: 58000, expenses: 38000, profit: 20000 }
  ];

  const salesFunnelData = [
    { value: 100, name: 'Leads', fill: '#8884d8' },
    { value: 80, name: 'Qualified', fill: '#83a6ed' },
    { value: 50, name: 'Proposal', fill: '#8dd1e1' },
    { value: 40, name: 'Negotiation', fill: '#82ca9d' },
    { value: 26, name: 'Closed', fill: '#a4de6c' },
  ];

  const productSalesData = [
    { name: 'Smartphones', value: 4500 },
    { name: 'Laptops', value: 3200 },
    { name: 'Accessories', value: 2100 },
    { name: 'Audio', value: 1800 },
    { name: 'Tablets', value: 1200 }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

  return (
    <div className="analytics notifications-page">
      {/* Page Header */}

      <div className="page-header">
          <h2 className="emp-heading">Advanced Analytics</h2>
          <p className="emp-subheading">
            Comprehensive business insights and performance metrics
          </p>
      </div>

      {/* Top Cards - 4 statistic cards */}
      <div className="analytics-cards">

        <div className="analytics-card analytics-card-green">
          <div className="analytics-card-title">
            YTD
            <br />
            Revenue
            <br />
            Growth
            <div className="analytics-icon-wrapper">
              <TrendingUp size={22} />
            </div>
          </div>
          <div className="analytics-card-value">
            +23.5%
          </div>
          <div className="analytics-card-description">
            Compared to last year
          </div>
        </div>

        <div className="analytics-card analytics-card-blue">
          <div className="analytics-card-title">
            Team Productivity
            <div className="analytics-icon-wrapper">
              <Users size={22} />
            </div>
          </div>
          <div className="analytics-card-value">
            92%
          </div>
          <div className="analytics-card-description">
            Average across departments
          </div>
        </div>

        <div className="analytics-card analytics-card-purple">
          <div className="analytics-card-title">
            Goal Achievement
            <div className="analytics-icon-wrapper">
              <Target size={22} />
            </div>
          </div>
          <div className="analytics-card-value">
            87/100
          </div>
          <div className="analytics-card-description">
            Objectives completed
          </div>
        </div>

        <div className="analytics-card analytics-card-orange">
          <div className="analytics-card-title">
            Avg. Project Time
            <div className="analytics-icon-wrapper">
              <Clock size={22} />
            </div>
          </div>
          <div className="analytics-card-value">
            14 days
          </div>
          <div className="analytics-card-description">
            2 days faster than Q3
          </div>
        </div>

      </div>

      {/* Filter Tabs */}
      <div className="analytics-filter-tabs">
        {tabs.map(tab => (
          <div
            key={tab.id}
            className={`analytics-tab ${activeTab === tab.id ? 'analytics-tab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* Tab Content */}
      <div className={`tab-content-wrapper ${activeTab.toLowerCase()}-content`}>
        {activeTab === 'Financial' && (
          <div className={`tab-content ${activeTab === 'Financial' ? 'active' : ''}`}>
            <div className="analytics-charts financial-charts">

              {/* User Growth Chart */}
              <div className="analytics-chart-box">
                <h4>Quarterly Revenue & Profit</h4>
                <p>Year-over-year comparison with growth rate</p>

                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <BarChart data={quarterlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="quarter" axisLine={false} tickLine={false} tickMargin={10} fontSize={13} fontWeight={500} />
                      <YAxis axisLine={false} tickLine={false} tickMargin={10} fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
                      <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} name="Profit" />
                      <Line type="monotone" dataKey="growth" stroke="#f59e0b" strokeWidth={3} name="Growth (%)" dot={{ fill: '#f59e0b', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Revenue Analytics */}
              <div className="analytics-chart-box">
                <h4>Monthly Financial Breakdown</h4>
                <p>Revenue, expenses, and profit margins</p>

                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <AreaChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} fontSize={13} fontWeight={500} />
                      <YAxis axisLine={false} tickLine={false} tickMargin={10} fontSize={12} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" stackId="1" stroke="#3b82f6" fill="url(#revenueFill)" strokeWidth={2} name="Revenue" />
                      <Area type="monotone" dataKey="expenses" stackId="1" stroke="#ef4444" fill="url(#expensesFill)" strokeWidth={2} name="Expenses" />
                      <Area type="monotone" dataKey="profit" stackId="1" stroke="#10b981" fill="url(#profitFill)" strokeWidth={2} name="Profit" />
                      <defs>
                        <linearGradient id="revenueFill" x="0%" y="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="expensesFill" x="0%" y="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="profitFill" x="0%" y="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {activeTab === 'Performance' && (
          <div className={`tab-content performance-content ${activeTab === 'Performance' ? 'active' : ''}`}>
            <div className="analytics-charts performance-charts">

              <div className="analytics-chart-box">
                <h4>Performance vs Target</h4>
                <p>Current performance compared to set targets</p>
                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <RadarChart outerRadius={90} dataKey="subject" data={[
                      { subject: 'Sales', performance: 85, target: 90 },
                      { subject: 'Efficiency', performance: 78, target: 80 },
                      { subject: 'Quality', performance: 90, target: 95 },
                      { subject: 'Employee Engagement', performance: 88, target: 90 },
                      { subject: 'Innovation', performance: 82, target: 85 }
                    ]}>
                      <PolarGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <PolarAngleAxis dataKey="subject" fontSize={12} fontWeight={500} />
                      <PolarRadiusAxis tick={false} />
                      <Tooltip />
                      <Radar name="Performance" dataKey="performance" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} dot />
                      <Radar name="Target" dataKey="target" stroke="#10b981" strokeWidth={2} fill="#10b981" fillOpacity={0.1} dot />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="analytics-chart-box">
                <h4>Department Performance</h4>
                <p>Revenue generation and efficiency by department</p>
                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <BarChart layout="vertical" data={[
                      { department: 'Sales', value: 100 },
                      { department: 'Marketing', value: 45 },
                      { department: 'Operations', value: 70 },
                      { department: 'IT', value: 35 }
                    ]} margin={{ top: 20, right: 30, left: 80, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis type="number" axisLine={false} tickLine={false} tickMargin={10} fontSize={12} />
                      <YAxis dataKey="department" type="category" axisLine={false} tickLine={false} tickMargin={10} fontSize={13} fontWeight={500} width={80} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {activeTab === 'Employees' && (
          <div className={`tab-content ${activeTab === 'Employees' ? 'active' : ''}`}>
            <div className="analytics-charts">
              <div className="analytics-chart-box">
                <h4>Employee Metrics Trends</h4>
                <p>Productivity, satisfaction, and retention over time</p>
                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <LineChart data={[
                      { month: 'Jan', productivity: 78, satisfaction: 85, retention: 95 },
                      { month: 'Feb', productivity: 82, satisfaction: 88, retention: 97 },
                      { month: 'Mar', productivity: 85, satisfaction: 84, retention: 94 },
                      { month: 'Apr', productivity: 88, satisfaction: 89, retention: 98 },
                      { month: 'May', productivity: 90, satisfaction: 91, retention: 99 },
                      { month: 'Jun', productivity: 92, satisfaction: 93, retention: 98 }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} fontSize={13} fontWeight={500} />
                      <YAxis axisLine={false} tickLine={false} tickMargin={10} fontSize={12} />
                      <Tooltip />
                      <Line type="monotone" dataKey="productivity" stroke="#3b82f6" strokeWidth={3} name="Productivity" dot activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="satisfaction" stroke="#10b981" strokeWidth={3} name="Satisfaction" dot activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="retention" stroke="#f59e0b" strokeWidth={3} name="Retention" dot activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="analytics-chart-box">
                <h4>Department Headcount & Output</h4>
                <p>Employee distribution and revenue per department</p>
                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <BarChart data={[
                      { department: 'Sales', headcount: 25, revenue: 120000 },
                      { department: 'Marketing', headcount: 15, revenue: 45000 },
                      { department: 'Operations', headcount: 40, revenue: 85000 },
                      { department: 'IT', headcount: 12, revenue: 32000 }
                    ]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="department" axisLine={false} tickLine={false} tickMargin={10} fontSize={13} fontWeight={500} angle={-45} textAnchor="end" height={80} />
                      <YAxis axisLine={false} tickLine={false} tickMargin={10} fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="headcount" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Headcount" />
                      <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Sales' && (
          <div className={`tab-content sales-content ${activeTab === 'Sales' ? 'active' : ''}`}>
            <div className="analytics-charts">
              {/* Sales Funnel Chart */}
              <div className="analytics-chart-box">
                <h4>Sales Funnel</h4>
                <p>Conversion rates from Lead to Closed Deal</p>
                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <FunnelChart>
                      <Tooltip />
                      <Funnel
                        dataKey="value"
                        data={salesFunnelData}
                        isAnimationActive
                      >
                        <LabelList position="right" fill="#6a7282" stroke="none" dataKey="name" />
                      </Funnel>
                    </FunnelChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Product Category Distribution */}
              <div className="analytics-chart-box">
                <h4>Product Performance</h4>
                <p>Revenue distribution by product category</p>
                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={productSalesData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {productSalesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Sales Trend */}
              <div className="analytics-chart-box" style={{ gridColumn: 'span 2' }}>
                <h4>Monthly Sales Trend</h4>
                <p>Year-to-date sales performance tracking</p>
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} />
                      <YAxis axisLine={false} tickLine={false} tickMargin={10} />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#salesGradient)" name="Sales Revenue" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
