import { GoogleGenAI, Type } from "@google/genai";

export interface LeadQualificationInput {
  fullName: string;
  email: string;
  phone?: string | null;
  requestedService?: string | null;
  preferredBarber?: string | null;
  preferredDate?: string | null;
  preferredTime?: string | null;
  message?: string | null;
  source?: string;
}

export interface LeadQualificationResult {
  aiIntent: string;
  requestedService: string | null;
  preferredBarber: string | null;
  preferredDate: string | null;
  preferredTime: string | null;
  aiBookingInterest: "HIGH" | "MEDIUM" | "LOW";
  scoreBookingIntent: number; // max 35
  scoreDateClarity: number; // max 20
  scoreServiceClarity: number; // max 15
  scoreContactCompleteness: number; // max 15
  scoreUrgency: number; // max 15
  totalScore: number; // max 100
  category: "NEW_LEAD" | "QUALIFIED_LEAD" | "BOOKED_APPOINTMENT" | "FOLLOW_UP" | "LOST_INACTIVE";
  aiRecommendedAction: string;
  aiSummary: string;
  usedFallback: boolean;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function computeDeterministicScore(input: LeadQualificationInput, hasAppointment: boolean): LeadQualificationResult {
  const msg = (input.message || "").toLowerCase();
  const hasBookingWords = /book|appointment|reserve|schedule|slot|haircut|fade|beard|trim|tomorrow|today|weekend/.test(msg);
  const scoreBookingIntent = hasAppointment
    ? 35
    : input.preferredDate || input.requestedService
    ? 28
    : hasBookingWords
    ? 22
    : 12;

  const scoreDateClarity =
    input.preferredDate && input.preferredTime
      ? 20
      : input.preferredDate
      ? 14
      : /today|tomorrow|this week|saturday|sunday|friday|monday/.test(msg)
      ? 10
      : 0;

  const scoreServiceClarity = input.requestedService
    ? 15
    : /fade|haircut|beard|kids|style|colour|color|combo/.test(msg)
    ? 11
    : 3;

  const scoreContactCompleteness =
    input.email && input.phone && input.fullName
      ? 15
      : input.email && input.fullName
      ? 10
      : 5;

  const scoreUrgency = /today|asap|urgent|tonight|right away|tomorrow/.test(msg)
    ? 15
    : /this week|weekend|soon|next few days/.test(msg)
    ? 10
    : input.preferredDate
    ? 8
    : 4;

  const totalScore =
    scoreBookingIntent + scoreDateClarity + scoreServiceClarity + scoreContactCompleteness + scoreUrgency;

  let category: LeadQualificationResult["category"] = "NEW_LEAD";
  if (hasAppointment) category = "BOOKED_APPOINTMENT";
  else if (totalScore >= 70) category = "QUALIFIED_LEAD";
  else if (totalScore >= 45) category = "FOLLOW_UP";

  const aiBookingInterest: LeadQualificationResult["aiBookingInterest"] =
    totalScore >= 70 ? "HIGH" : totalScore >= 45 ? "MEDIUM" : "LOW";

  return {
    aiIntent: hasAppointment
      ? "Appointment Request"
      : input.requestedService
      ? "Service Inquiry"
      : "General Inquiry",
    requestedService: input.requestedService || null,
    preferredBarber: input.preferredBarber || null,
    preferredDate: input.preferredDate || null,
    preferredTime: input.preferredTime || null,
    aiBookingInterest,
    scoreBookingIntent,
    scoreDateClarity,
    scoreServiceClarity,
    scoreContactCompleteness,
    scoreUrgency,
    totalScore,
    category,
    aiRecommendedAction: hasAppointment
      ? "Verify barber availability in Toronto timezone and confirm or propose an alternate time via email."
      : totalScore >= 70
      ? "Reply promptly via email with available appointment slots and booking link."
      : "Send a friendly acknowledgement email and invite them to choose a preferred service and date.",
    aiSummary: `${input.fullName} submitted a ${input.source || "website"} enquiry${
      input.requestedService ? ` for ${input.requestedService}` : ""
    }${input.preferredDate ? ` (preferred: ${input.preferredDate}${input.preferredTime ? ` at ${input.preferredTime}` : ""})` : ""}. Scored ${totalScore}/100 via deterministic rubric.`,
    usedFallback: true,
  };
}

export async function qualifyLeadWithGemini(
  input: LeadQualificationInput,
  options: { hasAppointment?: boolean } = {}
): Promise<LeadQualificationResult> {
  const hasAppointment = Boolean(options.hasAppointment);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim().length < 10) {
    return computeDeterministicScore(input, hasAppointment);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    const prompt = `
You are a lead qualification assistant for Ali's Hair Salon (6415 Steeles Avenue East, Scarborough, ON, Canada).
Analyze the following customer enquiry strictly using ONLY the provided data.
Rules:
- NEVER invent customer details, prices, staff availability, or appointment confirmations.
- Score strictly using this 100-point rubric:
  - scoreBookingIntent: 0 to 35
  - scoreDateClarity: 0 to 20
  - scoreServiceClarity: 0 to 15
  - scoreContactCompleteness: 0 to 15
  - scoreUrgency: 0 to 15
- Choose category strictly from: NEW_LEAD, QUALIFIED_LEAD, BOOKED_APPOINTMENT, FOLLOW_UP, LOST_INACTIVE.
- If isAppointmentRequest is true, set category to BOOKED_APPOINTMENT.
- Do NOT reference WhatsApp. All communication happens through email or the website booking system.

Customer enquiry JSON:
${JSON.stringify({ ...input, isAppointmentRequest: hasAppointment })}
`.trim();

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiIntent: { type: Type.STRING },
            requestedService: { type: Type.STRING, nullable: true },
            preferredBarber: { type: Type.STRING, nullable: true },
            preferredDate: { type: Type.STRING, nullable: true },
            preferredTime: { type: Type.STRING, nullable: true },
            aiBookingInterest: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
            scoreBookingIntent: { type: Type.INTEGER },
            scoreDateClarity: { type: Type.INTEGER },
            scoreServiceClarity: { type: Type.INTEGER },
            scoreContactCompleteness: { type: Type.INTEGER },
            scoreUrgency: { type: Type.INTEGER },
            category: {
              type: Type.STRING,
              enum: [
                "NEW_LEAD",
                "QUALIFIED_LEAD",
                "BOOKED_APPOINTMENT",
                "FOLLOW_UP",
                "LOST_INACTIVE",
              ],
            },
            aiRecommendedAction: { type: Type.STRING },
            aiSummary: { type: Type.STRING },
          },
          required: [
            "aiIntent",
            "aiBookingInterest",
            "scoreBookingIntent",
            "scoreDateClarity",
            "scoreServiceClarity",
            "scoreContactCompleteness",
            "scoreUrgency",
            "category",
            "aiRecommendedAction",
            "aiSummary",
          ],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) return computeDeterministicScore(input, hasAppointment);
    const parsed = JSON.parse(rawText);

    const scoreBookingIntent = clamp(Number(parsed.scoreBookingIntent) || 0, 0, 35);
    const scoreDateClarity = clamp(Number(parsed.scoreDateClarity) || 0, 0, 20);
    const scoreServiceClarity = clamp(Number(parsed.scoreServiceClarity) || 0, 0, 15);
    const scoreContactCompleteness = clamp(Number(parsed.scoreContactCompleteness) || 0, 0, 15);
    const scoreUrgency = clamp(Number(parsed.scoreUrgency) || 0, 0, 15);
    const totalScore =
      scoreBookingIntent + scoreDateClarity + scoreServiceClarity + scoreContactCompleteness + scoreUrgency;

    const category = hasAppointment
      ? "BOOKED_APPOINTMENT"
      : (["NEW_LEAD", "QUALIFIED_LEAD", "BOOKED_APPOINTMENT", "FOLLOW_UP", "LOST_INACTIVE"].includes(
          parsed.category
        )
          ? parsed.category
          : totalScore >= 70
          ? "QUALIFIED_LEAD"
          : "NEW_LEAD");

    return {
      aiIntent: String(parsed.aiIntent || "General Inquiry").slice(0, 120),
      requestedService: parsed.requestedService || input.requestedService || null,
      preferredBarber: parsed.preferredBarber || input.preferredBarber || null,
      preferredDate: parsed.preferredDate || input.preferredDate || null,
      preferredTime: parsed.preferredTime || input.preferredTime || null,
      aiBookingInterest:
        parsed.aiBookingInterest === "HIGH" || parsed.aiBookingInterest === "MEDIUM"
          ? parsed.aiBookingInterest
          : "LOW",
      scoreBookingIntent,
      scoreDateClarity,
      scoreServiceClarity,
      scoreContactCompleteness,
      scoreUrgency,
      totalScore,
      category,
      aiRecommendedAction: String(
        parsed.aiRecommendedAction || "Follow up by email with available appointment options."
      ).slice(0, 400),
      aiSummary: String(parsed.aiSummary || "Lead evaluated by Gemini AI.").slice(0, 600),
      usedFallback: false,
    };
  } catch (err) {
    console.error("[Gemini] Lead qualification failed, using fallback rubric:", err);
    return computeDeterministicScore(input, hasAppointment);
  }
}
