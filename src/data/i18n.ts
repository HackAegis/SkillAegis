import type { SupportedLanguage } from '../types/domain';

export interface UiStrings {
  brandTagline: string;
  navOverview: string;
  navCandidate: string;
  navEmployer: string;
  navAdmin: string;
  navArchitecture: string;
  navChecklist: string;
  navHome: string;
  navExploreRoles: string;
  navHowItWorks: string;
  navForCompanies: string;
  navResources: string;
  heroTitle: string;
  heroSubtitle: string;
  openChecklist: string;
  openCandidateShell: string;
  languageLabel: string;
  translationNote: string;
  emptyStateTitle: string;
  lightMode: string;
  darkMode: string;
  // Common actions & utility
  signIn: string;
  signOut: string;
  getStarted: string;
  myWorkspace: string;
  demoAccounts: string;
  switchRole: string;
  save: string;
  cancel: string;
  close: string;
  apply: string;
  reset: string;
  search: string;
  viewDetails: string;
  submit: string;
  back: string;
  next: string;
  loading: string;
  // Workspaces
  candidateWorkspace: string;
  employerWorkspace: string;
  reviewerWorkspace: string;
  adminWorkspace: string;
  // Accessibility
  accessibility: string;
  textSize: string;
  textNormal: string;
  textLarge: string;
  textExtraLarge: string;
  highContrast: string;
  reducedMotion: string;
  simplifiedView: string;
  accessibilityHint: string;
  // Offline
  offlineTitle: string;
  offlineMessage: string;
  offlineExamPolicy: string;
  onlineRestored: string;
  // Candidate Dashboard & Tabs
  tabOverview: string;
  tabAssessments: string;
  tabCodingLab: string;
  tabGapsRoadmap: string;
  tabOpportunities: string;
  tabDefense: string;
  tabPassport: string;
  tabProfile: string;
  // Assessment instructions
  assessmentInstructionsTitle: string;
  assessmentInstructionsBody: string;
  assessmentTimerNote: string;
  startAssessment: string;
  // Learning & Profile
  learningNotesTitle: string;
  learningNotesHint: string;
  notesSavedLocally: string;
  educationLabel: string;
  projectUrlInvalid: string;
  publicPreview: string;
  proofTierSelf: string;
  proofTierAssessment: string;
  proofTierReviewer: string;
  proofTierCertified: string;
  // Key Employer Labels
  employerTabJobs: string;
  employerTabQuestions: string;
  employerTabShortlist: string;
  employerTabReports: string;
  employerTabSettings: string;
  blindEvaluationNote: string;
  employerTrustAnalytics: string;
}

