const fs = require('fs');

const path = './src/lib/i18n.ts';
let content = fs.readFileSync(path, 'utf8');

const enCoursesPages = `
    coursesPages: {
      quranReading: {
        title: "Learn Quran Reading",
        subtitle: "A structured journey to reading the Quran with proper pronunciation and fluency.",
        description: "This course is designed for beginners and those looking to correct their foundational reading skills. You will learn the Arabic alphabet, basic pronunciation, and progress to reading full verses smoothly.",
        learnTitle: "What you will learn",
        learnItems: [
          "Recognition and pronunciation of Arabic letters",
          "Connecting letters to form words",
          "Vowels and basic reading rules",
          "Fluency in reading short Surahs"
        ],
        featuresTitle: "Course Features",
        features: [
          "One-on-one live sessions",
          "Customized learning pace",
          "Progress tracking",
          "Interactive exercises"
        ],
        whoTitle: "Who this course is for",
        whoItems: [
          "Complete beginners with no Arabic knowledge",
          "Adults looking to revisit the basics",
          "Parents wanting their children to learn to read"
        ],
        formatTitle: "Class Format",
        formatItems: [
          "30 or 60 minute sessions",
          "Zoom or specialized virtual classroom",
          "Flexible scheduling"
        ],
        ctaTitle: "Start Reading the Quran Today",
        ctaDescription: "Take the first step towards reciting the Book of Allah.",
        ctaButton: "Book Free Trial"
      },
      tajweed: {
        title: "Tajweed Course",
        subtitle: "Master the rules of Quranic recitation.",
        description: "Take your recitation to the next level by mastering the science of Tajweed. Learn the exact pronunciation rules, characteristics of letters, and rhythm of recitation.",
        learnTitle: "What you will learn",
        learnItems: [
          "Makharij (Articulation points of letters)",
          "Sifat (Characteristics of letters)",
          "Rules of Noon and Meem Sakinah",
          "Madd rules (Elongation)"
        ],
        featuresTitle: "Course Features",
        features: [
          "Certified Tajweed instructors",
          "Audio feedback on recitation",
          "Comprehensive study materials",
          "Certification upon completion"
        ],
        whoTitle: "Who this course is for",
        whoItems: [
          "Students who can read Quran but want to perfect their recitation",
          "Imams and teachers seeking certification",
          "Anyone wanting to recite exactly as the Prophet (PBUH) did"
        ],
        formatTitle: "Class Format",
        formatItems: [
          "Intensive 1-on-1 coaching",
          "Regular assignments",
          "Recorded sessions for review"
        ],
        ctaTitle: "Perfect Your Recitation",
        ctaDescription: "Join our Tajweed mastery program and recite with confidence.",
        ctaButton: "Enroll Now"
      },
      quranMemorization: {
        title: "Quran Memorization (Hifz)",
        subtitle: "A systematic approach to memorizing the Holy Quran.",
        description: "Commit the Quran to memory with a proven system of memorization and retention. Our expert instructors guide you through daily lessons and regular review cycles.",
        learnTitle: "What you will learn",
        learnItems: [
          "Memorization techniques that work",
          "Systematic revision methods",
          "Maintaining memorized portions (Muraja'ah)",
          "Tajweed application during Hifz"
        ],
        featuresTitle: "Course Features",
        features: [
          "Personalized memorization schedule",
          "Daily accountability",
          "Monthly progress reports",
          "Ijazah track available"
        ],
        whoTitle: "Who this course is for",
        whoItems: [
          "Dedicated students aiming to become Hafiz",
          "Adults looking to memorize specific Surahs (e.g., Al-Kahf, Yaseen)",
          "Children starting their Hifz journey"
        ],
        formatTitle: "Class Format",
        formatItems: [
          "Daily or 3-days-a-week options",
          "Focus on both new lessons and review",
          "Constant assessment"
        ],
        ctaTitle: "Begin Your Hifz Journey",
        ctaDescription: "Start committing the words of Allah to memory.",
        ctaButton: "Book Assessment"
      },
      qaida: {
        title: "Learn Qaida Online",
        subtitle: "The essential foundation for reading Arabic and the Quran.",
        description: "Master the Noorani Qaida, the fundamental building block for Quranic literacy. This course is the perfect starting point for children and absolute beginners.",
        learnTitle: "What you will learn",
        learnItems: [
          "Arabic Alphabet",
          "Joint letters and shapes",
          "Harakat (Short vowels)",
          "Tanween and Sukoon"
        ],
        featuresTitle: "Course Features",
        features: [
          "Child-friendly instructors",
          "Engaging visual materials",
          "Step-by-step progression",
          "Focus on exact pronunciation"
        ],
        whoTitle: "Who this course is for",
        whoItems: [
          "Young children starting their Islamic education",
          "Adult converts to Islam",
          "Anyone who struggles with reading Arabic letters"
        ],
        formatTitle: "Class Format",
        formatItems: [
          "Short, engaging sessions for kids",
          "Interactive digital Qaida",
          "Regular parent updates"
        ],
        ctaTitle: "Build a Strong Foundation",
        ctaDescription: "Enroll in our Qaida course to start your learning journey right.",
        ctaButton: "Start Learning"
      },
      languageCourses: {
        title: "Islamic Language Courses",
        subtitle: "Understand the language of the Quran.",
        description: "Learn Quranic Arabic to understand the meaning behind the recitation. Move beyond reading and start comprehending the divine message directly.",
        learnTitle: "What you will learn",
        learnItems: [
          "Essential Quranic vocabulary",
          "Basic Arabic grammar (Nahw and Sarf)",
          "Sentence structure",
          "Translating common verses"
        ],
        featuresTitle: "Course Features",
        features: [
          "Curriculum focused on Quranic vocabulary",
          "Practical translation exercises",
          "Expert Arabic linguists",
          "Comprehensive workbooks"
        ],
        whoTitle: "Who this course is for",
        whoItems: [
          "Students wanting to understand their daily prayers",
          "Those wishing to connect deeper with the Quran",
          "Beginners in the Arabic language"
        ],
        formatTitle: "Class Format",
        formatItems: [
          "Structured modules",
          "Grammar drills and vocabulary building",
          "Interactive discussions"
        ],
        ctaTitle: "Understand the Divine Message",
        ctaDescription: "Unlock the meanings of the Quran by learning its language.",
        ctaButton: "View Options"
      }
    },`;

