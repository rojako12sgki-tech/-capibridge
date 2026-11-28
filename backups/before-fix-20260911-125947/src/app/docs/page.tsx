export default function DocsPage() {
  return (
    <main className="min-h-screen py-20">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-4xl font-bold text-white mb-8">API Documentation</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Authentication</h2>
            <p className="text-slate-400 mb-4">
              All API requests require authentication using Bearer tokens.
            </p>
            <pre className="bg-slate-950 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto">
{`Authorization: Bearer YOUR_API_KEY`}
            </pre>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Webhooks</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium text-white mb-2">POST /api/webhooks</h3>
                <p className="text-slate-400 mb-2">Create a new webhook</p>
                <pre className="bg-slate-950 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto">
{`{
  "name": "My Webhook",
  "source": "stripe.com",
  "destination": "https://myapp.com/webhooks/stripe"
}`}
                </pre>
              </div>

              <div>
                <h3 className="text-lg font-medium text-white mb-2">GET /api/webhooks</h3>
                <p className="text-slate-400 mb-2">List all webhooks</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Monitoring</h2>
            
            <div>
              <h3 className="text-lg font-medium text-white mb-2">POST /api/monitoring</h3>
              <p className="text-slate-400 mb-2">Create a new API monitor</p>
              <pre className="bg-slate-950 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto">
{`{
  "name": "Payment API",
  "url": "https://api.example.com/payments",
  "method": "GET",
  "interval": 300
}`}
              </pre>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
