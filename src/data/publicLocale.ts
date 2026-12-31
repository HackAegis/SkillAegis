import type { MirrorCarouselCard } from '../components/visuals/MirrorFlipCarousel';
import type { SupportedLanguage, UserRole } from '../types/domain';

export interface PublicLocale {
  hero: {
    eyebrow: string;
    headline: string;
    subLine1: string;
    subLine2: string;
    c1: string;
    c2: string;
    disclaimer: string;
  };
  research: {
    title: string;
    subtitle: string;
    items: Array<{ detail: string; source: string }>;
  };
  howItWorks: {
    title: string;
    subtitle: string;
    stepPrefix: string;
    carouselLabel: string;
    prevLabel: string;
    nextLabel: string;
    cards: MirrorCarouselCard[];
  };
  roles: {
    title: string;
    subtitle: (count: number) => string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    clearAriaLabel: string;
    allCategory: string;
    categoryLabels: Record<string, string>;
    showing: (shown: number, total: number) => string;
    levelLabel: (count: number) => string;
    noMatch: (query: string) => string;
    resetFilters: string;
    inspectRole: string;
    moreSuffix: (count: number) => string;
    viewAll: (total: number, hidden: number) => string;
    showFewer: string;
    coreSkillsHeading: string;
    tracksHeading: string;
    blindScoredNote: string;
    exploreInWorkspace: string;
  };
  pillars: Array<{ title: string; desc: string }>;
  tracks: {
    candidate: {
      ribbon: string;
      eyebrow: string;
      title: string;
      desc: string;
      points: string[];
      meta: string;
      action: string;
      previewLabel: string;
      openWorkspace: string;
      previewCards: Array<{ title: string; desc: string }>;
    };
    employer: {
      ribbon: string;
      eyebrow: string;
      title: string;
      desc: string;
      points: string[];
      meta: string;
      action: string;
      previewLabel: string;
      openWorkspace: string;
      previewCards: Array<{ title: string; desc: string }>;
    };
  };
  bharat: {
    ribbon: string;
    tag: string;
    title: string;
    desc: string;
  };
  faq: {
    title: string;
    items: Array<{ q: string; a: string }>;
  };
  closing: {
    title: string;
    subtitle: string;
  };
  footer: {
    tagline: string;
    desc: string;
    platformHeading: string;
    journeysHeading: string;
    envHeading: string;
    envNotice: string;
    linkHome: string;
    linkHowItWorks: string;
    linkRoles: string;
    linkResources: string;
    linkCandidates: string;
    linkCompanies: string;
    linkFaq: string;
    bottomTagline: string;
    demoMeta: string;
  };
  auth: {
    titleLogin: string;
    titleRegister: string;
    subtitle: string;
    badge: string;
    googleBtn: string;
    googleLoading: string;
    orDivider: string;
    tabLogin: string;
    tabRegister: string;
    selectRole: string;
    fullName: string;
    email: string;
    password: string;
    passwordHint: string;
    submitLogin: string;
    submitRegister: (roleTitle: string) => string;
    sessionNote: string;
    demoHeading: string;
    demoSubtitle: string;
    demoSuffix: string;
    roleCards: Record<UserRole, { title: string; badge: string; subtitle: string }>;
  };
}

