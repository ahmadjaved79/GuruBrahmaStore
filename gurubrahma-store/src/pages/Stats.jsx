import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Download, TrendingUp, Calendar, Package } from 'lucide-react';

export default function Stats() {
  const [stats, setStats] = useState({
    totalDownloads: 0,
    todayDownloads: 0,
    weekDownloads: 0,
    monthDownloads: 0
  });
  const [versionStats, setVersionStats] = useState([]);
  const [recentDownloads, setRecentDownloads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      // Get total downloads
      const { count: totalCount } = await supabase
        .from('downloads')
        .select('*', { count: 'exact', head: true });

      // Get today's downloads
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { count: todayCount } = await supabase
        .from('downloads')
        .select('*', { count: 'exact', head: true })
        .gte('downloaded_at', today.toISOString());

      // Get this week's downloads
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const { count: weekCount } = await supabase
        .from('downloads')
        .select('*', { count: 'exact', head: true })
        .gte('downloaded_at', weekAgo.toISOString());

      // Get this month's downloads
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      const { count: monthCount } = await supabase
        .from('downloads')
        .select('*', { count: 'exact', head: true })
        .gte('downloaded_at', monthAgo.toISOString());

      setStats({
        totalDownloads: totalCount || 0,
        todayDownloads: todayCount || 0,
        weekDownloads: weekCount || 0,
        monthDownloads: monthCount || 0
      });

      // Get downloads by version
      const { data: downloadsData } = await supabase
        .from('downloads')
        .select('version');

      if (downloadsData) {
        const versionCounts = downloadsData.reduce((acc, download) => {
          acc[download.version] = (acc[download.version] || 0) + 1;
          return acc;
        }, {});

        const versionStatsArray = Object.entries(versionCounts)
          .map(([version, count]) => ({ version, count }))
          .sort((a, b) => b.count - a.count);

        setVersionStats(versionStatsArray);
      }

      // Get recent downloads
      const { data: recentData } = await supabase
        .from('downloads')
        .select('*')
        .order('downloaded_at', { ascending: false })
        .limit(10);

      if (recentData) {
        setRecentDownloads(recentData);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <p className="text-gray-500">Loading statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Download Statistics</h1>
        <p className="text-gray-600">Track your APK download performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-indigo-100 p-3 rounded-lg">
              <Download className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {stats.totalDownloads.toLocaleString()}
          </h3>
          <p className="text-sm text-gray-600">Total Downloads</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {stats.todayDownloads.toLocaleString()}
          </h3>
          <p className="text-sm text-gray-600">Today</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {stats.weekDownloads.toLocaleString()}
          </h3>
          <p className="text-sm text-gray-600">Last 7 Days</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {stats.monthDownloads.toLocaleString()}
          </h3>
          <p className="text-sm text-gray-600">Last 30 Days</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Downloads by Version */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Downloads by Version</h2>
          {versionStats.length > 0 ? (
            <div className="space-y-4">
              {versionStats.map((stat, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-indigo-100 text-indigo-600 font-semibold text-sm px-3 py-1 rounded">
                      v{stat.version}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="bg-gray-200 rounded-full h-2 w-32">
                      <div
                        className="bg-indigo-600 rounded-full h-2"
                        style={{
                          width: `${(stat.count / stats.totalDownloads) * 100}%`
                        }}
                      />
                    </div>
                    <span className="text-gray-900 font-semibold w-16 text-right">
                      {stat.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No download data available</p>
          )}
        </div>

        {/* Recent Downloads */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Downloads</h2>
          {recentDownloads.length > 0 ? (
            <div className="space-y-3">
              {recentDownloads.map((download) => (
                <div
                  key={download.id}
                  className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0"
                >
                  <div>
                    <span className="text-sm font-medium text-gray-900">
                      Version {download.version}
                    </span>
                    <p className="text-xs text-gray-500">
                      {formatDate(download.downloaded_at)}
                    </p>
                  </div>
                  <Download className="w-4 h-4 text-gray-400" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent downloads</p>
          )}
        </div>
      </div>
    </div>
  );
}
