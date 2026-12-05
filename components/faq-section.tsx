"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FAQItem {
  id: string;
  question: string;
  questionAr: string;
  answer: string;
  answerAr: string;
}

const FAQS: FAQItem[] = [
  {
    id: "deposit-split",
    question: "How does the 20% advance deposit and payment split work?",
    questionAr: "كيف يتم سداد عربون الـ ٢٠٪ وتقسيم الدفع؟",
    answer:
      "A 20% advance on the stay, paid through Razorpay, confirms your reservation. Any additional services you select are paid in full at the time of booking. The remaining 80% of the stay is paid at the property desk on arrival. After payment is confirmed, you can view your booking confirmation and voucher.",
    answerAr:
      "يتم سداد عربون ٢٠٪ من قيمة الإقامة عبر وسائل الدفع الإلكتروني لتأكيد وحجز تواريخ إقامتك رسمياً، وتُسدد الخدمات الإضافية المختارة كاملة وقت الحجز. ويُسدد المتبقي ٨٠٪ من الإقامة عند وصولك واستلام الشقة في مكتب الاستقبال. بعد تأكيد الدفع، يمكنك فوراً استعراض سند الحجز المعتمد وقسيمة الإقامة.",
  },
  {
    id: "cancellation-policy",
    question: "What is your cancellation and refund policy?",
    questionAr: "ما هي سياسة الإلغاء واسترداد الأموال المتبعة؟",
    answer:
      "We offer 100% Free Cancellation with a full refund of your 20% advance deposit if cancelled 48 hours or more prior to your scheduled check-in time. Cancellations made within 48 hours of check-in forfeit the 20% deposit, which acts as a reservation hold fee. Additional services are paid in full at booking and are non-refundable.",
    answerAr:
      "نوفر ميزة الإلغاء المجاني ١٠٠٪ مع استرداد كامل لمبلغ العربون المدفوع (٢٠٪) في حال الإلغاء قبل ٤٨ ساعة أو أكثر من موعد تسجيل الدخول المحدد. أما الإلغاء خلال أقل من ٤٨ ساعة فيتم فيه احتساب العربون كرسوم حجز لضمان عدم حجز الشقة لغيركم. وتُدفع الخدمات الإضافية كاملة وقت الحجز وهي غير قابلة للاسترداد.",
  },
  {
    id: "kitchen-utilities",
    question: "Are cooking gas, utilities, and kitchen staples included?",
    questionAr: "هل الغاز الطبيعي، الفواتير، ومستلزمات الطبخ مشمولة مجاناً؟",
    answer:
      "Yes, completely included with zero surcharges! Every Flatel includes a private modular kitchen with a multi-burner gas stove (piped gas included), double-door refrigerator, RO drinking water purifier, microwave oven, electric kettle, cookware, and starter kitchen staples (tea leaves, sugar, salt, chili powder, and turmeric).",
    answerAr:
      "نعم، مشمولة بالكامل دون أي رسوم إضافية! تحتوي كل شقة على مطبخ مستقل مجهز بموقد غاز متصل بالشبكة، ثلاجة كبيرة ببابين، فلتر تنقية مياه شرب (RO)، فرن ميكروويف، غلاية كهربائية، أواني طهي كاملة، ومستلزمات ضيافة أولية مجانية تشمل الشاي والسكر والملح والتوابل الأساسية.",
  },
  {
    id: "housekeeping-schedule",
    question: "How does the housekeeping schedule work?",
    questionAr: "كيف تعمل خدمة النظافة والتطهير الدورية؟",
    answer:
      "Complimentary professional housekeeping is provided on alternate days across all reservations (daily stays, 15-day stays, and monthly stays). This includes floor sanitation, dusting, trash clearance, and linen refreshes.",
    answerAr:
      "تُقدم خدمة تنظيف وتطهير فندقية مجانية مجدولة يوماً بعد يوم لكافة الحجوزات (اليومية، ١٥ يوماً، والشهرية). تشمل تعقيم الأرضيات، إزالة الغبار، التخلص من النفايات، وتغيير أغطية الأسرة والشراشف بانتظام.",
  },
  {
    id: "duration-discounts",
    question: "Do you offer automatic discounts for weekly or monthly stays?",
    questionAr: "هل توجد خصومات تلقائية للإقامات الأسبوعية والشهرية؟",
    answer:
      "Yes! Our booking engine automatically applies discounts to your base room rent: 10% discount for weekly stays (7 to 14 nights), 15% discount for 15 to 27 nights, and 25% discount for monthly stays (28+ nights). The discount is calculated in real time during checkout.",
    answerAr:
      "نعم! يحتسب نظام الحجز لدينا خصماً تلقائياً على السعر الأساسي: خصم ١٠٪ للإقامات الأسبوعية (من ٧ إلى ١٤ ليلة)، خصم ١٥٪ للإقامات من ١٥ إلى ٢٧ ليلة، وخصم ٢٥٪ للإقامات الشهرية (٢٨ ليلة فأكثر)، وتظهر الخصومات فوراً أثناء الحجز والدفع.",
  },
  {
    id: "checkin-timings",
    question: "What are the standard check-in and check-out timings?",
    questionAr: "ما هي المواعيد الرسمية لتسجيل الوصول والمغادرة؟",
    answer:
      "Standard check-in is between 11:00 AM and 1:00 PM, and check-out is at 11:00 AM. Ask the front desk about priority check-in, which is subject to availability.",
    answerAr:
      "تسجيل الوصول القياسي بين الساعة ١١:٠٠ صباحاً و١:٠٠ ظهراً، وتسجيل المغادرة عند الساعة ١١:٠٠ صباحاً. يمكنكم التنسيق المسبق مع مكتب الاستقبال بخصوص الدخول المبكر أو المغادرة المتأخرة حسب التوفر وإمكانية الشقق.",
  },
  {
    id: "id-requirements",
    question: "What guest identification documents are required at check-in?",
    questionAr: "ما هي وثائق إثبات الهوية المطلوبة عند تسجيل الدخول؟",
    answer:
      "By law, valid identification is mandatory for all adult guests: Domestic Indian guests must present one original government photo ID per adult (Driver's License, Voter ID, Passport, or Aadhaar). International travelers must present their original valid physical Passport at check-in.",
    answerAr:
      "وفقاً للأنظمة الرسمية، يشترط تقديم إثبات هوية سارٍ لجميع الضيوف البالغين: يطلب من الضيوف القادمين من داخل الهند تقديم بطاقة هوية حكومية أصلية لكل بالغ. وللضيوف والمسافرين الدوليين، يجب تقديم أصل جواز السفر الفعلي ساري المفعول عند الاستقبال.",
  },
  {
    id: "kids-policy",
    question: "Are children allowed, and what is the policy for kids?",
    questionAr: "هل يُسمح باصطحاب الأطفال، وما هي سياستهم؟",
    answer:
      "Each Flatel includes children up to its base allowance (1 BHK 1, 2 BHK 2, 3 BHK 3, 4 BHK 4). Every additional child (aged 0–12) is ₹300 per child per night, and extra adults beyond the base bedroom capacity are ₹500 per person per night. All guests count toward the unit's safety capacity. Complimentary infant baby cots are available upon request.",
    answerAr:
      "تشمل كل شقة عدداً من الأطفال ضمن السعر الأساسي (غرفة وصالة: طفل، غرفتان: طفلان، ٣ غرف: ٣ أطفال، ٤ غرف: ٤ أطفال). ويُحتسب على كل طفل إضافي (٠–١٢ سنة) ٣٠٠ روبية في الليلة، وعلى كل بالغ إضافي بعد السعة الأساسية ٥٠٠ روبية في الليلة. ويُحتسب جميع النزلاء ضمن الطاقة الاستيعابية لأمان الشقة. كما تتوفر أسرّة مخصصة للأطفال الرضع مجاناً عند الطلب.",
  },
  {
    id: "medistay-support",
    question: "What medical stay support is provided under Medistay?",
    questionAr: "ما هي خدمات دعم الإقامة المقدمة لضيوف السياحة العلاجية؟",
    answer:
      "For guests visiting Owaisi, Princess Esra, Apollo, Yashoda, KIMS, or nearby hospitals, every Flatel includes a private modular kitchen for patient meals, local hospital travel information, and wheelchair or IV-stand support on request. Flatel provides accommodation and guest support, not clinical care.",
    answerAr:
      "لضيوفنا القادمين للعلاج في مستشفيات أويسي، برنسيس إسراء، أبولو، ياشودا، كيمز أو المستشفيات القريبة، توفر كل شقة مطبخاً خاصاً لوجبات المريض، ومعلومات التنقل للمستشفيات، مع توفر الكراسي المتحركة وحوامل المحاليل عند الطلب. تقدم فلاتيل الضيافة ومساعدة الضيوف، ولا تقدم رعاية سريرية أو طبية.",
  },
  {
    id: "locations",
    question: "Where are the Flatel properties located in Hyderabad?",
    questionAr: "أين تقع فروع وشقق فلاتيل في حيدر أباد؟",
    answer:
      "We operate two prime flagship branches: Barkas Salala (near Rajiv Gandhi International Airport, Chandrayangutta, and Owaisi Hospital) and Moghal Pura (in the historic heart of Hyderabad, near Charminar and Princess Esra Hospital). Both feature dedicated on-site reception desks.",
    answerAr:
      "ندير فرعين رئيسيين استراتيجيين: فرع باركاس سلالة (بالقرب من مطار راجيف غاندي الدولي، شاندريانجونا، ومستشفى أويسي) وفرع مغل بورا (في قلب حيدر أباد التراثي بالقرب من تشارمينار ومستشفى برنسيس إسراء). ويحتوي كلا الفرعين على مكاتب استقبال مخصصة لخدمتكم.",
  },
];

