import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Download, Smartphone, Shield, Zap } from 'lucide-react';

export default function Home() {
  const [apkData, setApkData] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [totalDownloads, setTotalDownloads] = useState(0);

  useEffect(() => {
    fetchLatestApk();
    fetchTotalDownloads();
  }, []);

  const fetchLatestApk = async () => {
    const { data, error } = await supabase
      .from('apk_versions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (data) {
      setApkData(data);
    }
  };

  const fetchTotalDownloads = async () => {
    const { count, error } = await supabase
      .from('downloads')
      .select('*', { count: 'exact', head: true });

    if (count !== null) {
      setTotalDownloads(count);
    }
  };

  const handleDownload = async () => {
    if (!apkData) return;

    setDownloading(true);

    try {
      // Get the signed URL for the APK file
      const { data: urlData, error: urlError } = await supabase
        .storage
        .from('apk-files')
        .createSignedUrl(apkData.file_path, 60);

      if (urlError) throw urlError;

      // Log the download
      const { error: logError } = await supabase
        .from('downloads')
        .insert([
          {
            apk_version_id: apkData.id,
            version: apkData.version,
            downloaded_at: new Date().toISOString()
          }
        ]);

      if (logError) console.error('Error logging download:', logError);

      // Trigger download
      const link = document.createElement('a');
      link.href = urlData.signedUrl;
      link.download = `GuruBrahma-${apkData.version}.apk`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Update download count
      fetchTotalDownloads();
    } catch (error) {
      console.error('Error downloading APK:', error);
      alert('Error downloading APK. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Welcome to GuruBrahma Store
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Download the official GuruBrahma APK - Fast, Secure, and Easy
        </p>
        <div className="flex justify-center items-center space-x-8 text-sm text-gray-500">
          <div className="flex items-center">
            <Download className="w-5 h-5 mr-2 text-indigo-600" />
            <span>{totalDownloads.toLocaleString()} Downloads</span>
          </div>
          {apkData && (
            <div className="flex items-center">
              <Zap className="w-5 h-5 mr-2 text-indigo-600" />
              <span>Version {apkData.version}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Download Card */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          {apkData ? (
            <>
              <div className="flex items-center justify-center mb-6">
                <div className="bg-indigo-100 p-6 rounded-full">
                  <Smartphone className="w-16 h-16 text-indigo-600" />
                </div>
              </div>

              <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
                GuruBrahma App
              </h2>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Version:</span>
                    <span className="ml-2 font-semibold text-gray-900">{apkData.version}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Size:</span>
                    <span className="ml-2 font-semibold text-gray-900">{apkData.file_size || 'N/A'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500">Released:</span>
                    <span className="ml-2 font-semibold text-gray-900">
                      {new Date(apkData.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {apkData.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">What's New</h3>
                  <p className="text-gray-600">{apkData.description}</p>
                </div>
              )}

              <button
                onClick={handleDownload}
                disabled={downloading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-lg transition duration-200 flex items-center justify-center space-x-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Download className="w-6 h-6" />
                <span>{downloading ? 'Downloading...' : 'Download APK'}</span>
              </button>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading APK information...</p>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Shield className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">Secure</h3>
            <p className="text-sm text-gray-600">100% safe and verified APK files</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Zap className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">Fast</h3>
            <p className="text-sm text-gray-600">Quick downloads and updates</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Download className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">Easy</h3>
            <p className="text-sm text-gray-600">One-click installation process</p>
          </div>
        </div>
      </div>

      {/* Installation Instructions */}
      <div className="max-w-2xl mx-auto mt-12 bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Installation Instructions</h2>
        <ol className="list-decimal list-inside space-y-3 text-gray-700">
          <li>Download the APK file by clicking the button above</li>
          <li>Open your device's Settings and enable "Install from Unknown Sources"</li>
          <li>Locate the downloaded APK file in your Downloads folder</li>
          <li>Tap the APK file to begin installation</li>
          <li>Follow the on-screen instructions to complete the installation</li>
        </ol>
      </div>
    </div>
  );
}