const arCoursesPages = `
    coursesPages: {
      quranReading: {
        title: "تعلم قراءة القرآن",
        subtitle: "رحلة منظمة لقراءة القرآن بالنطق الصحيح والطلاقة.",
        description: "تم تصميم هذا الدورة للمبتدئين والذين يتطلعون إلى تصحيح مهارات القراءة الأساسية لديهم. ستتعلم الأبجدية العربية، والنطق الأساسي، وتتقدم لقراءة الآيات الكاملة بسلاسة.",
        learnTitle: "ماذا ستتعلم",
        learnItems: [
          "التعرف على الحروف العربية ونطقها",
          "ربط الحروف لتكوين الكلمات",
          "الحركات وقواعد القراءة الأساسية",
          "الطلاقة في قراءة السور القصيرة"
        ],
        featuresTitle: "مميزات الدورة",
        features: [
          "جلسات مباشرة فردية",
          "وتيرة تعلم مخصصة",
          "تتبع التقدم",
          "تمارين تفاعلية"
        ],
        whoTitle: "لمن هذه الدورة",
        whoItems: [
          "المبتدئين تمامًا بدون معرفة سابقة باللغة العربية",
          "البالغين الذين يتطلعون لمراجعة الأساسيات",
          "الآباء الذين يرغبون في تعليم أبنائهم القراءة"
        ],
        formatTitle: "شكل الفصول",
        formatItems: [
          "جلسات لمدة ٣٠ أو ٦٠ دقيقة",
          "عبر زووم أو فصول افتراضية مخصصة",
          "جدولة مرنة"
        ],
        ctaTitle: "ابدأ في قراءة القرآن اليوم",
        ctaDescription: "اتخذ خطوتك الأولى نحو تلاوة كتاب الله.",
        ctaButton: "احجز جلسة تجريبية مجانية"
      },
      tajweed: {
        title: "دورة التجويد",
        subtitle: "أتقن قواعد التلاوة القرآنية.",
        description: "ارتقِ بتلاوتك إلى المستوى التالي من خلال إتقان علم التجويد. تعلم قواعد النطق الدقيقة، وصفات الحروف، وإيقاع التلاوة.",
        learnTitle: "ماذا ستتعلم",
        learnItems: [
          "مخارج الحروف",
          "صفات الحروف",
          "أحكام النون والميم الساكنة",
          "أحكام المدود"
        ],
        featuresTitle: "مميزات الدورة",
        features: [
          "معلمو تجويد معتمدون",
          "ملاحظات صوتية على التلاوة",
          "مواد دراسية شاملة",
          "شهادة عند الإتمام"
        ],
        whoTitle: "لمن هذه الدورة",
        whoItems: [
          "الطلاب الذين يجيدون القراءة ولكن يريدون إتقان التلاوة",
          "الأئمة والمعلمين الساعين للحصول على شهادة",
          "أي شخص يرغب في التلاوة كما فعل النبي (صلى الله عليه وسلم)"
        ],
        formatTitle: "شكل الفصول",
        formatItems: [
          "تدريب مكثف فردي",
          "واجبات منتظمة",
          "جلسات مسجلة للمراجعة"
        ],
        ctaTitle: "أتقن تلاوتك",
        ctaDescription: "انضم إلى برنامج إتقان التجويد لدينا وقم بالتلاوة بثقة.",
        ctaButton: "سجل الآن"
      },
      quranMemorization: {
        title: "تحفيظ القرآن (حفظ)",
        subtitle: "نهج منهجي لحفظ القرآن الكريم.",
        description: "احفظ القرآن باستخدام نظام مثبت للحفظ والتثبيت. يوجهك مدربونا الخبراء من خلال الدروس اليومية ودورات المراجعة المنتظمة.",
        learnTitle: "ماذا ستتعلم",
        learnItems: [
          "تقنيات الحفظ الفعالة",
          "طرق المراجعة المنهجية",
          "تثبيت الأجزاء المحفوظة (المراجعة)",
          "تطبيق التجويد أثناء الحفظ"
        ],
        featuresTitle: "مميزات الدورة",
        features: [
          "جدول حفظ مخصص",
          "مساءلة يومية",
          "تقارير تقدم شهرية",
          "مسار الإجازة متاح"
        ],
        whoTitle: "لمن هذه الدورة",
        whoItems: [
          "الطلاب المكرسون الذين يطمحون لأن يصبحوا حفظة",
          "البالغون الذين يتطلعون لحفظ سور معينة (مثل الكهف، يس)",
          "الأطفال الذين يبدأون رحلة الحفظ"
        ],
        formatTitle: "شكل الفصول",
        formatItems: [
          "خيارات يومية أو ٣ أيام في الأسبوع",
          "التركيز على كل من الدروس الجديدة والمراجعة",
          "تقييم مستمر"
        ],
        ctaTitle: "ابدأ رحلة الحفظ",
        ctaDescription: "ابدأ في حفظ كلمات الله في قلبك.",
        ctaButton: "احجز التقييم"
      },
      qaida: {
        title: "تعلم القاعدة عبر الإنترنت",
        subtitle: "الأساس الضروري لقراءة العربية والقرآن.",
        description: "أتقن القاعدة النورانية، اللبنة الأساسية لمحو الأمية القرآنية. هذه الدورة هي نقطة الانطلاق المثالية للأطفال والمبتدئين تمامًا.",
        learnTitle: "ماذا ستتعلم",
        learnItems: [
          "الأبجدية العربية",
          "الحروف المتصلة والأشكال",
          "الحركات (الفتحة، الكسرة، الضمة)",
          "التنوين والسكون"
        ],
        featuresTitle: "مميزات الدورة",
        features: [
          "معلمون مناسبون للأطفال",
          "مواد مرئية تفاعلية",
          "تقدم خطوة بخطوة",
          "التركيز على النطق الدقيق"
        ],
        whoTitle: "لمن هذه الدورة",
        whoItems: [
          "الأطفال الصغار الذين يبدأون تعليمهم الإسلامي",
          "المهتدون الجدد إلى الإسلام",
          "أي شخص يواجه صعوبة في قراءة الحروف العربية"
        ],
        formatTitle: "شكل الفصول",
        formatItems: [
          "جلسات قصيرة وتفاعلية للأطفال",
          "قاعدة رقمية تفاعلية",
          "تحديثات منتظمة للآباء"
        ],
        ctaTitle: "ابنِ أساسًا قويًا",
        ctaDescription: "سجل في دورة القاعدة لتبدأ رحلة التعلم بشكل صحيح.",
        ctaButton: "ابدأ التعلم"
      },
      languageCourses: {
        title: "دورات اللغات الإسلامية",
        subtitle: "افهم لغة القرآن.",
        description: "تعلم العربية القرآنية لتفهم المعنى وراء التلاوة. تجاوز القراءة وابدأ في استيعاب الرسالة الإلهية مباشرة.",
        learnTitle: "ماذا ستتعلم",
        learnItems: [
          "المفردات القرآنية الأساسية",
          "القواعد العربية الأساسية (النحو والصرف)",
          "بنية الجملة",
          "ترجمة الآيات الشائعة"
        ],
        featuresTitle: "مميزات الدورة",
        features: [
          "منهج يركز على المفردات القرآنية",
          "تمارين ترجمة عملية",
          "خبراء لغويون في العربية",
          "كتب عمل شاملة"
        ],
        whoTitle: "لمن هذه الدورة",
        whoItems: [
          "الطلاب الذين يرغبون في فهم صلواتهم اليومية",
          "أولئك الذين يرغبون في التواصل بشكل أعمق مع القرآن",
          "المبتدئين في اللغة العربية"
        ],
        formatTitle: "شكل الفصول",
        formatItems: [
          "وحدات دراسية منظمة",
          "تدريبات القواعد وبناء المفردات",
          "مناقشات تفاعلية"
        ],
        ctaTitle: "افهم الرسالة الإلهية",
        ctaDescription: "اكتشف معاني القرآن بتعلم لغته.",
        ctaButton: "عرض الخيارات"
      }
    },`;

content = content.replace(/about: {[^]*?\n\s{4}},/, match => enCoursesPages + '\\n' + match);

let count = 0;
content = content.replace(/about: {[^]*?\n\s{4}},/g, match => {
    count++;
    if(count === 2) {
        return arCoursesPages + '\\n' + match;
    }
    return match;
});

fs.writeFileSync(path, content, 'utf8');
console.log('updated i18n');
