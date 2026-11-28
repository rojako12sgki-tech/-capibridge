import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-7xl text-center">
          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 mb-6">
            🚀 Now in Public Beta
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6">
            The Infrastructure Layer for{" "}
            <span className="text-blue-400">API Integrations</span>
          </h1>
          <p className="text-xl text-slate-400 mb-8 max-w-3xl mx-auto">
            Capibridge helps developers build, monitor, and scale API integrations with confidence.
            Webhook recovery, API monitoring, and contract watching in one platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/docs">
              <Button variant="outline" className="px-8 py-6 text-lg">
                View Documentation
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-slate-900/30">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Everything you need for API integrations
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-blue-500/20 flex items-center justify-center mb-4">
                  <span className="text-2xl">🔗</span>
                </div>
                <CardTitle className="text-white">Webhook Recovery</CardTitle>
                <CardDescription className="text-slate-400">
                  Never lose webhook events again. Automatic retries with exponential backoff.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center mb-4">
                  <span className="text-2xl">📊</span>
                </div>
                <CardTitle className="text-white">API Monitoring</CardTitle>
                <CardDescription className="text-slate-400">
                  Monitor API health and get alerts before your users notice.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-purple-500/20 flex items-center justify-center mb-4">
                  <span className="text-2xl">👀</span>
                </div>
                <CardTitle className="text-white">Contract Watch</CardTitle>
                <CardDescription className="text-slate-400">
                  Detect breaking changes in API schemas before they break your app.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to get started?
          </h2>
          <p className="text-xl text-slate-400 mb-8">
            Join thousands of developers building better integrations with Capibridge.
          </p>
          <Link href="/signup">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg">
              Start Building for Free
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