interface FaqSectionProps {
  className?: string;
}

export function FaqSection({ className }: FaqSectionProps) {
  const pathname = usePathname();
  const isAr = pathname?.startsWith("/ar");
  const localePrefix = isAr ? "/ar" : "";

  const [expandedId, setExpandedId] = React.useState<string | null>("deposit-split");
  const [showAll, setShowAll] = React.useState<boolean>(false);

  const toggleAccordion = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const visibleFaqs = showAll ? FAQS : FAQS.slice(0, 4);

  return (
    <section
      id="faq"
      className={cn(
        "scroll-mt-20 relative w-full bg-canvas text-fg py-12 sm:py-16 overflow-x-clip",
        className
      )}
      aria-labelledby="faq-heading"
    >
      <div id="policies" className="sr-only" aria-hidden="true" />

      <div className="container-page relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* ========================================================== */}
          {/* 1. LEFT RAIL: EDITORIAL HEADING + POLICY LINK (STICKY)     */}
          {/* ========================================================== */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 text-start">
            <h2
              id="faq-heading"
              className="font-heading text-fg heading-section text-balance"
            >
              {isAr ? (
                <>
                  الأسئلة <span className="text-gold">الأكثر تكراراً</span>
                </>
              ) : (
                <>
                  Commonly Asked <span className="text-gold">Questions</span>
                </>
              )}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-fg-soft font-sans font-normal leading-relaxed max-w-md">
              {isAr
                ? "كل ما تود معرفته عن عربون الـ ٢٠٪، مواعيد الوصول، المطابخ الخاصة، والسياسات."
                : "Everything you need to know about our 20% deposit, check-in, private kitchens, and policies."}
            </p>

            {/* Policy CTA anchored under the intro on desktop */}
            <div className="hidden lg:block mt-6 pt-5 border-t border-line-soft space-y-2.5">
              <p className="text-xs text-fg-muted leading-relaxed">
                {isAr
                  ? "هل تحتاج لمعرفة المزيد عن شروط إثبات الهوية، مواعيد الخروج، أو قواعد الإقامة؟"
                  : "Need full details on ID verification, checkout timings, or house rules?"}
              </p>
              <Link
                href={`${localePrefix}/policies`}
                className="text-sm text-gold hover:text-gold-bright font-semibold hover:underline inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{isAr ? "اقرأ سياسات النزلاء الكاملة" : "Read complete guest policies"}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* ========================================================== */}
          {/* 2. RIGHT COLUMN: BALANCED LINED ACCORDION LIST             */}
          {/* ========================================================== */}
          <div className="lg:col-span-8">
            <div className="border-y border-line-soft divide-y divide-line-soft">
              {visibleFaqs.map((faq) => {
                const isExpanded = expandedId === faq.id;
                const question = isAr ? faq.questionAr : faq.question;
                const answer = isAr ? faq.answerAr : faq.answer;
                const panelId = `faq-panel-${faq.id}`;
                const triggerId = `faq-trigger-${faq.id}`;

                return (
                  <div key={faq.id} className="transition-colors">
                    <h3 className="m-0">
                      <button
                        id={triggerId}
                        type="button"
                        onClick={() => toggleAccordion(faq.id)}
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        className={cn(
                          "w-full flex items-center justify-between gap-4 cursor-pointer group rounded-lg min-h-[52px] text-start transition-colors",
                          isExpanded ? "pt-5 pb-2.5" : "py-5"
                        )}
                      >
                        <span
                          className={cn(
                            "font-sans font-semibold text-base sm:text-[17px] transition-colors leading-snug",
                            isExpanded
                              ? "text-gold"
                              : "text-fg group-hover:text-gold"
                          )}
                        >
                          {question}
                        </span>
                        <span
                          className={cn(
                            "w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-200",
                            isExpanded
                              ? "border-gold/60 bg-gold/10 text-gold"
                              : "border-line text-fg-muted group-hover:border-gold/50 group-hover:text-gold"
                          )}
                          aria-hidden="true"
                        >
                          <ChevronDown
                            className={cn(
                              "w-4 h-4 transition-transform duration-300",
                              isExpanded ? "rotate-180" : "rotate-0"
                            )}
                          />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-300",
                        isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      )}
                      aria-hidden={!isExpanded}
                      inert={!isExpanded}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-5 pe-10 text-sm sm:text-[15px] text-fg-soft font-sans leading-relaxed text-start">
                          <p className="max-w-xl">{answer}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Progressive Disclosure Toggle (unified with AmenitiesSection) */}
            <div className="mt-6 flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                aria-expanded={showAll}
                className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[42px] rounded-xl bg-transparent hover:bg-gold/10 border border-gold/60 hover:border-gold text-xs sm:text-sm font-sans font-semibold text-gold transition-colors duration-200 cursor-pointer"
              >
                <span>
                  {showAll
                    ? (isAr ? "عرض أقل" : "Show fewer questions")
                    : (isAr ? `عرض جميع الأسئلة (${FAQS.length})` : `Show all ${FAQS.length} questions (+${FAQS.length - 4} more)`)}
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", showAll ? "rotate-180" : "rotate-0")}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Mobile/Tablet Policy Link */}
            <div className="lg:hidden mt-6 pt-5 border-t border-line-soft flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-sm text-fg-soft">
              <span>
                {isAr
                  ? "هل تحتاج لمعرفة المزيد عن شروط إثبات الهوية، مواعيد الخروج، أو قواعد الإقامة؟"
                  : "Need full details on ID verification, checkout timings, or house rules?"}
              </span>
              <Link
                href={`${localePrefix}/policies`}
                className="text-gold hover:text-gold-bright font-semibold hover:underline inline-flex items-center gap-1.5 shrink-0"
              >
                <span>{isAr ? "اقرأ سياسات النزلاء الكاملة" : "Read complete guest policies"}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
