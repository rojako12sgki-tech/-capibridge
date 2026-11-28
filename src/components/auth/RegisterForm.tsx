'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export function RegisterForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError('You must agree to the Terms of Service and Privacy Policy to proceed.');
      return;
    }
    setError('');
    // Trigger signup logic
    console.log('Registering account for:', email);
  };

  return (
    <div className=\"w-full max-w-md p-8 bg-[#121215] border border-zinc-800 rounded-xl shadow-2xl\">
      <div className=\"mb-6 text-center\">
        <h2 className=\"text-2xl font-bold tracking-tight text-white\">Create Developer Account</h2>
        <p className=\"text-sm text-zinc-400 mt-1\">Instant access to production CAPI ingestion keys</p>
      </div>

      {error && (
        <div className=\"mb-4 p-3 bg-red-950/50 border border-red-800 rounded text-xs text-red-300\">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className=\"space-y-4\">
        <div>
          <label className=\"block text-xs font-mono uppercase text-zinc-400 mb-1\">Email Address</label>
          <input
            type=\"email\"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className=\"w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded text-sm text-white focus:outline-none focus:border-blue-500 font-mono\"
            placeholder=\"developer@company.com\"
          />
        </div>

        <div>
          <label className=\"block text-xs font-mono uppercase text-zinc-400 mb-1\">Password</label>
          <input
            type=\"password\"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className=\"w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded text-sm text-white focus:outline-none focus:border-blue-500\"
            placeholder=\"••••••••••••\"
          />
        </div>

        <div className=\"flex items-start gap-2 pt-2\">
          <input
            type=\"checkbox\"
            id=\"terms\"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className=\"mt-1 rounded bg-zinc-900 border-zinc-700 text-blue-600 focus:ring-0 cursor-pointer\"
          />
          <label htmlFor=\"terms\" className=\"text-xs text-zinc-400 leading-normal select-none cursor-pointer\">
            I agree to the{' '}
            <Link href=\"/terms\" target=\"_blank\" className=\"text-blue-400 hover:underline\">
              Terms of Service
            </Link>{' '}
            and acknowledge the{' '}
            <Link href=\"/privacy\" target=\"_blank\" className=\"text-blue-400 hover:underline\">
              Privacy Policy & DPA
            </Link>.
          </label>
        </div>

        <button
          type=\"submit\"
          disabled={!agreed}
          className=\"w-full py-2.5 mt-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition duration-150\"
        >
          Initialize Account & Generate Keys
        </button>
      </form>
    </div>
  );
}
