import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";
import { getAttractions, getHotels, getFoodPlaces } from "@/lib/data/loader";

// Initialize OpenAI only if API key is available
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export async function POST(req: NextRequest) {
  try {
    if (!openai) {
      return NextResponse.json(
        {
          error:
            "OpenAI API key not configured. Please add OPENAI_API_KEY to your .env.local file",
        },
        { status: 500 }
      );
    }

    const { type, preferences, anchorLocations, anchorAttractionIds } = await req.json();

    if (!type || !["attractions", "hotels", "food"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid type. Must be 'attractions', 'hotels', or 'food'" },
        { status: 400 }
      );
    }

    // Step 1: Get candidates from YOUR dataset
    let candidates: any[] = [];
    if (type === "attractions") {
      candidates = await getAttractions();
    } else if (type === "hotels") {
      candidates = await getHotels();
    } else if (type === "food") {
      candidates = await getFoodPlaces();
    }

    // Step 2: Pre-filter (optional, for performance)
    // Limit to top 50 for LLM to process
    const filtered = candidates.slice(0, 50);

    // Get anchor locations from attraction IDs if provided
    let anchorLocs = anchorLocations || [];
    if (anchorAttractionIds && anchorAttractionIds.length > 0 && type !== "attractions") {
      const allAttractions = await getAttractions();
      anchorLocs = anchorAttractionIds
        .map((id: string) => {
          const attr = allAttractions.find((a) => a.id === id);
          return attr ? { name: attr.name, lat: attr.lat, lng: attr.lng } : null;
        })
        .filter((x: any) => x !== null);
    }

    // Step 3: Ask LLM to select best matches
    const prompt = buildSelectionPrompt(type, filtered, preferences, anchorLocs);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Cost-effective
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    // Step 4: Validate IDs exist in your dataset
    const validOptions = (result.options || []).filter((opt: any) =>
      candidates.some((c) => c.id === opt.id)
    );

    return NextResponse.json({ options: validOptions });
  } catch (error: any) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate options" },
      { status: 500 }
    );
  }
}

function buildSelectionPrompt(
  type: string,
  candidates: any[],
  preferences: any,
  anchorLocations?: any[]
): string {
  const candidateList = candidates
    .map(
      (c) =>
        `- ID: ${c.id} | Name: ${c.name} | Description: ${c.description?.slice(0, 150) || "No description"} | Tags: ${c.tags?.join(", ") || "none"}`
    )
    .join("\n");

  const prefsText = `
USER PREFERENCES:
- Interests: ${preferences.interests?.join(", ") || "general"}
- Budget: ${preferences.budget || preferences.budgetStyle || "flexible"}
- Pace: ${preferences.pace || "balanced"}
${preferences.dietary ? `- Dietary: ${preferences.dietary}` : ""}
${preferences.cuisines ? `- Cuisines: ${preferences.cuisines.join(", ")}` : ""}
${preferences.mustTryTags ? `- Must-try: ${preferences.mustTryTags.join(", ")}` : ""}
${preferences.budgetSensitivity ? `- Budget sensitivity: ${preferences.budgetSensitivity}` : ""}
${preferences.pacePerDay ? `- Pace per day: ${preferences.pacePerDay} activities` : ""}
${preferences.areas && preferences.areas.length > 0 ? `- Preferred areas: ${preferences.areas.join(", ")}` : ""}
${preferences.sizes && preferences.sizes.length > 0 ? `- Hotel sizes: ${preferences.sizes.join(", ")}` : ""}
${preferences.priceRange && preferences.priceRange !== "all" ? `- Price range: ${preferences.priceRange}` : ""}
`;

  const anchorText = anchorLocations && anchorLocations.length > 0
    ? `\nANCHOR LOCATIONS (prioritize places near these):\n${anchorLocations.map((a: any) => `- ${a.name} (${a.lat}, ${a.lng})`).join("\n")}`
    : "";

  return `You are a travel assistant. Select the best ${type} from ONLY the list below.

${prefsText}${anchorText}

AVAILABLE ${type.toUpperCase()} (select ONLY from these):
${candidateList}

Return a JSON object with this exact structure:
{
  "options": [
    {
      "id": "<exact ID from list>",
      "name": "<name>",
      "why": "<1-2 sentence reason matching user preferences>",
      "tags": ["tag1", "tag2"],
      ${type === "attractions" ? '"suggestedDurationHours": <number>,' : ""}
      ${type === "hotels" ? '"estimatedPricePerNight": <number>,' : ""}
    }
  ]
}

Select the top 8 best matches. ONLY use IDs from the list above.`;
}

