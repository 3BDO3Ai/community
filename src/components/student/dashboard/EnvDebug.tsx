"use client";

export default function EnvDebug() {
  return (
    <div className="fixed top-4 left-4 bg-purple-900 text-white p-3 rounded-lg text-xs max-w-xs z-50 border-2 border-purple-500 font-mono">
      <h3 className="font-bold text-purple-300 mb-2">🌍 Environment Variables</h3>
      <div className="space-y-1">
        <div>
          <span className="text-purple-300">API Endpoint:</span>
          <br />
          <span className="text-yellow-300 text-xs break-all">
            {process.env.NEXT_PUBLIC_API_ENDPOINT || "❌ UNDEFINED"}
          </span>
        </div>
        <div>
          <span className="text-purple-300">API Key:</span>
          <br />
          <span className="text-yellow-300">
            {process.env.NEXT_PUBLIC_API_KEY 
              ? `✅ ${process.env.NEXT_PUBLIC_API_KEY.substring(0, 10)}...` 
              : "❌ UNDEFINED"}
          </span>
        </div>
        <div>
          <span className="text-purple-300">Node Env:</span>
          <br />
          <span className="text-yellow-300">
            {process.env.NODE_ENV || "❌ UNDEFINED"}
          </span>
        </div>
      </div>
    </div>
  );
}