export const PUBLIC_LOCALE: Record<SupportedLanguage, PublicLocale> = {
  en: {
    hero: {
      eyebrow: 'Proof Over Pedigree · Fair Hiring Infrastructure for India',
      headline: 'Prove Your Skills. Unlock Your Potential.',
      subLine1: 'An evidence-driven platform where real capabilities',
      subLine2: 'create opportunities beyond college names and academic labels.',
      c1: 'Start Your Skill Journey',
      c2: 'Hire Through Skills',
      disclaimer: 'No guaranteed job claims · Practical evaluation · Privacy-protected candidate identity',
    },
    research: {
      title: 'Traditional hiring filters on labels. Skill-Aegis focuses on capability.',
      subtitle: 'Grounded in publicly reported Indian graduate hiring research.',
      items: [
        {
          detail: 'Graduate employability reported in India Skills Report 2026',
          source: 'Wheebox / CII / AICTE',
        },
        {
          detail: 'Employers prioritizing practical skills over degrees',
          source: 'NASSCOM Talent Report',
        },
        {
          detail: 'Engineering graduates lacking role-ready practical proof',
          source: 'Aspiring Minds / SHL',
        },
        {
          detail: 'Drop in callback bias with anonymized skill screening',
          source: 'Harvard / MIT Field Studies',
        },
      ],
    },
    howItWorks: {
      title: 'How Skill-Aegis works',
      subtitle: 'Swipe, click, or use arrow keys to step through how real practice connects to fair blind shortlisting.',
      stepPrefix: 'STEP',
      carouselLabel: 'How Skill-Aegis works steps',
      prevLabel: 'Previous step',
      nextLabel: 'Next step',
      cards: [
        {
          num: '01',
          tag: 'Role Selection',
          title: 'Choose a role & level',
          desc: 'Pick tailored career tracks such as SDE-1, Data Analyst, QA Engineer, or Associate PM with transparent published rules.',
          metric: '10+',
          metricLabel: 'Role-calibrated tracks',
          gradient: 'from-[#AB54F7] via-[#C4327E] to-[#704496]',
          glow: 'rgba(171, 84, 247, 0.36)',
          icon: 'compass',
        },
        {
          num: '02',
          tag: 'Real Work Tasks',
          title: 'Complete practical tasks',
          desc: 'Show what you can build, query, debug, or analyze under consistent duration, marks, and difficulty balance.',
          metric: '100%',
          metricLabel: 'Published grading criteria',
          gradient: 'from-[#FF6A00] via-[#FB3B66] to-[#EA0444]',
          glow: 'rgba(251, 59, 102, 0.36)',
          icon: 'task',
        },
        {
          num: '03',
          tag: 'Authenticity Layer',
          title: 'Build verified evidence',
          desc: 'Task-specific checks, revision snapshots, and follow-up reasoning stay separate from your score and support human review.',
          metric: '4-Tier',
          metricLabel: 'Evidence proof badges',
          gradient: 'from-[#2F7A4F] via-[#00AA3C] to-[#10B981]',
          glow: 'rgba(0, 170, 60, 0.34)',
          icon: 'shield',
        },
        {
          num: '04',
          tag: 'Blind Shortlist',
          title: 'Reviewed without bias',
          desc: 'Names, colleges, and CGPA stay shielded behind anonymous references until an employer authorizes a shortlist reveal.',
          metric: '0',
          metricLabel: 'College labels shown initially',
          gradient: 'from-[#244985] via-[#3955DA] to-[#698AFD]',
          glow: 'rgba(57, 85, 218, 0.38)',
          icon: 'blind',
        },
      ],
    },
    roles: {
      title: 'Explore career roles',
      subtitle: (count) => `Browse ${count} structured role tracks. Click any card to expand skills and level expectations.`,
      searchPlaceholder: 'Search role or skill…',
      searchAriaLabel: 'Search career roles',
      clearAriaLabel: 'Clear role search',
      allCategory: 'All',
      categoryLabels: {
        All: 'All',
        Engineering: 'Engineering',
        'Data & AI': 'Data & AI',
        Infrastructure: 'Infrastructure',
        'Quality & Security': 'Quality & Security',
        'Design & Product': 'Design & Product',
      },
      showing: (shown, total) => `Showing ${shown} of ${total} ${total === 1 ? 'role' : 'roles'}`,
      levelLabel: (count) => `${count} ${count === 1 ? 'Level' : 'Levels'}`,
      noMatch: (query) => `No career roles matched "${query}".`,
      resetFilters: 'Reset filters',
      inspectRole: 'Inspect role',
      moreSuffix: (count) => `+${count} more`,
      viewAll: (total, hidden) => `View all ${total} career roles (+${hidden})`,
      showFewer: 'Show fewer roles',
      coreSkillsHeading: 'Core Demonstrated Skills',
      tracksHeading: 'Role Tracks & Expectations',
      blindScoredNote: 'Blind-scored using published task rubrics.',
      exploreInWorkspace: 'Explore in workspace',
    },
    pillars: [
      {
        title: 'Practical Skill Assessments',
        desc: 'Task-based evaluations designed around real role demands with transparent duration, marks, and difficulty rules. General certifications and company assessments stay strictly separate.',
      },
      {
        title: 'Verified Work Evidence',
        desc: 'Submission verification examines real task outputs, revision history, and concise follow-up explanations—never relying on unreliable AI-text detectors alone.',
      },
      {
        title: 'Privacy-Protected Blind Hiring',
        desc: 'Personal identity details stay separated until an employer authorizes a shortlist reveal. Fairness insights help teams monitor scoring consistency over time.',
      },
    ],
    tracks: {
      candidate: {
        ribbon: 'Free Track',
        eyebrow: 'For Graduates & Learners',
        title: 'Stand out for what you can actually do',
        desc: 'Build verified proof before sending another ignored résumé. Move from guided learning to blind skill shortlisting at your own pace.',
        points: [
          'Structured role-based learning paths before you test.',
          'Blind evaluation removes college-tier and CGPA filtering bias.',
          'Shareable Skill Passport backed by real work evidence.',
          'Right to human review and appeal if a submission is flagged.',
        ],
        meta: 'Click card to preview workspace',
        action: 'Start Journey',
        previewLabel: 'Preview',
        openWorkspace: 'Open Candidate Workspace',
        previewCards: [
          { title: 'Interactive Coding Lab', desc: 'Solve role-aligned tasks with transparent rubrics and saved local drafts.' },
          { title: 'Skill Gap Tracker', desc: 'See exact strengths and priority topics before attempting company tests.' },
          { title: 'Blind Skill Passport', desc: 'Share anonymous evidence codes without exposing college pedigree.' },
          { title: 'Fair Appeal Flow', desc: 'Request human review with your explanation whenever a check needs context.' },
        ],
      },
      employer: {
        ribbon: 'Premium',
        eyebrow: 'For Hiring Teams & Companies',
        title: 'Shortlist faster with stronger skill signal',
        desc: 'Define published criteria, test applicants fairly with zero college-tier leakage, and compare blind shortlists side by side.',
        points: [
          'Full control over approved assessment pools and passing thresholds.',
          'Consistent randomized ordering preserving exact marks and difficulty mix.',
          'Anonymous candidate evidence cards before authorized identity reveal.',
          'Fairness insights to compare blind shortlists against résumé baselines.',
        ],
        meta: 'Click card to preview workspace',
        action: 'Hire Through Skills',
        previewLabel: 'Preview',
        openWorkspace: 'Open Company Workspace',
        previewCards: [
          { title: 'Question Bank Control', desc: 'Approve role-specific questions with exact difficulty and mark weighting.' },
          { title: 'Blind Evidence Cards', desc: 'Evaluate work outputs using anonymous reference IDs before reveal.' },
          { title: 'Fairness Analytics', desc: 'Track shortlist overlap between blind skill checks and résumé screening.' },
          { title: 'Structured Reveals', desc: 'Authorize identity reveal only once a candidate passes your published bar.' },
        ],
      },
    },
    bharat: {
      ribbon: 'Bharat First',
      tag: 'Built for Bharat',
      title: 'Accessible on mobile devices, slow networks, and Indian languages',
      desc: 'Skill-Aegis prioritizes low-bandwidth responsiveness, large touch targets, readable contrast in both light and dark modes, and starter localization across English, Hindi, and Marathi. Assessment translations always require linguistic quality checks before scoring.',
    },
    faq: {
      title: 'Frequently asked questions',
      items: [
        {
          q: 'Does Skill-Aegis guarantee a job or certification?',
          a: 'No. Skill-Aegis provides fair, evidence-backed skill assessments and transparent verification. Passing depends on meeting published role criteria, and final hiring decisions belong to employers.',
        },
        {
          q: 'How does blind evaluation protect candidates from college bias?',
          a: 'Candidate names, college names, CGPA, and contact details are stored separately in a privacy-protected identity record. During evaluation and initial shortlisting, employers review only an anonymous reference and verified work evidence.',
        },
        {
          q: 'Do you reject candidates automatically using AI text detectors?',
          a: 'Never. Automated AI-text detectors are unreliable and are not treated as proof of misconduct. Submission verification relies on task-specific checks, revision evidence, follow-up explanations, and human review with an appeal process.',
        },
        {
          q: 'Can I use Skill-Aegis on a basic Android phone or slow network?',
          a: 'Yes, the candidate experience is designed mobile-first with large touch targets, lightweight layouts, and starter localization in English, Hindi, and Marathi. Offline draft sync and voice assistance are planned in later phases.',
        },
        {
          q: 'How do employers control their own assessments?',
          a: 'Employers define role requirements, marks, passing thresholds, and difficulty ratios. They control which questions enter their approved pool so every applicant is judged under consistent, published rules.',
        },
      ],
    },
    closing: {
      title: 'Ready to put demonstrated skill first?',
      subtitle: 'Create your local demo profile or explore predefined role accounts with zero backend setup required.',
    },
    footer: {
      tagline: 'Proof Over Pedigree · Fair Hiring Infrastructure',
      desc: 'Evidence-first skill verification built for graduates across India. Blind evaluation protects candidates from college-tier bias while keeping human review transparent.',
      platformHeading: 'Platform',
      journeysHeading: 'Journeys',
      envHeading: 'Environment Notice',
      envNotice: 'This interactive showcase uses Firebase Auth (Google Login) paired with local IndexedDB demonstration data. Shortlists shown are simulated and not production hiring decisions.',
      linkHome: 'Home',
      linkHowItWorks: 'How It Works',
      linkRoles: 'Explore Roles',
      linkResources: 'Resources',
      linkCandidates: 'For Candidates',
      linkCompanies: 'For Companies',
      linkFaq: 'FAQ',
      bottomTagline: 'Proof Over Pedigree',
      demoMeta: 'EN · हिन्दी · मराठी · Local-First Demo',
    },
    auth: {
      titleLogin: 'Sign in to SkillAegis',
      titleRegister: 'Create your demo account',
      subtitle: 'Proof Over Pedigree · Choose a role workspace or sign in securely',
      badge: 'Local Demo Mode',
      googleBtn: 'Continue with Google',
      googleLoading: 'Signing in...',
      orDivider: 'or use local credentials',
      tabLogin: 'Sign In',
      tabRegister: 'Register',
      selectRole: 'Select your workspace role',
      fullName: 'Full Name',
      email: 'Email',
      password: 'Password',
      passwordHint: '(min 6 chars)',
      submitLogin: 'Sign In',
      submitRegister: (roleTitle) => `Create ${roleTitle} Account`,
      sessionNote: 'Demonstration-level local session stored in your browser. Not production backend authentication.',
      demoHeading: 'One-click demonstration accounts',
      demoSubtitle: 'Jump straight into any role with pre-seeded synthetic records.',
      demoSuffix: 'Demo',
      roleCards: {
        candidate: {
          title: 'Candidate',
          badge: 'Free Track',
          subtitle: 'Take assessments, close skill gaps, and build a blind Skill Passport.',
        },
        employer: {
          title: 'Employer',
          badge: 'Hiring Team',
          subtitle: 'Post roles, configure skill tests, and shortlist candidates blindly.',
        },
        reviewer: {
          title: 'Reviewer',
          badge: 'Audit Panel',
          subtitle: 'Audit WorkDNA evidence, FairScore signals, and candidate appeals.',
        },
        admin: {
          title: 'Admin',
          badge: 'Governance',
          subtitle: 'Moderate content, verify companies, and manage local demo state.',
        },
      },
    },
  },
  hi: {
    hero: {
      eyebrow: 'प्रमाण, संस्थान नहीं · भारत के लिए निष्पक्ष भर्ती ढाँचा',
      headline: 'अपना कौशल सिद्ध करें। नए अवसर खोलें।',
      subLine1: 'एक प्रमाण-आधारित मंच जहाँ वास्तविक क्षमता',
      subLine2: 'कॉलेज के नाम और अंकों से आगे अवसर बनाती है।',
      c1: 'अपनी कौशल यात्रा शुरू करें',
      c2: 'कौशल के आधार पर चयन करें',
      disclaimer: 'नौकरी की कोई झूठी गारंटी नहीं · व्यावहारिक मूल्यांकन · गोपनीय उम्मीदवार पहचान',
    },
    research: {
      title: 'पारंपरिक भर्ती लेबल पर छँटनी करती है। स्किल-एजिस क्षमता पर केंद्रित है।',
      subtitle: 'भारत में स्नातक भर्ती से जुड़े सार्वजनिक शोध पर आधारित।',
      items: [
        {
          detail: 'इंडिया स्किल्स रिपोर्ट 2026 में दर्ज स्नातक रोजगार योग्यता',
          source: 'Wheebox / CII / AICTE',
        },
        {
          detail: 'डिग्री से अधिक व्यावहारिक कौशल को प्राथमिकता देने वाले नियोक्ता',
          source: 'NASSCOM Talent Report',
        },
        {
          detail: 'व्यावहारिक प्रमाण की कमी वाले इंजीनियरिंग स्नातक',
          source: 'Aspiring Minds / SHL',
        },
        {
          detail: 'गुमनाम कौशल स्क्रीनिंग से कॉलबैक पक्षपात में कमी',
          source: 'Harvard / MIT Field Studies',
        },
      ],
    },
    howItWorks: {
      title: 'स्किल-एजिस कैसे काम करता है',
      subtitle: 'स्वाइप करें, क्लिक करें या एरो कुंजी से देखें कि अभ्यास निष्पक्ष ब्लाइंड शॉर्टलिस्टिंग से कैसे जुड़ता है।',
      stepPrefix: 'चरण',
      carouselLabel: 'स्किल-एजिस कार्यप्रणाली चरण',
      prevLabel: 'पिछला चरण',
      nextLabel: 'अगला चरण',
      cards: [
        {
          num: '01',
          tag: 'भूमिका चयन',
          title: 'भूमिका और स्तर चुनें',
          desc: 'पारदर्शी नियमों के साथ SDE-1, डेटा विश्लेषक, QA इंजीनियर या एसोसिएट PM जैसे ट्रैक चुनें।',
          metric: '10+',
          metricLabel: 'कौशल-आधारित ट्रैक',
          gradient: 'from-[#AB54F7] via-[#C4327E] to-[#704496]',
          glow: 'rgba(171, 84, 247, 0.36)',
          icon: 'compass',
        },
        {
          num: '02',
          tag: 'व्यावहारिक कार्य',
          title: 'वास्तविक कार्य पूरे करें',
          desc: 'समान समय, अंक और कठिनाई संतुलन के साथ कोड लिखें, क्वेरी करें, डिबग करें या विश्लेषण दिखाएँ।',
          metric: '100%',
          metricLabel: 'प्रकाशित मूल्यांकन मानदंड',
          gradient: 'from-[#FF6A00] via-[#FB3B66] to-[#EA0444]',
          glow: 'rgba(251, 59, 102, 0.36)',
          icon: 'task',
        },
        {
          num: '03',
          tag: 'प्रामाणिकता स्तर',
          title: 'सत्यापित प्रमाण बनाएँ',
          desc: 'कार्य-आधारित जाँच, संशोधन इतिहास और संक्षिप्त स्पष्टीकरण स्कोर से अलग मानव समीक्षा में मदद करते हैं।',
          metric: '4-स्तर',
          metricLabel: 'प्रमाण बैज प्रणाली',
          gradient: 'from-[#2F7A4F] via-[#00AA3C] to-[#10B981]',
          glow: 'rgba(0, 170, 60, 0.34)',
          icon: 'shield',
        },
        {
          num: '04',
          tag: 'ब्लाइंड शॉर्टलिस्ट',
          title: 'बिना पक्षपात के समीक्षा',
          desc: 'नियोक्ता की अनुमति से पहचान प्रकट होने तक नाम, कॉलेज और CGPA गुमनाम संदर्भ के पीछे सुरक्षित रहते हैं।',
          metric: '0',
          metricLabel: 'शुरू में दिखने वाले कॉलेज लेबल',
          gradient: 'from-[#244985] via-[#3955DA] to-[#698AFD]',
          glow: 'rgba(57, 85, 218, 0.38)',
          icon: 'blind',
        },
      ],
    },
    roles: {
      title: 'करियर भूमिकाएँ देखें',
      subtitle: (count) => `${count} संरचित भूमिका ट्रैक देखें। कौशल और अपेक्षाएँ देखने के लिए किसी भी कार्ड पर क्लिक करें।`,
      searchPlaceholder: 'भूमिका या कौशल खोजें…',
      searchAriaLabel: 'करियर भूमिकाएँ खोजें',
      clearAriaLabel: 'खोज साफ़ करें',
      allCategory: 'All',
      categoryLabels: {
        All: 'सभी',
        Engineering: 'इंजीनियरिंग',
        'Data & AI': 'डेटा और AI',
        Infrastructure: 'इंफ्रास्ट्रक्चर',
        'Quality & Security': 'गुणवत्ता व सुरक्षा',
        'Design & Product': 'डिज़ाइन व प्रोडक्ट',
      },
      showing: (shown, total) => `${total} में से ${shown} भूमिकाएँ दिख रही हैं`,
      levelLabel: (count) => `${count} स्तर`,
      noMatch: (query) => `"${query}" से मेल खाने वाली कोई भूमिका नहीं मिली।`,
      resetFilters: 'फ़िल्टर रीसेट करें',
      inspectRole: 'भूमिका देखें',
      moreSuffix: (count) => `+${count} और`,
      viewAll: (total, hidden) => `सभी ${total} भूमिकाएँ देखें (+${hidden})`,
      showFewer: 'कम भूमिकाएँ दिखाएँ',
      coreSkillsHeading: 'प्रमुख प्रदर्शित कौशल',
      tracksHeading: 'भूमिका स्तर और अपेक्षाएँ',
      blindScoredNote: 'प्रकाशित कार्य रूब्रिक के आधार पर ब्लाइंड स्कोरिंग।',
      exploreInWorkspace: 'कार्यक्षेत्र में देखें',
    },
    pillars: [
      {
        title: 'व्यावहारिक कौशल मूल्यांकन',
        desc: 'वास्तविक भूमिका माँगों पर आधारित कार्य-परीक्षण, स्पष्ट समय, अंक और कठिनाई नियमों के साथ। सामान्य प्रमाणपत्र और कंपनी परीक्षाएँ अलग रहती हैं।',
      },
      {
        title: 'सत्यापित कार्य प्रमाण',
        desc: 'सत्यापन वास्तविक आउटपुट, संशोधन इतिहास और संक्षिप्त स्पष्टीकरण देखता है—केवल अविश्वसनीय AI-टेक्स्ट डिटेक्टर पर निर्भर नहीं होता।',
      },
      {
        title: 'गोपनीयता-सुरक्षित ब्लाइंड भर्ती',
        desc: 'शॉर्टलिस्ट अनुमति मिलने तक व्यक्तिगत पहचान छिपी रहती है। निष्पक्षता अंतर्दृष्टि टीमों को स्कोरिंग में समानता बनाए रखने में मदद करती है।',
      },
    ],
    tracks: {
      candidate: {
        ribbon: 'निःशुल्क',
        eyebrow: 'स्नातकों और सीखने वालों के लिए',
        title: 'आप वास्तव में क्या कर सकते हैं, उससे पहचान बनाएँ',
        desc: 'एक और अनदेखा रिज़्यूमे भेजने से पहले सत्यापित प्रमाण तैयार करें। अपनी गति से मार्गदर्शन से ब्लाइंड शॉर्टलिस्टिंग तक बढ़ें।',
        points: [
          'परीक्षा से पहले भूमिका-आधारित संरचित लर्निंग पाथ।',
          'ब्लाइंड मूल्यांकन कॉलेज-टियर और CGPA पक्षपात हटाता है।',
          'वास्तविक कार्य प्रमाण के साथ साझा करने योग्य स्किल पासपोर्ट।',
          'यदि सबमिशन फ़्लैग हो तो मानव समीक्षा और अपील का अधिकार।',
        ],
        meta: 'कार्यक्षेत्र पूर्वावलोकन के लिए क्लिक करें',
        action: 'यात्रा शुरू करें',
        previewLabel: 'पूर्वावलोकन',
        openWorkspace: 'उम्मीदवार कार्यक्षेत्र खोलें',
        previewCards: [
          { title: 'इंटरएक्टिव कोडिंग लैब', desc: 'पारदर्शी रूब्रिक और स्थानीय ड्राफ्ट बचत के साथ कार्य हल करें।' },
          { title: 'स्किल गैप ट्रैकर', desc: 'कंपनी परीक्षा से पहले अपनी मज़बूती और ज़रूरी विषय जानें।' },
          { title: 'ब्लाइंड स्किल पासपोर्ट', desc: 'कॉलेज नाम दिखाए बिना गुमनाम प्रमाण कोड साझा करें।' },
          { title: 'निष्पक्ष अपील प्रवाह', desc: 'जब भी संदर्भ की आवश्यकता हो, स्पष्टीकरण सहित मानव समीक्षा माँगें।' },
        ],
      },
      employer: {
        ribbon: 'प्रीमियम',
        eyebrow: 'नियुक्ति टीमों और कंपनियों के लिए',
        title: 'मज़बूत कौशल संकेत के साथ तेज़ी से शॉर्टलिस्ट करें',
        desc: 'प्रकाशित मानदंड तय करें, बिना कॉलेज-नाम लीकेज के निष्पक्ष परीक्षण करें और ब्लाइंड शॉर्टलिस्ट की तुलना करें।',
        points: [
          'स्वीकृत प्रश्न पूल और पासिंग अंकों पर पूरा नियंत्रण।',
          'अंक और कठिनाई संतुलन बनाए रखते हुए रैंडमाइज्ड प्रश्न क्रम।',
          'पहचान प्रकट करने से पहले गुमनाम कार्य-प्रमाण कार्ड।',
          'रिज़्यूमे बेसलाइन से ब्लाइंड शॉर्टलिस्ट की निष्पक्षता तुलना।',
        ],
        meta: 'कार्यक्षेत्र पूर्वावलोकन के लिए क्लिक करें',
        action: 'कौशल से चयन करें',
        previewLabel: 'पूर्वावलोकन',
        openWorkspace: 'कंपनी कार्यक्षेत्र खोलें',
        previewCards: [
          { title: 'प्रश्न बैंक नियंत्रण', desc: 'सटीक कठिनाई और अंकों के साथ भूमिका-विशिष्ट प्रश्न स्वीकृत करें।' },
          { title: 'ब्लाइंड प्रमाण कार्ड', desc: 'पहचान प्रकट करने से पहले गुमनाम संदर्भ ID से कार्य परखें।' },
          { title: 'निष्पक्षता विश्लेषण', desc: 'ब्लाइंड कौशल जाँच और रिज़्यूमे स्क्रीनिंग के अंतर को ट्रैक करें।' },
          { title: 'संरचित पहचान प्रकटीकरण', desc: 'उम्मीदवार के मानदंड पार करने पर ही पहचान प्रकट करने की अनुमति दें।' },
        ],
      },
    },
    bharat: {
      ribbon: 'भारत प्रथम',
      tag: 'भारत के लिए निर्मित',
      title: 'मोबाइल, धीमे नेटवर्क और भारतीय भाषाओं में सरल पहुँच',
      desc: 'स्किल-एजिस कम बैंडविड्थ, बड़े टच बटन, लाइट व डार्क मोड में स्पष्ट कंट्रास्ट और अंग्रेज़ी, हिन्दी व मराठी स्थानीयकरण को प्राथमिकता देता है। स्कोरिंग से पहले अनुवाद की भाषा गुणवत्ता जाँच आवश्यक है।',
    },
    faq: {
      title: 'अक्सर पूछे जाने वाले प्रश्न',
      items: [
        {
          q: 'क्या स्किल-एजिस नौकरी या प्रमाणपत्र की गारंटी देता है?',
          a: 'नहीं। स्किल-एजिस निष्पक्ष, प्रमाण-आधारित कौशल मूल्यांकन और पारदर्शी सत्यापन प्रदान करता है। अंतिम चयन निर्णय नियोक्ताओं का होता है।',
        },
        {
          q: 'ब्लाइंड मूल्यांकन कॉलेज पक्षपात से उम्मीदवारों की रक्षा कैसे करता है?',
          a: 'नाम, कॉलेज, CGPA और संपर्क जानकारी अलग गोपनीय रिकॉर्ड में सुरक्षित रहती है। प्रारंभिक मूल्यांकन में नियोक्ता केवल गुमनाम संदर्भ और कार्य प्रमाण देखते हैं।',
        },
        {
          q: 'क्या आप AI टेक्स्ट डिटेक्टर से उम्मीदवारों को स्वतः अस्वीकार करते हैं?',
          a: 'कभी नहीं। स्वचालित AI डिटेक्टर अविश्वसनीय हैं। सत्यापन कार्य-आधारित जाँच, संशोधन इतिहास, स्पष्टीकरण और मानव समीक्षा पर आधारित होता है।',
        },
        {
          q: 'क्या मैं सामान्य Android फ़ोन या धीमे नेटवर्क पर उपयोग कर सकता हूँ?',
          a: 'हाँ, इंटरफ़ेस मोबाइल-फ़र्स्ट, हल्का और अंग्रेज़ी, हिन्दी व मराठी समर्थन के साथ तैयार किया गया है।',
        },
        {
          q: 'नियोक्ता अपने मूल्यांकन को कैसे नियंत्रित करते हैं?',
          a: 'नियोक्ता भूमिका आवश्यकताएँ, अंक, पासिंग सीमा और कठिनाई अनुपात स्वयं तय करते हैं ताकि सभी आवेदकों की निष्पक्ष तुलना हो।',
        },
      ],
    },
    closing: {
      title: 'क्या आप प्रदर्शित कौशल को पहले रखने के लिए तैयार हैं?',
      subtitle: 'बिना किसी बैकएंड सेटअप के अपना स्थानीय डेमो प्रोफ़ाइल बनाएँ या पूर्व-निर्धारित भूमिका खाते देखें।',
    },
    footer: {
      tagline: 'प्रमाण, संस्थान नहीं · निष्पक्ष भर्ती ढाँचा',
      desc: 'भारत भर के स्नातकों के लिए प्रमाण-आधारित कौशल सत्यापन। ब्लाइंड मूल्यांकन कॉलेज पक्षपात से रक्षा करता है और मानव समीक्षा को पारदर्शी रखता है।',
      platformHeading: 'प्लेटफ़ॉर्म',
      journeysHeading: 'यात्राएँ',
      envHeading: 'वातावरण सूचना',
      envNotice: 'यह इंटरएक्टिव डेमो Firebase Auth (Google Login) और स्थानीय IndexedDB डेटा का उपयोग करता है। दिखाई गई शॉर्टलिस्ट सिम्युलेटेड हैं।',
      linkHome: 'होम',
      linkHowItWorks: 'कैसे काम करता है',
      linkRoles: 'भूमिकाएँ देखें',
      linkResources: 'संसाधन',
      linkCandidates: 'उम्मीदवारों के लिए',
      linkCompanies: 'कंपनियों के लिए',
      linkFaq: 'सामान्य प्रश्न',
      bottomTagline: 'प्रमाण, संस्थान नहीं',
      demoMeta: 'EN · हिन्दी · मराठी · स्थानीय डेमो',
    },
    auth: {
      titleLogin: 'SkillAegis में साइन इन करें',
      titleRegister: 'अपना डेमो खाता बनाएँ',
      subtitle: 'प्रमाण, संस्थान नहीं · भूमिका कार्यक्षेत्र चुनें या सुरक्षित साइन इन करें',
      badge: 'लोकल डेमो मोड',
      googleBtn: 'Google से जारी रखें',
      googleLoading: 'साइन इन हो रहा है...',
      orDivider: 'या स्थानीय क्रेडेंशियल उपयोग करें',
      tabLogin: 'साइन इन',
      tabRegister: 'पंजीकरण',
      selectRole: 'अपनी कार्यक्षेत्र भूमिका चुनें',
      fullName: 'पूरा नाम',
      email: 'ईमेल',
      password: 'पासवर्ड',
      passwordHint: '(न्यूनतम 6 अक्षर)',
      submitLogin: 'साइन इन करें',
      submitRegister: (roleTitle) => `${roleTitle} खाता बनाएँ`,
      sessionNote: 'यह ब्राउज़र में सहेजा गया डेमो सत्र है, प्रोडक्शन बैकएंड ऑथेंटिकेशन नहीं।',
      demoHeading: 'एक-क्लिक डेमो खाते',
      demoSubtitle: 'पूर्व-निर्धारित सिंथेटिक डेटा के साथ तुरंत किसी भी भूमिका में जाएँ।',
      demoSuffix: 'डेमो',
      roleCards: {
        candidate: {
          title: 'उम्मीदवार',
          badge: 'निःशुल्क ट्रैक',
          subtitle: 'मूल्यांकन दें, कौशल कमी पूरी करें और ब्लाइंड स्किल पासपोर्ट बनाएँ।',
        },
        employer: {
          title: 'नियोक्ता',
          badge: 'नियुक्ति टीम',
          subtitle: 'भूमिकाएँ प्रकाशित करें, टेस्ट सेट करें और ब्लाइंड शॉर्टलिस्ट बनाएँ।',
        },
        reviewer: {
          title: 'समीक्षक',
          badge: 'ऑडिट पैनल',
          subtitle: 'WorkDNA प्रमाण, FairScore संकेत और अपील की समीक्षा करें।',
        },
        admin: {
          title: 'एडमिन',
          badge: 'प्रशासन',
          subtitle: 'सामग्री संयमित करें, कंपनियों को सत्यापित करें और डेमो डेटा सँभालें।',
        },
      },
    },
  },
  mr: {
    hero: {
      eyebrow: 'गुणवत्तेचा पुरावा, कॉलेजचे नाव नाही · भारतासाठी निष्पक्ष भरती रचना',
      headline: 'तुमचे कौशल्य सिद्ध करा. संधींचे नवे दार उघडा.',
      subLine1: 'पुराव्यांवर आधारित व्यासपीठ जिथे प्रत्यक्ष क्षमता',
      subLine2: 'कॉलेजचे नाव आणि गुणांपलीकडे संधी निर्माण करते.',
      c1: 'तुमचा कौशल्य प्रवास सुरू करा',
      c2: 'कौशल्याच्या आधारे निवड करा',
      disclaimer: 'नोकरीची खोटी हमी नाही · प्रत्यक्ष मूल्यमापन · गोपनीय उमेदवार ओळख',
    },
    research: {
      title: 'पारंपरिक भरती लेबलवर निवड करते. स्किल-एजिस क्षमतेवर लक्ष केंद्रित करतो.',
      subtitle: 'भारतातील पदवीधर भरतीवरील सार्वजनिक संशोधनावर आधारित.',
      items: [
        {
          detail: 'इंडिया स्किल्स रिपोर्ट 2026 मध्ये नोंदवलेली पदवीधर रोजगारक्षमता',
          source: 'Wheebox / CII / AICTE',
        },
        {
          detail: 'पदवीपेक्षा प्रत्यक्ष कौशल्याला प्राधान्य देणारे नियोक्ते',
          source: 'NASSCOM Talent Report',
        },
        {
          detail: 'प्रत्यक्ष कामाच्या पुराव्याची कमतरता असलेले अभियांत्रिकी पदवीधर',
          source: 'Aspiring Minds / SHL',
        },
        {
          detail: 'निनावी कौशल्य तपासणीमुळे कॉलबॅक पक्षपातात घट',
          source: 'Harvard / MIT Field Studies',
        },
      ],
    },
    howItWorks: {
      title: 'स्किल-एजिस कसे चालते',
      subtitle: 'स्वाइप करा, क्लिक करा किंवा अ‍ॅरो की वापरून प्रत्यक्ष सराव आणि निष्पक्ष ब्लाइंड शॉर्टलिस्टिंग कसे जोडते ते पहा.',
      stepPrefix: 'टप्पा',
      carouselLabel: 'स्किल-एजिस कार्यप्रणाली टप्पे',
      prevLabel: 'मागील टप्पा',
      nextLabel: 'पुढील टप्पा',
      cards: [
        {
          num: '01',
          tag: 'भूमिका निवड',
          title: 'भूमिका व स्तर निवडा',
          desc: 'पारदर्शक नियमांसह SDE-1, डेटा अ‍ॅनालिस्ट, QA इंजिनिअर किंवा असोसिएट PM सारखे ट्रॅक निवडा.',
          metric: '10+',
          metricLabel: 'कौशल्य-आधारित ट्रॅक',
          gradient: 'from-[#AB54F7] via-[#C4327E] to-[#704496]',
          glow: 'rgba(171, 84, 247, 0.36)',
          icon: 'compass',
        },
        {
          num: '02',
          tag: 'प्रत्यक्ष कार्ये',
          title: 'प्रत्यक्ष कार्ये पूर्ण करा',
          desc: 'समान वेळ, गुण आणि काठिण्य पातळीसह कोड लिहा, क्वेरी करा, डिबग करा किंवा विश्लेषण सादर करा.',
          metric: '100%',
          metricLabel: 'प्रकाशित गुणदान निकष',
          gradient: 'from-[#FF6A00] via-[#FB3B66] to-[#EA0444]',
          glow: 'rgba(251, 59, 102, 0.36)',
          icon: 'task',
        },
        {
          num: '03',
          tag: 'विश्वसनीयता थर',
          title: 'सत्यापित पुरावे तयार करा',
          desc: 'कार्य-आधारित तपासणी, बदल इतिहास आणि स्पष्टीकरण स्कोअरपासून वेगळे राहून मानवी पुनरावलोकनास मदत करतात.',
          metric: '4-स्तर',
          metricLabel: 'पुरावा बॅज प्रणाली',
          gradient: 'from-[#2F7A4F] via-[#00AA3C] to-[#10B981]',
          glow: 'rgba(0, 170, 60, 0.34)',
          icon: 'shield',
        },
        {
          num: '04',
          tag: 'ब्लाइंड शॉर्टलिस्ट',
          title: 'पक्षपाताशिवाय पुनरावलोकन',
          desc: 'नियोक्त्याच्या परवानगीशिवाय नाव, कॉलेज आणि CGPA निनावी संदर्भामागे सुरक्षित राहतात.',
          metric: '0',
          metricLabel: 'सुरुवातीला दिसणारी कॉलेज नावे',
          gradient: 'from-[#244985] via-[#3955DA] to-[#698AFD]',
          glow: 'rgba(57, 85, 218, 0.38)',
          icon: 'blind',
        },
      ],
    },
    roles: {
      title: 'करियर भूमिका पहा',
      subtitle: (count) => `${count} संरचित भूमिका ट्रॅक पहा. कौशल्ये व अपेक्षा पाहण्यासाठी कोणत्याही कार्डवर क्लिक करा.`,
      searchPlaceholder: 'भूमिका किंवा कौशल्य शोधा…',
      searchAriaLabel: 'करियर भूमिका शोधा',
      clearAriaLabel: 'शोध साफ करा',
      allCategory: 'All',
      categoryLabels: {
        All: 'सर्व',
        Engineering: 'इंजिनिअरिंग',
        'Data & AI': 'डेटा आणि AI',
        Infrastructure: 'इन्फ्रास्ट्रक्चर',
        'Quality & Security': 'गुणवत्ता व सुरक्षा',
        'Design & Product': 'डिझाइन व प्रॉडक्ट',
      },
      showing: (shown, total) => `${total} पैकी ${shown} भूमिका दिसत आहेत`,
      levelLabel: (count) => `${count} स्तर`,
      noMatch: (query) => `"${query}" शी जुळणारी कोणतीही भूमिका आढळली नाही.`,
      resetFilters: 'फिल्टर रीसेट करा',
      inspectRole: 'भूमिका पहा',
      moreSuffix: (count) => `+${count} अधिक`,
      viewAll: (total, hidden) => `सर्व ${total} भूमिका पहा (+${hidden})`,
      showFewer: 'कमी भूमिका दाखवा',
      coreSkillsHeading: 'मुख्य प्रदर्शित कौशल्ये',
      tracksHeading: 'भूमिका स्तर आणि अपेक्षा',
      blindScoredNote: 'प्रकाशित कार्य रूब्रिकनुसार ब्लाइंड गुणदान.',
      exploreInWorkspace: 'कार्यक्षेत्रात पहा',
    },
    pillars: [
      {
        title: 'प्रत्यक्ष कौशल्य मूल्यमापन',
        desc: 'वास्तविक कामाच्या गरजांवर आधारित चाचण्या—स्पष्ट वेळ, गुण आणि काठिण्य नियमांसह. सामान्य प्रमाणपत्रे व कंपनी चाचण्या वेगळ्या राहतात.',
      },
      {
        title: 'सत्यापित कामाचे पुरावे',
        desc: 'तपासणी प्रत्यक्ष आउटपुट, बदल इतिहास आणि स्पष्टीकरणावर आधारित असते—केवळ AI-टेक्स्ट डिटेक्टरवर अवलंबून नाही.',
      },
      {
        title: 'गोपनीयता-सुरक्षित ब्लाइंड भरती',
        desc: 'शॉर्टलिस्ट मंजुरीपर्यंत वैयक्तिक ओळख लपवलेली राहते. निष्पक्षता अंतर्दृष्टीमुळे गुणदानात सातत्य राखता येते.',
      },
    ],
    tracks: {
      candidate: {
        ribbon: 'मोफत ट्रॅक',
        eyebrow: 'पदवीधर आणि शिकणाऱ्यांसाठी',
        title: 'तुम्ही प्रत्यक्ष काय करू शकता यावरून ओळख बनवा',
        desc: 'दुर्लक्षित रेझ्युमे पाठवण्यापूर्वी सत्यापित पुरावे तयार करा. तुमच्या गतीने मार्गदर्शनातून ब्लाइंड शॉर्टलिस्टिंगकडे जा.',
        points: [
          'चाचणीपूर्वी भूमिका-आधारित संरचित लर्निंग पाथ.',
          'ब्लाइंड मूल्यमापनामुळे कॉलेज व CGPA पक्षपात दूर होतो.',
          'प्रत्यक्ष पुराव्यांवर आधारित शेअर करता येण्याजोगा स्किल पासपोर्ट.',
          'फ्लॅग झाल्यास मानवी पुनरावलोकन आणि अपीलाचा हक्क.',
        ],
        meta: 'कार्यक्षेत्र पाहण्यासाठी क्लिक करा',
        action: 'प्रवास सुरू करा',
        previewLabel: 'पूर्वावलोकन',
        openWorkspace: 'उमेदवार कार्यक्षेत्र उघडा',
        previewCards: [
          { title: 'इंटरअ‍ॅक्टिव्ह कोडिंग लॅब', desc: 'स्पष्ट रूब्रिक आणि स्थानिक मसुदा बचतीसह कार्ये सोडवा.' },
          { title: 'स्किल गॅप ट्रॅकर', desc: 'कंपनी चाचणीपूर्वी तुमची बलस्थाने आणि महत्त्वाचे विषय पहा.' },
          { title: 'ब्लाइंड स्किल पासपोर्ट', desc: 'कॉलेज नाव न दाखवता निनावी पुरावा कोड शेअर करा.' },
          { title: 'निष्पक्ष अपील प्रक्रिया', desc: 'जेव्हा संदर्भाची गरज असेल तेव्हा स्पष्टीकरणासह मानवी पुनरावलोकन मागा.' },
        ],
      },
      employer: {
        ribbon: 'प्रीमियम',
        eyebrow: 'भरती संघ आणि कंपन्यांसाठी',
        title: 'मजबूत कौशल्य पुराव्यासह जलद शॉर्टलिस्ट करा',
        desc: 'प्रकाशित निकष ठरवा, कॉलेज नावाशिवाय निष्पक्ष चाचण्या घ्या आणि ब्लाइंड शॉर्टलिस्टची तुलना करा.',
        points: [
          'मंजूर प्रश्न बँक आणि उत्तीर्ण गुणांवर पूर्ण नियंत्रण.',
          'गुण आणि काठिण्य समतोल राखणारा रँडमाइज्ड प्रश्न क्रम.',
          'ओळख उघड करण्यापूर्वी निनावी कामाचे पुरावा कार्ड.',
          'रेझ्युमे बेसलाइनच्या तुलनेत ब्लाइंड शॉर्टलिस्ट निष्पक्षता तपासणी.',
        ],
        meta: 'कार्यक्षेत्र पाहण्यासाठी क्लिक करा',
        action: 'कौशल्याद्वारे निवड करा',
        previewLabel: 'पूर्वावलोकन',
        openWorkspace: 'कंपनी कार्यक्षेत्र उघडा',
        previewCards: [
          { title: 'प्रश्न बँक नियंत्रण', desc: 'अचूक काठिण्य आणि गुणांसह भूमिका-विशिष्ट प्रश्न मंजूर करा.' },
          { title: 'ब्लाइंड पुरावा कार्ड', desc: 'ओळख उघड करण्यापूर्वी निनावी संदर्भ ID द्वारे कामाचे मूल्यमापन करा.' },
          { title: 'निष्पक्षता विश्लेषण', desc: 'ब्लाइंड कौशल्य तपासणी आणि रेझ्युमे स्क्रीनिंगमधील फरक पहा.' },
          { title: 'संरचित ओळख उघड करणे', desc: 'उमेदवाराने निकष पूर्ण केल्यावरच ओळख उघड करण्याची परवानगी द्या.' },
        ],
      },
    },
    bharat: {
      ribbon: 'भारत प्रथम',
      tag: 'भारतासाठी निर्मित',
      title: 'मोबाइल, मंद नेटवर्क आणि भारतीय भाषांमध्ये सोपी उपलब्धता',
      desc: 'स्किल-एजिस कमी बँडविड्थ, मोठे टच बटण, लाइट व डार्क मोडमध्ये स्पष्ट कॉन्ट्रास्ट आणि इंग्रजी, हिंदी व मराठी भाषांतराला प्राधान्य देतो.',
    },
    faq: {
      title: 'वारंवार विचारले जाणारे प्रश्न',
      items: [
        {
          q: 'स्किल-एजिस नोकरी किंवा प्रमाणपत्राची हमी देतो का?',
          a: 'नाही. स्किल-एजिस निष्पक्ष, पुराव्यावर आधारित कौशल्य मूल्यमापन देतो. अंतिम निवडीचा निर्णय नियोक्त्यांचा असतो.',
        },
        {
          q: 'ब्लाइंड मूल्यमापन कॉलेज पक्षपातापासून कसे संरक्षण करते?',
          a: 'नाव, कॉलेज, CGPA आणि संपर्क माहिती वेगळ्या गोपनीय नोंदीत राहते. सुरुवातीच्या तपासणीत फक्त निनावी संदर्भ व कामाचे पुरावे दिसतात.',
        },
        {
          q: 'AI टेक्स्ट डिटेक्टरद्वारे उमेदवार आपोआप नाकारले जातात का?',
          a: 'कधीच नाही. स्वयंचलित AI डिटेक्टर विश्वसनीय नाहीत. तपासणी प्रत्यक्ष कार्य, बदल इतिहास आणि मानवी पुनरावलोकनावर आधारित असते.',
        },
        {
          q: 'मी सामान्य Android फोन किंवा मंद नेटवर्कवर वापरू शकतो का?',
          a: 'होय, इंटरफेस मोबाइल-फर्स्ट, हलका आणि इंग्रजी, हिंदी व मराठी समर्थनासह बनवलेला आहे.',
        },
        {
          q: 'नियोक्ते त्यांचे मूल्यमापन कसे नियंत्रित करतात?',
          a: 'नियोक्ते भूमिका निकष, गुण, उत्तीर्ण मर्यादा आणि काठिण्य प्रमाण स्वतः ठरवतात.',
        },
      ],
    },
    closing: {
      title: 'प्रत्यक्ष कौशल्याला प्राधान्य देण्यासाठी तयार आहात का?',
      subtitle: 'कोणत्याही बॅकएंड सेटअपशिवाय स्थानिक डेमो प्रोफाइल तयार करा किंवा पूर्व-निर्धारित भूमिका खाती पहा.',
    },
    footer: {
      tagline: 'गुणवत्तेचा पुरावा, कॉलेजचे नाव नाही · निष्पक्ष भरती रचना',
      desc: 'भारतातील पदवीधरांसाठी पुराव्यावर आधारित कौशल्य पडताळणी. ब्लाइंड मूल्यमापन कॉलेज पक्षपात टाळते आणि मानवी पुनरावलोकन पारदर्शक ठेवते.',
      platformHeading: 'व्यासपीठ',
      journeysHeading: 'प्रवास',
      envHeading: 'वातावरण सूचना',
      envNotice: 'हे इंटरअ‍ॅक्टिव्ह डेमो Firebase Auth (Google Login) आणि स्थानिक IndexedDB डेटा वापरते. दाखवलेल्या शॉर्टलिस्ट सिम्युलेटेड आहेत.',
      linkHome: 'मुख्यपृष्ठ',
      linkHowItWorks: 'हे कसे चालते',
      linkRoles: 'भूमिका पहा',
      linkResources: 'संसाधने',
      linkCandidates: 'उमेदवारांसाठी',
      linkCompanies: 'कंपन्यांसाठी',
      linkFaq: 'सामान्य प्रश्न',
      bottomTagline: 'गुणवत्तेचा पुरावा, कॉलेजचे नाव नाही',
      demoMeta: 'EN · हिन्दी · मराठी · स्थानिक डेमो',
    },
    auth: {
      titleLogin: 'SkillAegis मध्ये साइन इन करा',
      titleRegister: 'तुमचे डेमो खाते तयार करा',
      subtitle: 'गुणवत्तेचा पुरावा, कॉलेजचे नाव नाही · कार्यक्षेत्र निवडा किंवा सुरक्षित साइन इन करा',
      badge: 'लोकल डेमो मोड',
      googleBtn: 'Google सह सुरू ठेवा',
      googleLoading: 'साइन इन होत आहे...',
      orDivider: 'किंवा स्थानिक क्रेडेंशियल्स वापरा',
      tabLogin: 'साइन इन',
      tabRegister: 'नोंदणी',
      selectRole: 'तुमची कार्यक्षेत्र भूमिका निवडा',
      fullName: 'पूर्ण नाव',
      email: 'ईमेल',
      password: 'पासवर्ड',
      passwordHint: '(किमान 6 अक्षरे)',
      submitLogin: 'साइन इन करा',
      submitRegister: (roleTitle) => `${roleTitle} खाते तयार करा`,
      sessionNote: 'हा ब्राउझरमध्ये जतन केलेला डेमो सेशन आहे, प्रोडक्शन बॅकएंड ऑथेंटिकेशन नाही.',
      demoHeading: 'एक-क्लिक डेमो खाती',
      demoSubtitle: 'पूर्व-निर्धारित सिंथेटिक डेटासह थेट कोणत्याही भूमिकेत प्रवेश करा.',
      demoSuffix: 'डेमो',
      roleCards: {
        candidate: {
          title: 'उमेदवार',
          badge: 'मोफत ट्रॅक',
          subtitle: 'चाचण्या द्या, कमतरता दूर करा आणि ब्लाइंड स्किल पासपोर्ट बनवा.',
        },
        employer: {
          title: 'नियोक्ता',
          badge: 'भरती संघ',
          subtitle: 'भूमिका प्रकाशित करा, चाचण्या सेट करा आणि ब्लाइंड शॉर्टलिस्ट करा.',
        },
        reviewer: {
          title: 'समीक्षक',
          badge: 'ऑडिट पॅनल',
          subtitle: 'WorkDNA पुरावे, FairScore संकेत आणि अपीलांची तपासणी करा.',
        },
        admin: {
          title: 'अ‍ॅडमिन',
          badge: 'प्रशासन',
          subtitle: 'मजकूर व्यवस्थापित करा, कंपन्या सत्यापित करा आणि डेमो डेटा सांभाळा.',
        },
      },
    },
  },
};
