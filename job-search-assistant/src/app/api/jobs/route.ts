import { NextResponse } from "next/server";
import { fetchLinkedInMatches } from "@/lib/linkedin";

export const revalidate = 0;

export async function GET() {
  try {
    const matches = await fetchLinkedInMatches();

    if (!matches.length) {
      return NextResponse.json(
        {
          jobs: [],
          message:
            "No matching postings were found right now. Try refreshing in a few minutes for fresh results.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ jobs: matches }, { status: 200 });
  } catch (error) {
    console.error("Failed to load matches", error);
    return NextResponse.json(
      {
        error:
          "We couldn’t reach LinkedIn at the moment. Please refresh shortly to try again.",
      },
      { status: 503 }
    );
  }
}
