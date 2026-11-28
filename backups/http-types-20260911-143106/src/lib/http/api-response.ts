import { NextResponse } from "next/server";

export function json(data: any, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export function error(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}
