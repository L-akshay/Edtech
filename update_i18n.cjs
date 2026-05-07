const fs = require('fs');

const path = './src/lib/i18n.ts';
let content = fs.readFileSync(path, 'utf8');

const enAbout = `
    about: {
      title: "Teaching the Quran\\nWith Purpose",
      subtitle: "We do not teach recitation as performance. We teach Quranic learning as a long-term discipline — one that requires structure, qualified guidance, and honest accountability at every stage.",
      storyHeading: "Our Story",
      storyParagraphs: [
        {
          label: "The Problem",
          text: "Learn Quran Online grew from a specific frustration: serious, committed adults who wanted to learn the Quran were being failed by the options available to them. Apps offered gamified stimulation without correction. Group classes moved at the pace of the median student, not the individual. Local instructors were often excellent reciters but had little formal training in how to teach — which are different skills."
        },
        {
          label: "The Insight",
          text: "The barriers were real. But they were also solvable. Online instruction, handled correctly, removes the geography constraint entirely. Personalised curriculum design removes the generic-pace constraint. Careful instructor selection and training removes the expertise gap."
        },
        {
          label: "The Result",
          text: "That is what Learn Quran Online is: a structured, accountable, personalised learning environment for adults and children who take Quranic education seriously and want results proportional to their effort."
        }
      ],
      missionHeading: "Our Mission",
      missionText: "To make serious, properly-taught Quranic education accessible to committed learners regardless of where they live, how much time they have, or what level they are starting from.",
      valuesHeading: "What We Value",
      values: [
        {
          title: "Expertise Over Convenience",
          body: "We will not simplify instruction to make teaching easier. Proper Quranic education has depth. Technology helps us deliver that depth without geographic constraint — it does not replace it."
        },
        {
          title: "Transparency Over Claims",
          body: "Our instructor qualifications are verifiable. Our programme timelines are realistic. Our pricing is disclosed before commitment. Trust is built through accuracy, not marketing language."
        },
        {
          title: "Accountability Over Motivation",
          body: "Consistent progress requires structure, not inspiration. We provide recorded feedback, monthly assessments, and regular check-ins. Motivation is your business. Accountability is ours."
        },
        {
          title: "Genuine Competence",
          body: "Success means demonstrable skill: actual reading ability, verifiable retention, real understanding. Not completion certificates, not course hours — measurable competence."
        },
        {
          title: "Individual Adaptation",
          body: "No single method works for every learner. Your programme adapts to your learning style, schedule, and goals — not the other way around."
        },
        {
          title: "Accessibility",
          body: "Quranic learning is not for the privileged few with optimal circumstances. We remove artificial barriers while maintaining educational rigour."
        }
      ],
      approachHeading: "Our Teaching Approach",
      approach: [
        {
          title: "Structured Curriculum",
          body: "Learning is progression through defined skill levels, each building on previous mastery. This structure prevents the gaps that appear when learners jump ahead or skip foundational mechanics. It also makes progress visible — both to the student and instructor."
        },
        {
          title: "Diagnosis Before Instruction",
          body: "Every programme begins with a genuine assessment. Not a placement quiz — an actual conversation and skill evaluation that identifies where you are, what specific gaps exist, and what approach will address them."
        },
        {
          title: "Corrective Feedback Loops",
          body: "Students submit daily practice recordings. Instructors analyse them and provide specific, actionable correction. This creates accountability between sessions and allows errors to be caught before they become habits."
        },
        {
          title: "Retention-First Memorisation",
          body: "For Hifz students, volume of memorisation is meaningless without retention. Our review protocols are designed to move content into long-term memory through spaced repetition. Students who follow the system retain what they memorise."
        },
        {
          title: "Community Connection",
          body: "Learning in isolation is harder than learning with peers facing similar challenges. We facilitate connection among students at similar stages for shared accountability, motivation, and practical benefit."
        }
      ],
      standardsHeading: "Our Instructor Standards",
      standardsText1: "Instructors are selected against specific criteria. Recitation ability is necessary but insufficient. We look for formal academic background in Quranic sciences, evidence of effective teaching across different learner types, clear communication ability, professional conduct, and alignment with our student-first values.",
      standardsText2: "Every instructor has formal training. Every instructor participates in ongoing quality review. If an instructor-student match is not working, we adjust — learning effectiveness takes precedence over continuity for its own sake.",
      commitmentHeading: "Our Commitment to Students",
      commitmentTitle: "Honest feedback is part of what you are paying for.",
      commitmentBody: "We will tell you what your realistic timeline looks like. We will tell you when progress is slower than expected and why. We will tell you if your goals require more commitment than you are currently giving. The alternative is polite underperformance, and that serves no one.",
      bottomCtaTitle: "Your journey with the Quran starts here. Let's begin.",
      bottomCtaSubtitle: "Join thousands of students worldwide who are learning Quran online with certified tutors. Your first session is free."
    },
    contact: {
      heroTitle: "Let's Talk About Your\\nQuranic Learning Goals",
      heroSubtitle: "A conversation is always the best starting point. No automated responses. No sales scripts. Just a direct discussion about your situation and whether we can genuinely help.",
      heroBtn: "Book Your Free Assessment Call",
      assessmentHeading: "The Assessment Call",
      assessmentP1: "The most effective way to start is a free 20–30 minute assessment call. It covers your current level, your goals, your schedule, and any specific constraints or concerns. At the end of the call, you will have a clear picture of what your programme would look like, what it would cost, and how long it would realistically take. There is no obligation to proceed.",
      assessmentP2: "Most assessment calls are scheduled within two business days of a request.",
      assessmentBtn: "Book Your Assessment Call",
      responseHeading: "Response Times",
      responseTimes: [
        { channel: "Assessment call booking", time: "Within 2 hours to 2 business days" },
        { channel: "Email enquiry", time: "Within 24 business hours" },
        { channel: "WhatsApp message", time: "Same business day (business hours only)" },
        { channel: "Live chat", time: "Within 5 minutes during business hours" }
      ],
      otherWaysHeading: "Other Ways to Reach Us",
      emailDesc: "For written enquiries, programme questions, or anything you would prefer to communicate in writing. We respond within 24 business hours.",
      whatsappDesc: "For quick questions during business hours. Responses typically same day. Available Monday to Friday, 9am to 6pm in your local timezone.",
      chatDesc: "Available on the website during business hours. Typically answered within five minutes by a team member, not a chatbot.",
      chatHours: "Mon–Fri, 9am–6pm CT",
      helpHeading: "What We Can Help With",
      helpTopics: [
        "Questions about programme content, structure, and duration",
        "Understanding which programme is the right fit for your goals",
        "Pricing and payment option enquiries",
        "Schedule flexibility and availability questions",
        "Concerns about prior learning history or ability",
        "Technical questions about how online sessions are delivered",
        "Requests for instructor background information",
        "Any hesitation you would like to discuss before deciding"
      ],
      whyReachHeading: "Why Reaching Out Is Worth It",
      whyReach: [
        { title: "Clarity before commitment", body: "You will understand exactly what the programme involves, what it costs, and what your realistic timeline looks like — before any decision." },
        { title: "Honest fit assessment", body: "If we are not the right option for your goals, we will say so. We would rather refer you elsewhere than enrol someone the programme will not serve." },
        { title: "Direct access to expertise", body: "You speak with educators, not customer service staff. Questions about instruction get substantive answers." },
        { title: "No residual obligation", body: "Enquiring does not commit you to anything. You can contact us, attend an assessment call, and decide not to proceed. That is a completely normal outcome." }
      ],
      whyReachFooter: "The first step is always just talking. No forms. No funnels. Just a direct conversation about what you are trying to achieve.",
    },
    privacy: {
      title: "Privacy Policy",
      sections: [
        {
          title: "Information We Collect",
          body: "We collect information you provide when registering or subscribing, including your name, email address, and payment details. We also collect basic usage data to improve our platform."
        },
        {
          title: "How We Use Your Information",
          list: [
            "To provide and manage your tutoring sessions",
            "To process payments securely via Stripe",
            "To send progress reports and account updates",
            "To improve our platform and tutor matching"
          ]
        },
        {
          title: "Data Security",
          body: "We implement industry-standard security measures including encryption in transit (TLS) and at rest. Your data is never sold to third parties or used for advertising."
        },
        {
          title: "Session Recordings",
          body: "Live tutoring sessions are not recorded by default. If recordings are enabled for a session, both parties will be notified and must consent before recording begins."
        },
        {
          title: "Your Rights",
          body: "You have the right to access, correct, or delete your personal data at any time. To make a request, contact us at privacy@quranmasteronline.com. We will respond within 30 days."
        },
        {
          title: "Third-Party Services",
          body: "We use Stripe for payment processing (PCI-DSS compliant) and Firebase for authentication. These partners operate under strict data protection agreements."
        },
        {
          title: "Policy Updates",
          body: "We may update this policy from time to time. Material changes will be communicated via email at least 30 days in advance."
        },
        {
          title: "Contact",
          body: "For privacy questions, email privacy@quranmasteronline.com"
        }
      ]
    },
    terms: {
      title: "Terms of Use",
      sections: [
        {
          title: "Acceptance of Terms",
          body: "By using Learn Quran Online, you agree to be bound by these Terms of Use. If you do not agree, please do not use our service. Continued use after any changes constitutes acceptance of the updated terms."
        },
        {
          title: "Our Service",
          body: "Learn Quran Online provides live, one-on-one online Quran tutoring sessions with certified teachers. Our platform connects students with qualified tutors for Quran reading, Tajweed, memorization, and Islamic studies."
        },
        {
          title: "Subscriptions & Payments",
          list: [
            "Subscription fees are billed monthly in advance",
            "You may cancel your subscription at any time from your account dashboard",
            "Refund requests are reviewed on a case-by-case basis",
            "Contact info@quranmasteronline.com within 30 days of a charge for refund consideration"
          ]
        },
        {
          title: "Prohibited Uses",
          body: "You agree not to misuse our platform, including but not limited to: sharing account credentials, recording sessions without consent, or using the service for any unlawful purpose."
        },
        {
          title: "Intellectual Property",
          body: "The Learn Quran Online name, logo, and platform design are our property. Course materials provided by tutors remain the property of their respective creators."
        },
        {
          title: "Limitation of Liability",
          body: "Our total liability is limited to the amount you paid us in the last 12 months. We are not liable for indirect or consequential damages."
        },
        {
          title: "Contact",
          body: "For questions about these terms, email us at info@quranmasteronline.com"
        }
      ]
    },`;