export const UI_STRINGS: Record<SupportedLanguage, UiStrings> = {
  en: {
    brandTagline: 'Proof Over Pedigree',
    navOverview: 'Overview',
    navCandidate: 'Candidate',
    navEmployer: 'Employer',
    navAdmin: 'Admin & Review',
    navArchitecture: 'Architecture',
    navChecklist: 'Master Checklist',
    navHome: 'Home',
    navExploreRoles: 'Explore Roles',
    navHowItWorks: 'How It Works',
    navForCompanies: 'For Companies',
    navResources: 'Resources',
    heroTitle: 'Hire on demonstrated skill, not college name.',
    heroSubtitle:
      'Skill-Aegis separates candidate identity from evaluation so overlooked graduates prove real capability through practical work, blind review, and transparent evidence.',
    openChecklist: 'Open Master Checklist',
    openCandidateShell: 'Explore Candidate Shell',
    languageLabel: 'Language',
    translationNote: 'UI scaffolding localized. Assessment items and technical syntax remain in standard English/code until professionally validated.',
    emptyStateTitle: 'No live records yet',
    lightMode: 'Light',
    darkMode: 'Dark',
    signIn: 'Sign In',
    signOut: 'Sign out',
    getStarted: 'Get Started',
    myWorkspace: 'My Workspace',
    demoAccounts: 'Demo Accounts',
    switchRole: 'Switch Role',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    apply: 'Apply',
    reset: 'Reset',
    search: 'Search',
    viewDetails: 'View Details',
    submit: 'Submit',
    back: 'Back',
    next: 'Next',
    loading: 'Loading...',
    candidateWorkspace: 'Candidate Workspace',
    employerWorkspace: 'Employer Workspace',
    reviewerWorkspace: 'Reviewer Workspace',
    adminWorkspace: 'Admin Workspace',
    accessibility: 'Accessibility',
    textSize: 'Text Size',
    textNormal: 'Default',
    textLarge: 'Large',
    textExtraLarge: 'XL',
    highContrast: 'High Contrast',
    reducedMotion: 'Reduced Motion',
    simplifiedView: 'Simplified Layout',
    accessibilityHint: 'Saved locally on this device. Code blocks keep monospace syntax unchanged.',
    offlineTitle: 'Offline demo mode',
    offlineMessage: 'No internet connection detected. Your saved roadmap, drafts, and learning notes stay available locally in this browser.',
    offlineExamPolicy: 'High-stakes timed exams are not certified offline; reconnect before submitting official assessments in production.',
    onlineRestored: 'Back online',
    tabOverview: 'Overview',
    tabAssessments: 'Assessments',
    tabCodingLab: 'Coding Lab',
    tabGapsRoadmap: 'Gaps & Roadmap',
    tabOpportunities: 'Opportunities',
    tabDefense: 'Skill Defense',
    tabPassport: 'Skill Passport',
    tabProfile: 'Profile & Proof',
    assessmentInstructionsTitle: 'Assessment Instructions',
    assessmentInstructionsBody: 'Answer each prompt clearly in your own words. Code syntax, SQL keywords, and technical identifiers stay in standard format.',
    assessmentTimerNote: 'Timer runs in the browser for demo pacing. Drafts are saved locally.',
    startAssessment: 'Start Assessment',
    learningNotesTitle: 'Local Learning Notes',
    learningNotesHint: 'Save study takeaways for this role. Stored offline in your browser only.',
    notesSavedLocally: 'Notes saved locally',
    educationLabel: 'Education (Optional)',
    projectUrlInvalid: 'Please enter a valid URL starting with http:// or https://',
    publicPreview: 'Public Profile Preview',
    proofTierSelf: 'Self-declared',
    proofTierAssessment: 'Assessment-supported',
    proofTierReviewer: 'Reviewer-reviewed',
    proofTierCertified: 'Certified',
    employerTabJobs: 'Jobs & Roles',
    employerTabQuestions: 'Question Bank',
    employerTabShortlist: 'Blind Shortlist',
    employerTabReports: 'Reports',
    employerTabSettings: 'Company',
    blindEvaluationNote: 'Candidate names, colleges, and marks stay masked until human reveal is recorded.',
    employerTrustAnalytics: 'Employer Trust Analytics',
  },
  hi: {
    brandTagline: 'प्रमाण, संस्थान नहीं',
    navOverview: 'अवलोकन',
    navCandidate: 'उम्मीदवार',
    navEmployer: 'नियोक्ता',
    navAdmin: 'समीक्षा और व्यवस्थापक',
    navArchitecture: 'आर्किटेक्चर',
    navChecklist: 'मास्टर चेकलिस्ट',
    navHome: 'होम',
    navExploreRoles: 'भूमिकाएँ देखें',
    navHowItWorks: 'कैसे काम करता है',
    navForCompanies: 'कंपनियों के लिए',
    navResources: 'संसाधन',
    heroTitle: 'कॉलेज के नाम पर नहीं, प्रमाणित कौशल पर चयन करें।',
    heroSubtitle:
      'स्किल-एजिस मूल्यांकन के दौरान उम्मीदवार की पहचान को अलग रखता है ताकि हर स्नातक व्यावहारिक कार्य और पारदर्शी प्रमाण के ज़रिए अपनी क्षमता दिखा सके।',
    openChecklist: 'मास्टर चेकलिस्ट खोलें',
    openCandidateShell: 'उम्मीदवार शेल देखें',
    languageLabel: 'भाषा',
    translationNote: 'इंटरफ़ेस शब्द हिन्दी में हैं। कोड सिंटैक्स और मूल्यांकन प्रश्नों की स्वतंत्र भाषा जाँच अलग से आवश्यक है।',
    emptyStateTitle: 'अभी कोई लाइव रिकॉर्ड नहीं',
    lightMode: 'लाइट',
    darkMode: 'डार्क',
    signIn: 'साइन इन',
    signOut: 'साइन आउट',
    getStarted: 'शुरू करें',
    myWorkspace: 'मेरा कार्यक्षेत्र',
    demoAccounts: 'डेमो खाते',
    switchRole: 'भूमिका बदलें',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    close: 'बंद करें',
    apply: 'आवेदन करें',
    reset: 'रीसेट',
    search: 'खोजें',
    viewDetails: 'विवरण देखें',
    submit: 'जमा करें',
    back: 'पीछे',
    next: 'आगे',
    loading: 'लोड हो रहा है...',
    candidateWorkspace: 'उम्मीदवार कार्यक्षेत्र',
    employerWorkspace: 'नियोक्ता कार्यक्षेत्र',
    reviewerWorkspace: 'समीक्षक कार्यक्षेत्र',
    adminWorkspace: 'एडमिन कार्यक्षेत्र',
    accessibility: 'सुगम्यता',
    textSize: 'फ़ॉन्ट आकार',
    textNormal: 'सामान्य',
    textLarge: 'बड़ा',
    textExtraLarge: 'अति बड़ा',
    highContrast: 'उच्च कंट्रास्ट',
    reducedMotion: 'कम एनीमेशन',
    simplifiedView: 'सरल लेआउट',
    accessibilityHint: 'इस डिवाइस पर स्थानीय रूप से सहेजा गया। कोड ब्लॉक मानक रूप में रहते हैं।',
    offlineTitle: 'ऑफ़लाइन डेमो मोड',
    offlineMessage: 'इंटरनेट कनेक्शन नहीं है। आपका रोडमैप, ड्राफ्ट और सीखने के नोट्स ब्राउज़र में उपलब्ध हैं।',
    offlineExamPolicy: 'उच्च-स्तरीय समयबद्ध परीक्षाएँ ऑफ़लाइन प्रमाणित नहीं हैं; आधिकारिक सबमिशन के लिए पुनः कनेक्ट करें।',
    onlineRestored: 'फिर से ऑनलाइन',
    tabOverview: 'सारांश',
    tabAssessments: 'मूल्यांकन',
    tabCodingLab: 'कोडिंग लैब',
    tabGapsRoadmap: 'कमी व रोडमैप',
    tabOpportunities: 'अवसर',
    tabDefense: 'स्किल डिफेंस',
    tabPassport: 'स्किल पासपोर्ट',
    tabProfile: 'प्रोफ़ाइल व प्रमाण',
    assessmentInstructionsTitle: 'मूल्यांकन निर्देश',
    assessmentInstructionsBody: 'प्रत्येक प्रश्न का उत्तर अपने शब्दों में स्पष्ट रूप से दें। कोड सिंटैक्स और तकनीकी शब्द मानक अंग्रेजी प्रारूप में रहेंगे।',
    assessmentTimerNote: 'डेमो के लिए टाइमर ब्राउज़र में चलता है। ड्राफ्ट स्थानीय रूप से सहेजे जाते हैं।',
    startAssessment: 'मूल्यांकन शुरू करें',
    learningNotesTitle: 'स्थानीय सीखने के नोट्स',
    learningNotesHint: 'इस भूमिका के लिए अपने नोट्स सहेजें। यह केवल आपके ब्राउज़र में ऑफ़लाइन रहते हैं।',
    notesSavedLocally: 'नोट्स स्थानीय रूप से सहेजे गए',
    educationLabel: 'शिक्षा (वैकल्पिक)',
    projectUrlInvalid: 'कृपया http:// या https:// से शुरू होने वाला मान्य URL दर्ज करें।',
    publicPreview: 'सार्वजनिक प्रोफ़ाइल पूर्वावलोकन',
    proofTierSelf: 'स्वयं-घोषित',
    proofTierAssessment: 'मूल्यांकन-समर्थित',
    proofTierReviewer: 'समीक्षक-सत्यापित',
    proofTierCertified: 'प्रमाणित',
    employerTabJobs: 'नौकरियाँ व भूमिकाएँ',
    employerTabQuestions: 'प्रश्न बैंक',
    employerTabShortlist: 'ब्लाइंड शॉर्टलिस्ट',
    employerTabReports: 'रिपोर्ट',
    employerTabSettings: 'कंपनी',
    blindEvaluationNote: 'मानव समीक्षा के बाद प्रकट करने तक नाम, कॉलेज और अंक छिपे रहते हैं।',
    employerTrustAnalytics: 'नियोक्ता विश्वास विश्लेषण',
  },
  mr: {
    brandTagline: 'गुणवत्तेचा पुरावा, कॉलेजचे नाव नाही',
    navOverview: 'आढावा',
    navCandidate: 'उमेदवार',
    navEmployer: 'नियोक्ता',
    navAdmin: 'पुनरावलोकन आणि प्रशासक',
    navArchitecture: 'आर्किटेक्चर',
    navChecklist: 'मास्टर चेकलिस्ट',
    navHome: 'मुख्यपृष्ठ',
    navExploreRoles: 'भूमिका पहा',
    navHowItWorks: 'हे कसे चालते',
    navForCompanies: 'कंपन्यांसाठी',
    navResources: 'संसाधने',
    heroTitle: 'कॉलेजच्या नावावर नव्हे, प्रत्यक्ष कौशल्यावर निवड करा.',
    heroSubtitle:
      'स्किल-एजिस मूल्यमापनादरम्यान उमेदवाराची ओळख वेगळी ठेवतो, ज्यामुळे प्रत्येक पदवीधर प्रत्यक्ष काम आणि पारदर्शक पुराव्यांद्वारे आपली क्षमता सिद्ध करू शकतो.',
    openChecklist: 'मास्टर चेकलिस्ट उघडा',
    openCandidateShell: 'उमेदवार शेल पहा',
    languageLabel: 'भाषा',
    translationNote: 'इंटरफेस भाषा मराठीत आहे. कोड सिंटॅक्स आणि मूल्यमापन प्रश्नांची स्वतंत्र गुणवत्ता तपासणी आवश्यक आहे.',
    emptyStateTitle: 'अद्याप कोणतीही नोंद नाही',
    lightMode: 'लाइट',
    darkMode: 'डार्क',
    signIn: 'साइन इन',
    signOut: 'साइन आउट',
    getStarted: 'सुरू करा',
    myWorkspace: 'माझे कार्यक्षेत्र',
    demoAccounts: 'डेमो खाती',
    switchRole: 'भूमिका बदला',
    save: 'जतन करा',
    cancel: 'रद्द करा',
    close: 'बंद करा',
    apply: 'अर्ज करा',
    reset: 'रीसेट',
    search: 'शोधा',
    viewDetails: 'तपशील पहा',
    submit: 'सबमिट करा',
    back: 'मागे',
    next: 'पुढे',
    loading: 'लोड होत आहे...',
    candidateWorkspace: 'उमेदवार कार्यक्षेत्र',
    employerWorkspace: 'नियोक्ता कार्यक्षेत्र',
    reviewerWorkspace: 'समीक्षक कार्यक्षेत्र',
    adminWorkspace: 'अ‍ॅडमिन कार्यक्षेत्र',
    accessibility: 'सुलभता',
    textSize: 'मजकूर आकार',
    textNormal: 'सामान्य',
    textLarge: 'मोठा',
    textExtraLarge: 'अति मोठा',
    highContrast: 'उच्च कॉन्ट्रास्ट',
    reducedMotion: 'कमी अ‍ॅनिमेशन',
    simplifiedView: 'सोपी मांडणी',
    accessibilityHint: 'या डिव्हाइसवर स्थानिकरित्या जतन केले आहे. कोड ब्लॉक मानक स्वरूपात राहतात.',
    offlineTitle: 'ऑफलाइन डेमो मोड',
    offlineMessage: 'इंटरनेट कनेक्शन नाही. तुमचा रोडमॅप, मसुदे आणि शिकण्याच्या नोंदी ब्राउझरमध्ये उपलब्ध आहेत.',
    offlineExamPolicy: 'वेळबद्ध मुख्य परीक्षा ऑफलाइन प्रमाणित नाहीत; अधिकृत सबमिशनसाठी पुन्हा कनेक्ट करा.',
    onlineRestored: 'पुन्हा ऑनलाइन',
    tabOverview: 'आढावा',
    tabAssessments: 'मूल्यमापन',
    tabCodingLab: 'कोडिंग लॅब',
    tabGapsRoadmap: 'कमतरता व रोडमॅप',
    tabOpportunities: 'संधी',
    tabDefense: 'स्किल डिफेन्स',
    tabPassport: 'स्किल पासपोर्ट',
    tabProfile: 'प्रोफाइल व पुरावे',
    assessmentInstructionsTitle: 'मूल्यमापन सूचना',
    assessmentInstructionsBody: 'प्रत्येक प्रश्नाचे उत्तर आपल्या शब्दांत स्पष्ट द्या. कोड सिंटॅक्स आणि तांत्रिक संज्ञा मानक इंग्रजी स्वरूपात राहतील.',
    assessmentTimerNote: 'डेमोसाठी टायमर ब्राउझरमध्ये चालतो. मसुदे स्थानिकरित्या जतन केले जातात.',
    startAssessment: 'मूल्यमापन सुरू करा',
    learningNotesTitle: 'स्थानिक शिकण्याच्या नोंदी',
    learningNotesHint: 'या भूमिकेसाठी तुमचे नोट्स जतन करा. हे फक्त तुमच्या ब्राउझरमध्ये ऑफलाइन राहतात.',
    notesSavedLocally: 'नोंदी स्थानिकरित्या जतन झाल्या',
    educationLabel: 'शिक्षण (ऐच्छिक)',
    projectUrlInvalid: 'कृपया http:// किंवा https:// ने सुरू होणारी वैध URL प्रविष्ट करा.',
    publicPreview: 'सार्वजनिक प्रोफाइल पूर्वावलोकन',
    proofTierSelf: 'स्वयं-घोषित',
    proofTierAssessment: 'मूल्यमापन-समर्थित',
    proofTierReviewer: 'समीक्षक-तपासलेले',
    proofTierCertified: 'प्रमाणित',
    employerTabJobs: 'नोकऱ्या व भूमिका',
    employerTabQuestions: 'प्रश्न बँक',
    employerTabShortlist: 'ब्लाइंड शॉर्टलिस्ट',
    employerTabReports: 'अहवाल',
    employerTabSettings: 'कंपनी',
    blindEvaluationNote: 'मानवी पुनरावलोकनानंतर उघड करेपर्यंत नाव, कॉलेज आणि गुण लपवलेले राहतात.',
    employerTrustAnalytics: 'नियोक्ता विश्वास विश्लेषण',
  },
};
