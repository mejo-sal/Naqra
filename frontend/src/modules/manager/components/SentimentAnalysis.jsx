import React, { useState, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  MessageCircle,
  Star,
  TrendingUp,
  Calendar,
  MessageSquare,
  Minus,
  TrendingDown,
  ThumbsUp,
  AlertTriangle,
  Search,
  Filter
} from "lucide-react";

import './SentimentAnalysis.css';

export default function SentimentAnalysis() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [filterSentiment, setFilterSentiment] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Centralized Data Source
  const initialComments = [
    { id: 1, name: 'Menna Ashraf', sentiment: 'neutral', text: 'Product is okay, but I expected better quality for the price.', date: 'Jun 9, 2025', rating: 3, tags: ['Pricing'] },
    { id: 2, name: 'Ahmed Hany', sentiment: 'negative', text: 'Disappointed with the lack of customer service communication.', date: 'Jun 9, 2025', rating: 1, tags: ['Customer service'] },
    { id: 3, name: 'Tarek Metwally', sentiment: 'positive', text: 'The financial projections seem optimistic. A more professional approach than others.', date: 'Jun 9, 2025', rating: 5, tags: ['Product quality', 'Fast shipping'] },
    { id: 4, name: 'Sara Ali', sentiment: 'positive', text: 'Amazing experience! The support team was very helpful.', date: 'Jun 8, 2025', rating: 5, tags: ['Customer service'] },
    { id: 5, name: 'Omar Khaled', sentiment: 'negative', text: 'The app crashes frequently on my device. Needs fix.', date: 'Jun 8, 2025', rating: 2, tags: ['App Performance'] },
    { id: 6, name: 'Laila Hassan', sentiment: 'neutral', text: 'Average service. Not bad but could be better.', date: 'Jun 7, 2025', rating: 3, tags: ['General'] },
    { id: 7, name: 'Zaid Nour', sentiment: 'positive', text: 'Best investment I have made this year. Highly recommend!', date: 'Jun 7, 2025', rating: 5, tags: ['Value'] },
  ];

  // Dynamic Stats Calculation
  const stats = useMemo(() => {
    const total = initialComments.length;
    const avgRating = (initialComments.reduce((acc, c) => acc + c.rating, 0) / total).toFixed(1);

    const sentimentCounts = initialComments.reduce((acc, c) => {
      acc[c.sentiment] = (acc[c.sentiment] || 0) + 1;
      return acc;
    }, { positive: 0, neutral: 0, negative: 0 });

    const distribution = {
      positive: { count: sentimentCounts.positive, percent: ((sentimentCounts.positive / total) * 100).toFixed(1) },
      neutral: { count: sentimentCounts.neutral, percent: ((sentimentCounts.neutral / total) * 100).toFixed(1) },
      negative: { count: sentimentCounts.negative, percent: ((sentimentCounts.negative / total) * 100).toFixed(1) },
    };

    // Mock category data for chart based on tags
    const categories = {};
    initialComments.forEach(c => {
      c.tags.forEach(tag => {
        categories[tag] = (categories[tag] || 0) + 1;
      });
    });
    const pieData = Object.keys(categories).map((name, i) => ({
      name,
      value: categories[name],
      fill: ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'][i % 5]
    }));

    return { total, avgRating, distribution, pieData };
  }, [initialComments]);

  // Filtering Logic
  const filteredComments = useMemo(() => {
    return initialComments.filter(comment => {
      const matchesSentiment = filterSentiment === 'all' || comment.sentiment === filterSentiment;
      const matchesSearch = comment.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comment.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSentiment && matchesSearch;
    });
  }, [filterSentiment, searchQuery, initialComments]);

  const handleSentimentClick = (sentiment) => {
    setFilterSentiment(prev => prev === sentiment ? 'all' : sentiment);
    setActiveTab('comments');
  };

  return (
    <div className="sentiment-analysis-container">
      {/* Header */}
      <div className="sentiment-header">
        <h2 className="sentiment-title">Sentiment Analysis</h2>
        <p className="sentiment-subtitle">Ai powered sentiment analysis and customer insights</p>
      </div>

      {/* Stats Cards */}
      <div className="sentiment-stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Total Comments</span>
            <MessageSquare className="stat-icon gray" size={18} />
          </div>
          <div className="stat-value">1400</div>
          <div className="stat-subtext">Across {stats.total} consultations</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Average Rating</span>
            <Star className="stat-icon yellow-fill" size={18} fill="#F0B100" />
          </div>
          <div className="stat-value">{stats.avgRating}</div>
          <div className="stat-stars-row">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} fill={i < Math.floor(stats.avgRating) ? "#F0B100" : "transparent"} color={i < Math.floor(stats.avgRating) ? "#F0B100" : "#D1D5DC"} />
            ))}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Avg. Sentiment Score</span>
            <TrendingUp className="stat-icon green" size={18} />
          </div>
          <div className="stat-value green-text">+0.13</div>
          <div className="stat-subtext">Range: -1.0 to +1.0</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Analysis Confidence</span>
            <Calendar className="stat-icon gray" size={18} />
          </div>
          <div className="stat-value">98.5%</div>
          <div className="stat-subtext">Based on AI validation</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sentiment-tabs-bar">
        <div className="tabs-inner">
          <button
            className={`sentiment-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <TrendingUp size={16} />
            Dashboard
          </button>
          <button
            className={`sentiment-tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
            onClick={() => setActiveTab('comments')}
          >
            <MessageSquare size={16} />
            Comments (1400)
          </button>
        </div>
      </div>

      {/* Dynamic Content */}
      <div className="sentiment-content-area">
        {activeTab === 'dashboard' ? (
          <div className="sentiment-dashboard-view">
            <div className="sentiment-charts-row">
              {/* Feedback by Category */}
              <div className="sentiment-chart-card">
                <h3 className="card-inner-title">Feedback by Category</h3>
                <div className="chart-wrapper">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={stats.pieData}
                        cx="50%"
                        cy="50%"
                        outerRadius={110}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {stats.pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AI Insights */}
              <div className="sentiment-chart-card">
                <h3 className="card-inner-title">AI Insights & Recommendations</h3>
                <div className="insights-list">
                  <div className="insight-item positive">
                    <div className="insight-icon-box">
                      <ThumbsUp size={18} />
                    </div>
                    <div className="insight-text-box">
                      <h4>Excellent Customer Service</h4>
                      <p>92% of feedback mentions positive customer service experience. Continue current training programs.</p>
                    </div>
                  </div>

                  <div className="insight-item warning">
                    <div className="insight-icon-box">
                      <AlertTriangle size={18} />
                    </div>
                    <div className="insight-text-box">
                      <h4>Delivery Time Concern</h4>
                      <p>15% of feedback mentions delivery delays. Consider reviewing logistics.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sentiment Distribution Section */}
            <div className="sentiment-distribution-card">
              <div className="distribution-header">
                <h3 className="distribution-title">Sentiment Distribution</h3>
                <p className="distribution-subtitle">Click on a row to filter comments by sentiment</p>
              </div>

              <div className="distribution-list">
                {['positive', 'neutral', 'negative'].map((type) => (
                  <div
                    key={type}
                    className={`distribution-row interactive ${filterSentiment === type ? 'active-filter' : ''}`}
                    onClick={() => handleSentimentClick(type)}
                  >
                    <div className="row-info-top">
                      <div className={`sentiment-badge-small ${type}`}>
                        {type === 'positive' && <TrendingUp size={12} />}
                        {type === 'neutral' && <Minus size={12} />}
                        {type === 'negative' && <TrendingDown size={12} />}
                        <span style={{ textTransform: 'capitalize' }}>{type}</span>
                      </div>
                      <span className="comment-count">{stats.distribution[type].count} comments</span>
                      <span className="percentage-text">{stats.distribution[type].percent}%</span>
                    </div>
                    <div className="progress-track">
                      <div className={`progress-fill ${type}`} style={{ width: `${stats.distribution[type].percent}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="recent-activity-card">
            <div className="activity-header">
              <div className="header-text">
                <h3 className="activity-title">
                  {filterSentiment !== 'all' ? `Comments: ${filterSentiment}` : 'Recent Activity'}
                </h3>
                <p className="activity-subtitle">Latest comments and their sentiment analysis</p>
              </div>
            </div>

            <div className="activity-list">
              {filteredComments.length > 0 ? (
                filteredComments.map((comment, index) => (
                  <div
                    key={comment.id}
                    className="comment-item-box"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="comment-header-row">
                      <span className="commenter-name">{comment.name}</span>
                      <div className={`sentiment-pill ${comment.sentiment}`}>
                        {comment.sentiment === 'neutral' && <Minus size={12} />}
                        {comment.sentiment === 'negative' && <TrendingDown size={12} />}
                        {comment.sentiment === 'positive' && <TrendingUp size={12} />}
                        {comment.sentiment}
                      </div>
                    </div>

                    <p className="comment-body-text">{comment.text}</p>
                    <div className="comment-date-row">{comment.date}</div>

                    <div className="comment-footer-row">
                      <div className="comment-stars-row">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            fill={i < comment.rating ? "#F0B100" : "transparent"}
                            color={i < comment.rating ? "#F0B100" : "#D1D5DC"}
                          />
                        ))}
                      </div>
                      <div className="comment-tags-row">
                        {comment.tags.map((tag, idx) => (
                          <span key={idx} className="comment-tag-badge">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-results">
                  <AlertTriangle size={48} />
                  <p>No comments found matching your criteria.</p>
                  <button onClick={() => { setSearchQuery(''); setFilterSentiment('all'); }}>Reset all filters</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