const arAbout = `
    about: {
      title: "تعليم القرآن\\nبهدف واضح",
      subtitle: "نحن لا نُدرّس التلاوة كأداء. نحن نُدرّس تعلم القرآن كانضباط طويل الأمد — انضباط يتطلب بنية وهيكلية، وتوجيهًا مؤهلًا، ومساءلة صادقة في كل مرحلة.",
      storyHeading: "قصتنا",
      storyParagraphs: [
        {
          label: "المشكلة",
          text: "تأسست 'تعلم القرآن عبر الإنترنت' من واقع إحباط محدد: البالغون الجادون والملتزمون الذين أرادوا تعلم القرآن خُذلوا بسبب الخيارات المتاحة لهم. التطبيقات تقدم تحفيزًا قائمًا على اللعب دون تصحيح. الفصول الجماعية تسير وتيرة الطالب المتوسط، وليس الفرد. المعلمون المحليون غالبًا ما يكونون قراءً ممتازين ولكن لديهم تدريب رسمي قليل في كيفية التدريس — وهي مهارات مختلفة."
        },
        {
          label: "البصيرة",
          text: "كانت العوائق حقيقية، لكنها كانت قابلة للحل أيضًا. التعليم عبر الإنترنت، إذا تم التعامل معه بشكل صحيح، يزيل عائق الجغرافيا تمامًا. تصميم المنهج المخصص يزيل عائق الوتيرة العامة. اختيار المعلمين بعناية وتدريبهم يزيل فجوة الخبرة."
        },
        {
          label: "النتيجة",
          text: "هذا هو 'تعلم القرآن عبر الإنترنت': بيئة تعليمية منظمة ومسؤولة ومخصصة للبالغين والأطفال الذين يأخذون التعليم القرآني بجدية ويريدون نتائج تتناسب مع جهدهم."
        }
      ],
      missionHeading: "مهمتنا",
      missionText: "جعل التعليم القرآني الجاد والمُدرَّس بشكل صحيح متاحًا للمتعلمين الملتزمين بغض النظر عن مكان إقامتهم، أو مقدار الوقت الذي يمتلكونه، أو المستوى الذي يبدأون منه.",
      valuesHeading: "ما نقدره",
      values: [
        {
          title: "الخبرة فوق الراحة",
          text: "لن نبسط التعليم لجعل التدريس أسهل. التعليم القرآني السليم له عمق. التكنولوجيا تساعدنا على تقديم هذا العمق دون قيود جغرافية — لكنها لا تحل محله."
        },
        {
          title: "الشفافية فوق الادعاءات",
          body: "مؤهلات المعلمين لدينا قابلة للتحقق. جداولنا الزمنية للبرامج واقعية. أسعارنا معلنة قبل الالتزام. الثقة تُبنى من خلال الدقة، وليس بلغة التسويق."
        },
        {
          title: "المساءلة فوق التحفيز",
          body: "التقدم المستمر يتطلب هيكلية، وليس إلهامًا. نحن نقدم ملاحظات مسجلة، وتقييمات شهرية، ومراجعات منتظمة. التحفيز هو شأنك. أما المساءلة فهي مسؤوليتنا."
        },
        {
          title: "الكفاءة الحقيقية",
          body: "النجاح يعني مهارة قابلة للإثبات: قدرة فعلية على القراءة، حفظ قابل للتحقق، فهم حقيقي. ليس شهادات إتمام، وليس ساعات دراسية — بل كفاءة قابلة للقياس."
        },
        {
          title: "التكيف الفردي",
          body: "لا توجد طريقة واحدة تناسب كل متعلم. برنامجك يتكيف مع أسلوب تعلمك، وجدولك، وأهدافك — وليس العكس."
        },
        {
          title: "إمكانية الوصول",
          body: "تعلم القرآن ليس حكرًا على قلة محظوظة في ظروف مثالية. نحن نزيل العوائق المصطنعة مع الحفاظ على الصرامة التعليمية."
        }
      ],
      approachHeading: "منهجنا التعليمي",
      approach: [
        {
          title: "منهج هيكلي",
          body: "التعلم هو تقدم من خلال مستويات مهارة محددة، كل منها يبني على الإتقان السابق. يمنع هذا الهيكل الفجوات التي تظهر عندما يقفز المتعلمون للأمام أو يتخطون الآليات الأساسية. كما أنه يجعل التقدم مرئيًا — سواء للطالب أو المعلم."
        },
        {
          title: "التشخيص قبل التعليم",
          body: "كل برنامج يبدأ بتقييم حقيقي. ليس اختبار تحديد مستوى — بل محادثة فعلية وتقييم للمهارات يحدد أين أنت، وما هي الفجوات المحددة الموجودة، وما هو النهج الذي سيعالجها."
        },
        {
          title: "حلقات التغذية الراجعة التصحيحية",
          body: "يقدم الطلاب تسجيلات تدريبية يومية. يحللها المعلمون ويقدمون تصحيحًا محددًا وقابلاً للتنفيذ. هذا يخلق مساءلة بين الجلسات ويسمح باكتشاف الأخطاء قبل أن تصبح عادات."
        },
        {
          title: "حفظ قائم على التثبيت",
          body: "بالنسبة لطلاب الحفظ، حجم الحفظ لا معنى له بدون تثبيت. صُممت بروتوكولات المراجعة لدينا لنقل المحتوى إلى الذاكرة طويلة المدى من خلال التكرار المتباعد. الطلاب الذين يتبعون النظام يحتفظون بما يحفظونه."
        },
        {
          title: "التواصل المجتمعي",
          body: "التعلم في عزلة أصعب من التعلم مع أقران يواجهون تحديات مماثلة. نحن نسهل التواصل بين الطلاب في مراحل مماثلة للمساءلة المشتركة والتحفيز والفائدة العملية."
        }
      ],
      standardsHeading: "معايير اختيار المعلمين",
      standardsText1: "يتم اختيار المعلمين وفق معايير محددة. القدرة على التلاوة ضرورية لكنها غير كافية. نبحث عن خلفية أكاديمية رسمية في علوم القرآن، ودليل على التدريس الفعال لمختلف أنواع المتعلمين، وقدرة على التواصل الواضح، وسلوك مهني، وتوافق مع قيمنا التي تضع الطالب أولاً.",
      standardsText2: "كل معلم لديه تدريب رسمي. كل معلم يشارك في مراجعة مستمرة للجودة. إذا كان التوافق بين المعلم والطالب لا يعمل، نقوم بالتعديل — فاعلية التعلم لها الأولوية على الاستمرارية لمجرد الاستمرارية.",
      commitmentHeading: "التزامنا تجاه الطلاب",
      commitmentTitle: "الملاحظات الصادقة جزء مما تدفع مقابله.",
      commitmentBody: "سنخبرك بما يبدو عليه جدولك الزمني الواقعي. سنخبرك عندما يكون التقدم أبطأ من المتوقع ولماذا. سنخبرك إذا كانت أهدافك تتطلب التزامًا أكبر مما تقدمه حاليًا. البديل هو الأداء الضعيف المهذب، وهذا لا يخدم أحدًا.",
      bottomCtaTitle: "رحلتك مع القرآن تبدأ هنا. دعنا نبدأ.",
      bottomCtaSubtitle: "انضم إلى آلاف الطلاب حول العالم الذين يتعلمون القرآن عبر الإنترنت مع معلمين معتمدين. جلستك الأولى مجانية."
    },
    contact: {
      heroTitle: "لنتحدث عن أهدافك\\nفي تعلم القرآن",
      heroSubtitle: "المحادثة هي دائمًا أفضل نقطة انطلاق. لا ردود آلية. لا نصوص بيعية. فقط نقاش مباشر حول وضعك وما إذا كان بإمكاننا مساعدتك حقًا.",
      heroBtn: "احجز مكالمة التقييم المجانية",
      assessmentHeading: "مكالمة التقييم",
      assessmentP1: "أكثر الطرق فعالية للبدء هي مكالمة تقييم مجانية مدتها ٢٠-٣٠ دقيقة. تغطي مستواك الحالي، أهدافك، جدولك، وأي قيود أو مخاوف خاصة. في نهاية المكالمة، سيكون لديك صورة واضحة لما سيبدو عليه برنامجك، وما سيكلفه، والوقت الواقعي الذي سيستغرقه. لا يوجد التزام بالمتابعة.",
      assessmentP2: "تُجدول معظم مكالمات التقييم خلال يومي عمل من الطلب.",
      assessmentBtn: "احجز مكالمة التقييم",
      responseHeading: "أوقات الرد",
      responseTimes: [
        { channel: "حجز مكالمة تقييم", time: "خلال ساعتين إلى يومي عمل" },
        { channel: "استفسار عبر البريد", time: "خلال ٢٤ ساعة عمل" },
        { channel: "رسالة واتساب", time: "في نفس يوم العمل (خلال ساعات العمل فقط)" },
        { channel: "محادثة مباشرة", time: "خلال ٥ دقائق أثناء ساعات العمل" }
      ],
      otherWaysHeading: "طرق أخرى للتواصل",
      emailDesc: "للاستفسارات المكتوبة، أسئلة البرامج، أو أي شيء تفضل التواصل به كتابيًا. نرد خلال ٢٤ ساعة عمل.",
      whatsappDesc: "للأسئلة السريعة أثناء ساعات العمل. الردود عادةً في نفس اليوم. متوفر من الاثنين إلى الجمعة، ٩ صباحًا إلى ٦ مساءً بتوقيتك المحلي.",
      chatDesc: "متاح على الموقع أثناء ساعات العمل. يُجاب عليه عادةً في غضون خمس دقائق من قبل عضو في الفريق، وليس روبوت محادثة.",
      chatHours: "الإثنين-الجمعة، ٩ص-٦م بتوقيت وسط أمريكا",
      helpHeading: "بم يمكننا مساعدتك",
      helpTopics: [
        "أسئلة حول محتوى البرنامج وهيكله ومدته",
        "فهم أي البرامج هو الأنسب لأهدافك",
        "استفسارات الأسعار وخيارات الدفع",
        "أسئلة مرونة الجدول الزمني والتوافر",
        "مخاوف بشأن تاريخ التعلم السابق أو القدرة",
        "أسئلة فنية حول كيفية تقديم الجلسات عبر الإنترنت",
        "طلبات الحصول على معلومات عن خلفية المعلم",
        "أي تردد تود مناقشته قبل اتخاذ القرار"
      ],
      whyReachHeading: "لماذا يستحق التواصل العناء",
      whyReach: [
        { title: "الوضوح قبل الالتزام", body: "ستفهم بالضبط ما يتضمنه البرنامج، وما يكلفه، وما يبدو عليه جدولك الزمني الواقعي — قبل أي قرار." },
        { title: "تقييم التوافق الصادق", body: "إذا لم نكن الخيار المناسب لأهدافك، فسنقول ذلك. نفضل توجيهك إلى مكان آخر على تسجيل شخص لن يخدمه البرنامج." },
        { title: "وصول مباشر للخبرة", body: "تتحدث مع معلمين، وليس موظفي خدمة عملاء. الأسئلة حول التعليم تحصل على إجابات جوهرية." },
        { title: "لا التزام متبقي", body: "الاستفسار لا يلزمك بشيء. يمكنك التواصل معنا وحضور مكالمة تقييم، ثم تقرر عدم الاستمرار. هذه نتيجة طبيعية تمامًا." }
      ],
      whyReachFooter: "الخطوة الأولى هي دائمًا مجرد التحدث. لا نماذج. لا قمع مبيعات. مجرد محادثة مباشرة حول ما تحاول تحقيقه.",
    },
    privacy: {
      title: "سياسة الخصوصية",
      sections: [
        {
          title: "المعلومات التي نجمعها",
          body: "نجمع المعلومات التي تقدمها عند التسجيل أو الاشتراك، بما في ذلك اسمك وعنوان بريدك الإلكتروني وتفاصيل الدفع. كما نجمع بيانات استخدام أساسية لتحسين منصتنا."
        },
        {
          title: "كيف نستخدم معلوماتك",
          list: [
            "لتقديم وإدارة جلسات التعليم الخاصة بك",
            "لمعالجة المدفوعات بشكل آمن عبر Stripe",
            "لإرسال تقارير التقدم وتحديثات الحساب",
            "لتحسين منصتنا وتوافق المعلمين"
          ]
        },
        {
          title: "أمن البيانات",
          body: "نطبق تدابير أمنية متوافقة مع معايير الصناعة بما في ذلك التشفير أثناء النقل (TLS) وفي وضع الراحة. لا يتم أبدًا بيع بياناتك لأطراف ثالثة أو استخدامها للإعلانات."
        },
        {
          title: "تسجيلات الجلسات",
          body: "جلسات التعليم المباشرة لا تُسجل افتراضيًا. إذا تم تفعيل التسجيل لجلسة ما، سيتم إخطار كلا الطرفين ويجب الموافقة قبل بدء التسجيل."
        },
        {
          title: "حقوقك",
          body: "لديك الحق في الوصول إلى بياناتك الشخصية أو تصحيحها أو حذفها في أي وقت. لتقديم طلب، اتصل بنا على privacy@quranmasteronline.com. سنرد خلال ٣٠ يومًا."
        },
        {
          title: "خدمات الطرف الثالث",
          body: "نستخدم Stripe لمعالجة الدفع (متوافق مع PCI-DSS) و Firebase للمصادقة. يعمل هؤلاء الشركاء بموجب اتفاقيات صارمة لحماية البيانات."
        },
        {
          title: "تحديثات السياسة",
          body: "قد نقوم بتحديث هذه السياسة من وقت لآخر. سيتم إرسال التغييرات الجوهرية عبر البريد الإلكتروني قبل ٣٠ يومًا على الأقل."
        },
        {
          title: "اتصل بنا",
          body: "لأسئلة الخصوصية، راسلنا على privacy@quranmasteronline.com"
        }
      ]
    },
    terms: {
      title: "شروط الاستخدام",
      sections: [
        {
          title: "قبول الشروط",
          body: "باستخدام 'تعلم القرآن عبر الإنترنت'، فإنك توافق على الالتزام بشروط الاستخدام هذه. إذا كنت لا توافق، يُرجى عدم استخدام خدمتنا. استمرار الاستخدام بعد أي تغييرات يشكل قبولاً للشروط المحدثة."
        },
        {
          title: "خدمتنا",
          body: "'تعلم القرآن عبر الإنترنت' توفر جلسات تعليم قرآن مباشرة وفردية مع معلمين معتمدين. منصتنا تربط الطلاب بمعلمين مؤهلين لتعليم قراءة القرآن والتجويد والحفظ والدراسات الإسلامية."
        },
        {
          title: "الاشتراكات والمدفوعات",
          list: [
            "تُحصّل رسوم الاشتراك شهريًا مقدمًا",
            "يمكنك إلغاء اشتراكك في أي وقت من لوحة تحكم حسابك",
            "تتم مراجعة طلبات الاسترداد على أساس كل حالة على حدة",
            "تواصل مع info@quranmasteronline.com خلال ٣٠ يومًا من الخصم للنظر في الاسترداد"
          ]
        },
        {
          title: "الاستخدامات المحظورة",
          body: "أنت توافق على عدم إساءة استخدام منصتنا، بما في ذلك على سبيل المثال لا الحصر: مشاركة بيانات اعتماد الحساب، أو تسجيل الجلسات دون موافقة، أو استخدام الخدمة لأي غرض غير قانوني."
        },
        {
          title: "الملكية الفكرية",
          body: "اسم 'تعلم القرآن عبر الإنترنت' وشعاره وتصميم المنصة هي ملك لنا. المواد التعليمية المقدمة من المعلمين تظل ملكًا لمبدعيها الأصليين."
        },
        {
          title: "تحديد المسؤولية",
          body: "إجمالي مسؤوليتنا يقتصر على المبلغ الذي دفعته لنا في الـ ١٢ شهرًا الماضية. نحن غير مسؤولين عن الأضرار غير المباشرة أو التبعية."
        },
        {
          title: "اتصل بنا",
          body: "للأسئلة حول هذه الشروط، راسلنا على info@quranmasteronline.com"
        }
      ]
    },`;

content = content.replace(/contactCta: {[^]*?\n\s{4}}/, match => match + '\n' + enAbout);
// The second match will be for 'ar'
let index = 0;
content = content.replace(/contactCta: {[^]*?\n\s{4}}/g, match => {
    index++;
    if(index === 2) {
        return match + '\n' + arAbout;
    }
    return match;
});

fs.writeFileSync(path, content, 'utf8');
console.log('updated i18n');
