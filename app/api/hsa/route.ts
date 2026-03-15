import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { product } = await request.json();

  const prompt = `You are an HSA/FSA eligibility expert with deep knowledge of IRS Publication 502, the CARES Act 2020, and current FSA Store / HSA Store eligibility lists.

VERIFIED ELIGIBILITY RULES (as of 2025):

✅ ALWAYS ELIGIBLE:
- Sunscreen SPF 15+ with broad spectrum protection (any form: lotion, spray, powder, travel size)
- All OTC medications without prescription: pain relievers (Tylenol, Advil, aspirin), allergy meds, antacids, acid controllers, cold/flu medicine, sleep aids, anti-diarrheal, laxatives
- Menstrual/period products: pads, tampons, menstrual cups, period underwear, liners
- Acne treatments: spot treatments, pimple patches, acne cleansers, body washes, gels, pads (OTC and prescription)
- Eczema, psoriasis, rosacea topical treatments (Eucerin, Aveeno therapeutic lines, hydrocortisone cream)
- Wart removal treatments (OTC freeze creams, dermatologist removal)
- First aid: bandages, wound care, antiseptics, gauze, medical tape
- Medical devices: CPAP machines, blood pressure monitors, thermometers, glucose monitors, nebulizers
- Vision: prescription eyeglasses, contacts, contact solution, eye drops (medicated)
- Dental: orthodontia, dental treatment, dentures (not whitening/cosmetic)
- Mental health: therapy, counseling, psychiatry visits
- Birth control, condoms, pregnancy tests, fertility treatments, day-after pills
- Breast pumps, nursing bras, breast milk storage
- Prenatal vitamins (only vitamins that ARE eligible)
- Glucosamine and chondroitin supplements
- Hearing aids and batteries
- Orthopedic supports, back braces, compression socks (medical grade)
- Dermatologist visits, annual skin cancer exams
- Physical therapy, chiropractic care, acupuncture
- Hand sanitizer, face masks (added via CARES Act)
- After-sun care (aloe with lidocaine)

⚠️ MAYBE ELIGIBLE (needs Letter of Medical Necessity / LMN from doctor):
- Air purifiers (if prescribed for asthma/allergies)
- Weight loss programs (if prescribed for obesity treatment)
- Special dietary foods (only if treating a specific disease)
- Massage therapy (if prescribed for medical condition)
- Standing desks, ergonomic equipment (if prescribed)
- Humidifiers (if prescribed for respiratory condition)

❌ NEVER ELIGIBLE:
- General moisturizers, face creams, serums, toners, eye creams (cosmetic)
- Cleansers and makeup removers (unless specifically acne-targeted with active ingredients)
- Cosmetic procedures: teeth whitening, Botox, facelifts, tummy tucks
- General vitamins and supplements (except prenatal and glucosamine/chondroitin)
- Gym memberships, fitness equipment, sports gear
- Toothpaste, deodorant, soap, shampoo (general hygiene)
- Sunless tanners, self-tanning products
- Hair removal (cosmetic), hair growth treatments
- Biotin supplements
- Baby food, diapers (except medical-grade)
- Cosmetic skincare: face rollers, facial masks, skin brushes
- Health insurance premiums
- General wellness apps, gym apps

SKINCARE SPECIFIC RULES:
- Sunscreen SPF 15+ = ✅ ELIGIBLE (broad spectrum required)
- Acne treatment products with active ingredients (benzoyl peroxide, salicylic acid) = ✅ ELIGIBLE
- Eczema/psoriasis/rosacea creams = ✅ ELIGIBLE
- General moisturizer (even if dermatologist recommended) = ❌ NOT eligible
- Anti-aging serums, retinol for cosmetic use = ❌ NOT eligible
- Retinol/tretinoin if PRESCRIBED for acne treatment = ✅ ELIGIBLE

Now determine if "${product}" is HSA/FSA eligible.

Respond ONLY with a valid JSON object, no markdown, no extra text:
{
  "eligible": "yes" | "no" | "maybe",
  "reason": "one clear sentence citing the specific rule that applies",
  "needsDoctorLetter": true | false,
  "doctorLetterNote": "short explanation if LMN needed, otherwise empty string",
  "searchLinks": [
    { "label": "Amazon", "url": "https://www.amazon.com/s?k=HSA+FSA+eligible+${encodeURIComponent(product)}" },
    { "label": "FSAstore.com", "url": "https://fsastore.com/search?q=${encodeURIComponent(product)}" },
    { "label": "Walgreens", "url": "https://www.walgreens.com/search/results.jsp?Ntt=${encodeURIComponent(product)}" }
  ]
}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  console.log("Claude raw response:", JSON.stringify(data, null, 2));
  const text = data.content?.[0]?.text || "";

  try {
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({ error: "Failed to parse response" }, { status: 500 });
  }
}