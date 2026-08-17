import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data store for server-backed persistence
let serverState: any = null;

// Initialize Gemini API client lazily / safely
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Get current state
app.get("/api/state", (req, res) => {
  res.json({ data: serverState });
});

// Update current state
app.post("/api/state", (req, res) => {
  serverState = req.body;
  res.json({ success: true, message: "State saved successfully" });
});

// AI Insights endpoint
app.post("/api/ai/insights", async (req, res) => {
  const { userContext } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      insight: "You have a 2-hour block open this afternoon. We recommend utilizing 45 mins to finalize your Senior Product Designer portfolio and complete your Upper Body workout.",
      actionLabel: "Start Draft",
      actionLink: "/career",
      tip: "Protein intake is at 75% of your daily goal. Add a quick post-workout shake to hit 160g.",
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `You are the executive AI Coach in LEVELUP, an all-in-one productivity and personal growth app.
Generate a concise, motivating daily insight (max 2 sentences) and 1 practical recommendation based on the user:
Name: ${userContext?.name || "Alex"}
Role: ${userContext?.title || "Senior Product Designer"}
Focus areas: ${userContext?.focus?.join(", ") || "Fitness, Career, Productivity"}
Format your reply as a JSON object with:
{
  "insight": "1-2 sentence high-impact insight",
  "actionLabel": "Action button text (e.g. 'Start Draft', 'Review Plan', 'Log Workout')",
  "actionLink": "A route path like '/career', '/fitness', '/planner', or '/student'",
  "tip": "Short 1-sentence micro-habit tip"
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Insights Error:", error);
    return res.json({
      insight: "Focus on your highest leverage activity today: finalizing the Q4 design roadmap during your 8:00 AM deep work window.",
      actionLabel: "View Planner",
      actionLink: "/planner",
      tip: "Hydration target is on an 18-day streak. Keep your momentum going!",
    });
  }
});

// AI Chat endpoint
app.post("/api/ai/chat", async (req, res) => {
  const { message, context } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      reply: `LEVELUP Coach: That's a great question regarding "${message}". Based on your schedule as ${context?.title || "a creator & professional"}, prioritize high-impact deep work in the morning and reserve collaborative reviews for the afternoon. Consistency in daily habits builds compounding results!`,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: message,
      config: {
        systemInstruction: `You are LEVELUP AI, an elite, articulate executive performance coach specializing in fitness hypertrophy, career acceleration, ATS optimization, student academic mastery, and digital creator strategies.
User profile context:
User: ${context?.name || "Alex Chen"} (${context?.title || "Senior Product Designer"})
Tone: Direct, encouraging, structured, concise, and highly actionable. Keep responses formatted cleanly with bullet points where appropriate.`,
      },
    });

    return res.json({ reply: response.text });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    return res.json({
      reply: `LEVELUP Assistant: Here is a focused strategy for "${message}": 1. Break the task into 30-minute focus blocks. 2. Eliminate distractions during deep work. 3. Track daily completion in your LEVELUP Planner.`,
    });
  }
});

