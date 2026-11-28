import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-800/80 bg-neutral-950/80 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Anchor */}
        <Link href="/" className="flex items-center gap-3 group">
          <BrandLogo size={34} />
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-wider text-white uppercase group-hover:text-cyan-400 transition-colors">
              CapiBridge
            </span>
          </div>
          <Badge variant="outline" className="hidden sm:inline-flex text-[10px] uppercase font-mono tracking-widest border-cyan-500/30 text-cyan-400">
            PROD
          </Badge>
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-400">
          <Link href="#infrastructure" className="hover:text-cyan-400 transition-colors">
            Infrastructure
          </Link>
          <Link href="#webhooks" className="hover:text-cyan-400 transition-colors">
            Webhooks
          </Link>
          <Link href="#security" className="hover:text-cyan-400 transition-colors">
            Security
          </Link>
          <Link href="#docs" className="hover:text-cyan-400 transition-colors">
            Docs
          </Link>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="text-neutral-300 hover:text-white">
            Console
          </Button>
          <Button variant="glow" size="sm" className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border-cyan-400/40">
            <span>Connect API</span>
            <ArrowUpRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </header>
  );
}
