import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Customer registration is disabled. Accounts are for store administrators only." },
    { status: 403 }
  );
}