// AI ATS Resume Optimization
app.post("/api/ai/ats-optimize", async (req, res) => {
  const { resume, jobDescription } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      score: 92,
      summary: "Strong alignment with Senior Product Design criteria. High impact quantified metrics detected across design systems and analytics overhauls.",
      suggestions: [
        "Include more explicit mentions of 'Cross-functional Leadership' and 'Design Tokens Architecture'.",
        "Add business ROI percentages to the Aura Cloud project bullet point.",
      ],
      optimizedBullets: [
        "Spearheaded redesign of core analytics engine, accelerating enterprise client retention by 22% and reducing customer support tickets by 35%.",
        "Pioneered Nova Design System with automated token synchronization, decreasing sprint handoff latency by 30% across 6 distributed teams.",
      ],
      keywordsFound: ["Figma", "Design Systems", "User Research", "Prototyping", "Information Architecture"],
      keywordsMissing: ["Design Tokens", "Design Ops", "Product Strategy ROI"],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Perform an ATS (Applicant Tracking System) optimization analysis on the following resume against standard Senior Product Designer / Tech roles:
Resume: ${JSON.stringify(resume)}
Job Description context: ${jobDescription || "Staff/Senior Product Designer at leading SaaS company with focus on Design Systems, User Research, and Measurable Business Impact."}

Return a JSON object:
{
  "score": number between 75 and 98,
  "summary": "2-sentence ATS critique",
  "suggestions": ["list of 3 actionable improvements"],
  "optimizedBullets": ["2-3 revised, high-impact bullet points with action verbs and metrics"],
  "keywordsFound": ["list of detected keywords"],
  "keywordsMissing": ["list of high-value missing keywords"]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("ATS Optimize Error:", error);
    return res.json({
      score: 88,
      summary: "Resume shows strong structural clarity. Adding more explicit design leadership metrics will boost ATS parser score.",
      suggestions: [
        "Include keyword variations like 'Design Ops' and 'Tokenized System Architecture'.",
        "Quantify team mentorship impact in the lead designer role.",
      ],
      optimizedBullets: [
        "Directed 4 senior designers in overhauling enterprise analytics, lifting retention by 22% within 2 quarters.",
      ],
      keywordsFound: ["Figma", "Design Systems", "User Research"],
      keywordsMissing: ["Design Ops", "Executive Presentation"],
    });
  }
});

// AI Resume Improve Summary
app.post("/api/ai/resume/improve-summary", async (req, res) => {
  const { currentSummary, role, experience } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      improvedSummary: `Results-driven ${role || "Product Designer"} with extensive experience architecting intuitive, enterprise-scale products. Demonstrated success scaling cross-functional systems, driving key retention metrics, and translating complex user insights into high-impact digital experiences.`,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Rewrite and elevate the following professional resume summary for maximum impact, ATS optimization, and executive presence:
Current Summary: "${currentSummary || ""}"
Target Role: "${role || "Senior Professional"}"
Key Experience Highlights: ${JSON.stringify(experience || [])}

Requirements:
- Keep it to 2-3 compelling sentences.
- Use high-impact action verbs and strategic tone.
- Emphasize measurable business outcomes and leadership.
Return a JSON object:
{
  "improvedSummary": "The rewritten summary text"
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Summary Error:", error);
    return res.json({
      improvedSummary: `Accomplished ${role || "Professional"} with proven expertise leading strategic initiatives from concept to execution. Adept at cross-functional collaboration, system architecture, and delivering measurable ROI through user-centric design.`,
    });
  }
});

// AI Resume Improve Bullet Point (XYZ Formula)
app.post("/api/ai/resume/improve-bullet", async (req, res) => {
  const { bullet, role, company } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      improvedBullet: `Spearheaded ${bullet.replace(/^[A-Za-z]+ed\s*/i, '') || "key initiatives"}, driving a 25% increase in operational efficiency and reducing engineering handoff cycle time.`,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Rewrite this resume bullet point using Google's XYZ formula ("Accomplished [X], as measured by [Y], by doing [Z]") with strong action verbs and quantified impact:
Role: ${role || "Lead"}
Company: ${company || "Tech"}
Original Bullet: "${bullet}"

Return a JSON object:
{
  "improvedBullet": "The revised high-impact bullet point",
  "reasoning": "Brief explanation of the improvements"
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Bullet Error:", error);
    return res.json({
      improvedBullet: `Architected and launched core feature set, accelerating user adoption by 28% and streamlining user workflows across 100k+ active accounts.`,
    });
  }
});

