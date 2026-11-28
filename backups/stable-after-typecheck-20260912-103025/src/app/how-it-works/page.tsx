import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function HowItWorksPage() {
  const steps = [
    {
      number: "01",
      title: "Connect Your Sources",
      description: "Link your APIs, webhooks, and services to Capibridge in minutes.",
      icon: "🔗"
    },
    {
      number: "02",
      title: "Configure Monitoring",
      description: "Set up monitoring rules, alerts, and recovery policies for your integrations.",
      icon: "⚙️"
    },
    {
      number: "03",
      title: "Automatic Recovery",
      description: "Capibridge automatically retries failed events and recovers from errors.",
      icon: "🔄"
    },
    {
      number: "04",
      title: "Get Notified",
      description: "Receive real-time alerts via Slack, Discord, Telegram, or email when issues occur.",
      icon: "🔔"
    }
  ];

  const features = [
    {
      title: "Webhook Recovery",
      description: "Never lose webhook events again with automatic retries and replay queue.",
      icon: "🔗"
    },
    {
      title: "API Monitoring",
      description: "Monitor API health and get alerts before your users notice downtime.",
      icon: "📊"
    },
    {
      title: "Contract Watch",
      description: "Detect breaking changes in API schemas before they break your app.",
      icon: "👀"
    },
    {
      title: "Smart Alerts",
      description: "Intelligent notifications with severity levels and quiet hours.",
      icon: "🔔"
    }
  ];

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-7xl text-center">
          <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6">
            How Capibridge Works
          </h1>
          <p className="text-xl text-slate-400 mb-8 max-w-3xl mx-auto">
            Protect your API integrations in 4 simple steps
          </p>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-20 px-6 bg-slate-900/30">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="relative">
                <div className="text-6xl font-bold text-slate-800 absolute -top-4 -left-4">
                  {step.number}
                </div>
                <div className="relative bg-slate-900/50 border border-slate-800 rounded-xl p-6 h-full">
                  <div className="text-4xl mb-4">{step.icon}</div>
                  <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-slate-400">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Powerful Features
          </h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <CardTitle className="text-white">{feature.title}</CardTitle>
                  <CardDescription className="text-slate-400">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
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
            Join thousands of developers building better integrations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" className="px-8 py-6 text-lg">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
