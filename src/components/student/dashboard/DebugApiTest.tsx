"use client";

import { useEffect, useState } from "react";
import { api } from "@/services/api/auth.api";
import Cookies from "js-cookie";

export default function DebugApiTest() {
  const [status, setStatus] = useState<string>("Loading...");
  const [fullUrl, setFullUrl] = useState<string>("");
  const [token, setToken] = useState<string>("");
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const test = async () => {
      try {
        const tokenValue = Cookies.get("token");
        setToken(tokenValue ? `${tokenValue.substring(0, 20)}...` : "NOT FOUND");
        
        console.log("[DEBUG] Starting API test...");
        console.log("[DEBUG] Base URL:", process.env.NEXT_PUBLIC_API_ENDPOINT);
        console.log("[DEBUG] API Key present:", !!process.env.NEXT_PUBLIC_API_KEY);
        console.log("[DEBUG] Token present:", !!tokenValue);
        
        const fullUrlGenerated = `${process.env.NEXT_PUBLIC_API_ENDPOINT}/panel/dashboard/analytics`;
        setFullUrl(fullUrlGenerated);
        console.log("[DEBUG] Full URL:", fullUrlGenerated);
        
        const response = await api.get("/panel/dashboard/analytics");
        
        console.log("[DEBUG] API Response Status:", response.status);
        console.log("[DEBUG] API Response Headers:", response.headers);
        console.log("[DEBUG] API Response Data Type:", typeof response.data);
        console.log("[DEBUG] API Response:", response.data);
        
        // Check if response is HTML
        if (typeof response.data === 'string' && response.data.includes('<!DOCTYPE')) {
          throw new Error('Received HTML instead of JSON. Likely redirected to login page.');
        }
        
        setStatus("Success!");
        setData(response.data);
      } catch (err: any) {
        console.error("[DEBUG] API Error:", err);
        setStatus("Error!");
        setError({
          message: err.message,
          status: err.response?.status,
          statusText: err.response?.statusText,
          url: fullUrl,
          dataType: typeof err.response?.data,
          dataPreview: typeof err.response?.data === 'string' 
            ? err.response.data.substring(0, 200) 
            : JSON.stringify(err.response?.data).substring(0, 200),
        });
      }
    };

    // Small delay to ensure hydration
    const timer = setTimeout(test, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs max-w-md max-h-96 overflow-auto z-50 font-mono">
      <h3 className="font-bold mb-2 text-yellow-400">🔍 API Debug: {status}</h3>
      
      <div className="mb-3 border-b border-gray-600 pb-2">
        <p className="text-blue-400">Token: <span className="text-white">{token}</span></p>
        <p className="text-blue-400 break-words">URL: <span className="text-white text-xs">{fullUrl}</span></p>
      </div>
      
      {error && (
        <div className="text-red-400 mb-4">
          <p>❌ Error: {error.message}</p>
          <p>Status: {error.status}</p>
          <p>Data Type: {error.dataType}</p>
          <p className="text-xs bg-red-900 p-1 mt-1 rounded break-words">
            {error.dataPreview}
          </p>
        </div>
      )}
      {data && !error && (
        <div className="text-green-400">
          <p>✅ Data received:</p>
          <pre className="text-xs overflow-auto bg-green-900 p-1 rounded">
            {JSON.stringify(data, null, 2).substring(0, 300)}
          </pre>
        </div>
      )}
    </div>
  );
}