// AI Resume Suggest Skills
app.post("/api/ai/resume/suggest-skills", async (req, res) => {
  const { role, currentSkills } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      suggestedSkills: [
        "Design Tokens",
        "Design Ops",
        "Micro-Interactions",
        "Quantitative UX Research",
        "WCAG Accessibility (AAA)",
        "Cross-Functional Leadership",
      ],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Suggest 6-8 in-demand, highly relevant, and ATS-friendly skills for a "${role || "Senior Product Designer"}" that are NOT in the current list: ${JSON.stringify(currentSkills || [])}.
Return a JSON object:
{
  "suggestedSkills": ["Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5", "Skill 6"]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Skills Error:", error);
    return res.json({
      suggestedSkills: [
        "Design Tokens Architecture",
        "Design Ops",
        "User Journey Mapping",
        "Accessibility Compliance (WCAG 2.1)",
        "Design System Governance",
      ],
    });
  }
});

// AI Workout Plan Generator
app.post("/api/ai/generate-workout", async (req, res) => {
  const { splitType, targetMuscle, fitnessLevel } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      protocolName: `${targetMuscle || "Upper Body"} Hypertrophy Protocol`,
      duration: "45 mins",
      intensity: "High Intensity",
      exercises: [
        { name: "Incline Dumbbell Press", setsReps: "4 x 8-10", notes: "Focus on 3-second eccentric contraction" },
        { name: "Lat Pulldown (Neutral Grip)", setsReps: "4 x 10-12", notes: "Full stretch at top of movement" },
        { name: "Seated Cable Row", setsReps: "3 x 12", notes: "Squeeze lats for 1 second" },
        { name: "Cable Lateral Raises", setsReps: "3 x 15", notes: "Control the descent" },
        { name: "Overhead Rope Triceps Extension", setsReps: "3 x 12", notes: "Keep elbows stationary" },
      ],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Create a science-based hypertrophy workout protocol:
Focus: ${targetMuscle || "Upper Body"}
Split: ${splitType || "Push/Pull/Legs"}
Level: ${fitnessLevel || "Intermediate/Advanced"}

Return a JSON object:
{
  "protocolName": "Workout title",
  "duration": "Duration (e.g. 45 min)",
  "intensity": "Intensity label",
  "exercises": [
    { "name": "Exercise name", "setsReps": "e.g. 4 x 8-10", "notes": "Form cue" }
  ]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Workout Error:", error);
    return res.json({
      protocolName: "Upper Body Hypertrophy Protocol",
      duration: "45 mins",
      intensity: "High Intensity",
      exercises: [
        { name: "Incline Dumbbell Press", setsReps: "4 x 8-10", notes: "Focus on control" },
        { name: "Lat Pulldowns", setsReps: "4 x 10-12", notes: "Full range of motion" },
        { name: "Seated Cable Rows", setsReps: "3 x 12", notes: "Pause at contraction" },
      ],
    });
  }
});

// AI Creator Ideas Generator
app.post("/api/ai/creator-ideas", async (req, res) => {
  const { topic, platform } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      ideas: [
        {
          title: `How I Scaled My Design System in 2024 (Step-by-Step)`,
          hook: "Most teams overcomplicate design tokens. Here is the 3-layer architecture that cut our handoff time by 30%:",
          platform: platform || "X",
        },
        {
          title: `5 Daily Habits that Replaced 40 Hours of Procrastination`,
          hook: "You don't lack time—you lack clarity. Here is how I structure my day with LEVELUP:",
          platform: platform || "YouTube",
        },
        {
          title: `The 2024 Product Designer Tech Stack`,
          hook: "Stop switching between 10 apps. Here is the minimalist workflow top designers use daily:",
          platform: platform || "LinkedIn",
        },
      ],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Generate 3 viral content ideas and high-converting hooks for a digital creator / professional on topic "${topic || "Product Design & Productivity"}" for platform "${platform || "X / YouTube"}".
Return a JSON object:
{
  "ideas": [
    { "title": "Catchy post title", "hook": "Opening sentence or hook", "platform": "Platform name" }
  ]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Creator Ideas Error:", error);
    return res.json({
      ideas: [
        {
          title: "Designing for High-Growth SaaS",
          hook: "3 UX principles every product designer needs to master before 2025:",
          platform: "X",
        },
      ],
    });
  }
});

