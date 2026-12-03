import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Customer accounts are disabled. Accounts are for store administrators only." },
    { status: 403 }
  );
}