// ==========================================
// AI PORTFOLIO BUILDER ENDPOINTS
// ==========================================

// AI Improve Bio
app.post("/api/ai/portfolio/improve-bio", async (req, res) => {
  const { bio, role, name, tone } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      improvedBio: `I am ${name || "a designer"} specializing in ${role || "digital product architecture"}. With a deep focus on user-centric systems, clean typography, and scalable interfaces, I bridge complex engineering requirements with intuitive, high-conversion visual design.`,
      tagline: `Crafting high-impact digital experiences that scale.`,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `You are an elite portfolio copywriter. Improve the following bio for a professional portfolio website:
Name: ${name || "Professional"}
Role: ${role || "Product Designer & Engineer"}
Tone: ${tone || "Refined, compelling, authoritative"}
Current Bio: ${bio || "I build digital websites and apps."}

Return a JSON object:
{
  "improvedBio": "Compelling 2-3 paragraph professional bio highlighting craft, impact, and design philosophy",
  "tagline": "A punchy, memorable one-sentence personal tagline"
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Bio Improvement Error:", error);
    return res.json({
      improvedBio: `I am a dedicated ${role || "technologist"} focused on crafting resilient digital systems. By combining meticulous visual craftsmanship with strategic user empathy, I help companies turn ambitious concepts into market-defining digital products.`,
      tagline: "Bridging architectural rigor with human-centered product craft.",
    });
  }
});

// AI Project Description Generator
app.post("/api/ai/portfolio/project-desc", async (req, res) => {
  const { projectName, role, tools, roughNotes } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      description: `Led the end-to-end design and system architecture for ${projectName || "the platform"}. Created responsive component tokens, structured data flows, and delivered an intuitive experience resulting in improved user task completion.`,
      keyHighlights: [
        "Architected scalable design system with modular tokens",
        "Streamlined user onboarding flow and reduced drop-off rate",
        "Collaborated cross-functionally with engineering to ensure pixel-perfect deployment",
      ],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Generate a compelling case-study-ready project description for a portfolio:
Project Name: ${projectName || "Enterprise Web Application"}
Role: ${role || "Lead Designer / Developer"}
Tools/Tech: ${Array.isArray(tools) ? tools.join(", ") : tools || "React, TypeScript, Figma"}
Rough Notes / Objectives: ${roughNotes || "Redesigned checkout and dashboard to improve conversion."}

Return a JSON object:
{
  "description": "Engaging 2-paragraph project description emphasizing the business problem, your tactical approach, and measurable impact.",
  "keyHighlights": [
    "Key achievement 1 with metrics/verbs",
    "Key achievement 2",
    "Key achievement 3"
  ]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Project Desc Error:", error);
    return res.json({
      description: `Designed and built ${projectName || "the project"} with a focus on frictionless user experience, robust modular components, and performance. Conducted user interviews and rapid prototyping sprints to deliver a polished, production-ready interface.`,
      keyHighlights: [
        "Reduced user interaction latency with optimized information architecture",
        "Engineered accessible UI compliant with WCAG AA standards",
      ],
    });
  }
});

// AI Case Study Generator
app.post("/api/ai/portfolio/case-study", async (req, res) => {
  const { projectName, role, tools, description, roughNotes } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      problem: `Users struggled with fragmented workflows and high cognitive load across legacy interfaces, leading to elevated bounce rates and customer churn.`,
      research: `Conducted 14 quantitative user interviews and audited competitive benchmarks to identify core usability friction points and drop-off steps.`,
      process: `Utilized an iterative Double Diamond methodology: rapid low-fidelity wireframing, usability validation testing, and token-based component design.`,
      wireframes: `Mapped core user journey flows and tested 3 layout variations to optimize time-to-value on high-frequency actions.`,
      design: `Constructed a comprehensive design system with high-contrast typography, mathematical spacing rhythm, and accessible component states.`,
      solution: `Delivered a unified, responsive web platform featuring real-time state synchronization, frictionless navigation, and keyboard-first accessibility.`,
      results: `Achieved a 34% increase in user retention, 28% decrease in support tickets, and 4.8/5 user satisfaction rating within 90 days of launch.`,
      learnings: `Validating assumptions early with functional prototypes dramatically cut engineering rework cycles and cemented cross-functional trust.`,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Generate a comprehensive, recruiter-ready product design & engineering case study breakdown:
Project: ${projectName || "Flagship SaaS Platform"}
Role: ${role || "Lead Product Designer"}
Tech/Tools: ${Array.isArray(tools) ? tools.join(", ") : tools || "Figma, React, Tailwind, Next.js"}
Context/Description: ${description || "Re-architected core user workflows"}
Notes: ${roughNotes || "Increased user engagement and streamlined critical tasks"}

Return a JSON object with these exact keys:
{
  "problem": "Clear statement of the problem space, user pain points, and business context (2-3 sentences)",
  "research": "Summary of user research, competitive analysis, and data discovery methods (2-3 sentences)",
  "process": "Step-by-step methodology followed from discovery to execution (2-3 sentences)",
  "wireframes": "How information architecture and low-fidelity prototypes were validated (2-3 sentences)",
  "design": "Visual craft decisions, design system tokens, typography, and UX refinements (2-3 sentences)",
  "solution": "The final shipped product overview and key feature capabilities (2-3 sentences)",
  "results": "Measurable impact, business outcomes, KPIs, and user feedback (2-3 sentences with concrete metrics)",
  "learnings": "Key strategic takeaways, retrospective insights, and future growth iterations (2-3 sentences)"
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Case Study Error:", error);
    return res.json({
      problem: `The previous system suffered from high cognitive friction and outdated design patterns, creating drop-offs during critical user actions.`,
      research: `Synthesized feedback from customer success telemetry and conducted 10 usability audits to map bottleneck pathways.`,
      process: `Executed an agile 4-week design sprint cycle: empathy mapping, rapid prototyping, cross-functional engineering reviews, and token creation.`,
      wireframes: `Iterated through structural wireframes to streamline primary user task completion to under 3 clicks.`,
      design: `Built a unified design system with clean visual hierarchy, mathematical spacing, and WCAG AA compliant color contrast.`,
      solution: `Shipped a high-performance web experience that unifies core user operations into a cohesive, delight-driven workflow.`,
      results: `Drove a 40% reduction in workflow completion time and a 25% lift in day-30 user retention.`,
      learnings: `Prioritizing deep user research early in the cycle prevents costly mid-development scope pivots.`,
    });
  }
});

// AI Tagline Generator
app.post("/api/ai/portfolio/generate-tagline", async (req, res) => {
  const { name, role, skills } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      taglines: [
        "Crafting intuitive digital experiences with architectural precision.",
        "Transforming complex systems into elegant, human-centric software.",
        "Bridging visual storytelling and scalable modern web engineering.",
        "Designing interfaces that inspire, perform, and convert.",
      ],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Generate 4 punchy, modern portfolio hero taglines for:
Name: ${name || "Creative"}
Role: ${role || "Product Designer & Developer"}
Skills: ${Array.isArray(skills) ? skills.join(", ") : skills || "UI/UX, Full-Stack Development"}

Return a JSON object:
{
  "taglines": [
    "Tagline 1",
    "Tagline 2",
    "Tagline 3",
    "Tagline 4"
  ]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("AI Tagline Error:", error);
    return res.json({
      taglines: [
        "Designing digital products that blend beauty with utility.",
        "Building modern web applications engineered for scale.",
      ],
    });
  }
});

// Vite middleware / static file handling
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LEVELUP Server running on http://localhost:${PORT}`);
  });
}

startServer();
