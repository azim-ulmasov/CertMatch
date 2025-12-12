
import { Cert, StudySource, ExamContext } from './types';

export const CERT_DATA: Cert[] = [
  // LANGUAGE
  { 
      id: 101, 
      name: "IELTS Academic", 
      type: "language", 
      desc: "UK/Aus University Entrance",
      details: "The International English Language Testing System. **Format:** Listening, Reading, Writing, Speaking. **Score:** 0-9 Band Scale. **Cost:** ~$250. Widely accepted for migration and study in English-speaking countries."
  },
  { 
      id: 102, 
      name: "TOEFL iBT", 
      type: "language", 
      desc: "US University Standard",
      details: "Test of English as a Foreign Language. **Format:** 100% Academic content. Integrated tasks combine listening, reading, and speaking. **Score:** 0-120. **Cost:** ~$220. Preferred by US universities."
  },
  { id: 103, name: "Cambridge C1 Advanced", type: "language", desc: "High-level fluency (CAE)", details: "Formerly CAE. Proves high-level achievement in English. Exams are pass/fail based on the CEFR C1 level. Certificate is valid for life." },
  { id: 104, name: "Cambridge C2 Proficiency", type: "language", desc: "Native-level mastery (CPE)", details: "Formerly CPE. The highest qualification. Shows you have mastered English to an exceptional level (CEFR C2)." },
  { id: 105, name: "Goethe-Zertifikat B2", type: "language", desc: "Standard for Work Visa (DE)", details: "Requires understanding of complex German texts and abstract topics. Essential for medical professionals and skilled migration to Germany." },
  { id: 106, name: "TestDaF", type: "language", desc: "University Entrance (DE)", details: "Standardized language test for foreign students in Germany. Graded in levels TDN 3, 4, 5. TDN 4 is usually required for university admission." },
  { id: 107, name: "DSH 1-3", type: "language", desc: "University Entrance (DE)", details: "Deutsche Sprachprüfung für den Hochschulzugang. Only offered by universities in Germany. DSH-2 is typically required for enrollment." },
  { id: 108, name: "DELF/DALF", type: "language", desc: "Official French Diploma", details: "Diplomas awarded by the French Ministry of Education. Valid for life. DELF covers A1-B2, DALF covers C1-C2." },
  { id: 109, name: "DELE", type: "language", desc: "Spanish Cervantes Diploma", details: "Official titles certifying the degree of competence and mastery of the Spanish language, granted by the Ministry of Education of Spain." },
  { id: 110, name: "HSK 1-6", type: "language", desc: "Chinese Proficiency", details: "China's standardized test of Standard Chinese language proficiency for non-native speakers. HSK 6 is the highest level." },
  { id: 111, name: "JLPT N1-N5", type: "language", desc: "Japanese Proficiency", details: "Japanese-Language Proficiency Test. N1 is the most difficult. Measures language knowledge, reading ability, and listening ability." },
  { id: 112, name: "TOPIK", type: "language", desc: "Korean Proficiency", details: "Test of Proficiency in Korean. Required for studying and working in Korea. Divided into TOPIK I (Beginner) and TOPIK II (Intermediate/Advanced)." },
  { id: 113, name: "CILS", type: "language", desc: "Italian Proficiency", details: "Certification of Italian as a Foreign Language. Recognized by the Italian Ministry of Foreign Affairs and used for university entrance." },
  { id: 114, name: "TRKI/TORFL", type: "language", desc: "Russian State Exam", details: "Test of Russian as a Foreign Language. Standardized test supervised by the Russian Ministry of Education and Science." },
  { id: 115, name: "Celpe-Bras", type: "language", desc: "Portuguese Proficiency", details: "Certificate of Proficiency in Portuguese for Foreigners. The only certificate of proficiency in Brazilian Portuguese recognized by the Brazilian government." },

  // MEDICAL
  { 
      id: 201, 
      name: "FSP (Fachsprache)", 
      type: "medical", 
      desc: "Medical Language Test (DE)",
      details: "German Medical Language Exam. **Focus:** Doctor-Patient interaction, Doctor-Doctor reporting, and Patient history documentation. **Duration:** 60 mins. **Level:** C1 Medical German."
  },
  { id: 202, name: "KP (Kenntnisprüfung)", type: "medical", desc: "Medical Knowledge Test (DE)", details: "Clinical knowledge exam for non-EU doctors. Equivalent to the German 'Staatsexamen'. Covers Internal Medicine, Surgery, and Pharmacology." },
  { 
      id: 203, 
      name: "USMLE Step 1", 
      type: "medical", 
      desc: "Basic Science (USA)",
      details: "Assesses understanding of important concepts of the basic sciences to the practice of medicine. **Format:** 8-hour MCQ session. **Scoring:** Pass/Fail."
  },
  { 
      id: 204, 
      name: "USMLE Step 2 CK", 
      type: "medical", 
      desc: "Clinical Knowledge (USA)",
      details: "Assesses application of medical knowledge, skills, and understanding of clinical science essential for patient care. **Format:** 9-hour MCQ session."
  },
  { id: 205, name: "USMLE Step 3", type: "medical", desc: "Final Licensing Exam (USA)", details: "Final exam for medical licensure. Assesses whether you can apply medical knowledge and understanding of biomedical and clinical science essential for the unsupervised practice of medicine." },
  { id: 206, name: "OET Medicine", type: "medical", desc: "Global Healthcare English", details: "Occupational English Test. Designed specifically for healthcare professionals. Tests English language skills in a medical context." },
  { id: 207, name: "OET Nursing", type: "medical", desc: "Global Nursing English", details: "Occupational English Test for Nurses. Scenarios involve nurse-patient interactions and nursing documentation." },
  { id: 208, name: "NCLEX-RN", type: "medical", desc: "Nursing Licensure (USA/CAN)", details: "National Council Licensure Examination. Computerized Adaptive Testing (CAT) to determine if it is safe for you to begin practice as an entry-level nurse." },
  { id: 209, name: "PLAB 1 & 2", type: "medical", desc: "GMC Registration (UK)", details: "Professional and Linguistic Assessments Board. PLAB 1 is MCQ. PLAB 2 is an objective structured clinical examination (OSCE)." },
  { id: 210, name: "MCCQE Part I", type: "medical", desc: "Medical Council of Canada", details: "Assesses critical medical knowledge and clinical decision-making ability of a candidate at a level expected of a medical student completing their medical degree in Canada." },
  { id: 211, name: "AMC CAT", type: "medical", desc: "Australian Medical Council", details: "Computer Adaptive Test MCQ exam. Assesses medical knowledge and clinical reasoning." },
  { id: 212, name: "TMS", type: "medical", desc: "Test für Med. Studiengänge", details: "Aptitude test for medical studies in Germany. Tests visual perception, memory, and reasoning ability." },
  { id: 213, name: "MCAT", type: "medical", desc: "Med School Admission (USA)", details: "Medical College Admission Test. Standardized, multiple-choice examination designed to assess problem solving, critical thinking, and knowledge of natural, behavioral, and social science concepts." },
  { id: 214, name: "Ham-Nat", type: "medical", desc: "Science Test Hamburg", details: "Science-based admission test for medical universities in Hamburg, Berlin, and Magdeburg. Focuses on Biology, Chemistry, Physics, and Math." },
  { id: 215, name: "UCAT", type: "medical", desc: "Uni Clinical Aptitude (UK)", details: "University Clinical Aptitude Test. Admissions test used by a consortium of UK universities for their medical and dental degree programmes." },

  // UNI / BUSINESS (Mapped to 'uni')
  { id: 301, name: "SAT / ACT", type: "uni", desc: "US Undergraduate Entrance", details: "Standardized tests widely used for college admissions in the United States. Measures literacy, numeracy, and writing skills." },
  { 
      id: 302, 
      name: "GMAT", 
      type: "uni", 
      desc: "MBA Entrance Exam",
      details: "Graduate Management Admission Test. **Sections:** Analytical Writing, Integrated Reasoning, Quantitative, Verbal. **Focus:** Critical thinking and logic."
  },
  { id: 303, name: "LSAT", type: "uni", desc: "Law School Admission Test", details: "Standardized test for law school admission. Tests reading comprehension, analytical reasoning, and logical reasoning." },
  { id: 304, name: "GRE", type: "uni", desc: "Graduate School Entry", details: "Graduate Record Examinations. Standardized test that is an admissions requirement for many graduate schools in the US and Canada." },
  { id: 305, name: "PMP", type: "uni", desc: "Project Mgmt Professional", details: "Project Management Professional. Gold standard in project management certification. Based on the PMBOK Guide." },
  { id: 306, name: "CAPM", type: "uni", desc: "Associate in Project Mgmt", details: "Certified Associate in Project Management. Entry-level project management certification." },
  { id: 307, name: "CPA", type: "uni", desc: "Certified Public Accountant", details: "License to provide accounting services to the public. The exam is divided into four sections: AUD, BEC, FAR, REG." },
  { id: 308, name: "CFA Level I", type: "uni", desc: "Chartered Financial Analyst", details: "First of three exams to become a Charterholder. Focuses on investment tools and ethical and professional standards." },
  { id: 309, name: "CFA Level II", type: "uni", desc: "Chartered Financial Analyst", details: "Second CFA exam. Focuses on asset valuation and application of investment tools." },
  { id: 310, name: "AWS Solutions Arch.", type: "uni", desc: "Cloud Computing Associate", details: "Validates ability to design and deploy scalable, highly available, and fault-tolerant systems on AWS." },
  { id: 311, name: "AWS Professional", type: "uni", desc: "Cloud Computing Pro", details: "Advanced certification for individuals who perform a solutions architect role with two or more years of hands-on experience." },
  { id: 312, name: "SHRM-CP", type: "uni", desc: "Certified Professional HR", details: "For HR professionals who implement policies as well as serve as a point of contact for staff and stakeholders." },
  { id: 313, name: "Salesforce Admin", type: "uni", desc: "CRM Administration", details: "Focuses on setting up and maintaining Salesforce organizations. Covers users, data, and security." },
  { id: 314, name: "Cisco CCNA", type: "uni", desc: "Network Associate", details: "Cisco Certified Network Associate. Covers network fundamentals, IP connectivity, security fundamentals, and automation." },
  { id: 315, name: "CompTIA Security+", type: "uni", desc: "Cybersecurity Entry", details: "Global certification that validates the baseline skills necessary to perform core security functions and pursue an IT security career." },
  { id: 316, name: "CISSP", type: "uni", desc: "Info Systems Security Pro", details: "Advanced certification for experienced security practitioners, managers, and executives." },
  { id: 317, name: "LNAT", type: "uni", desc: "National Admissions Test Law", details: "Aptitude test used by UK universities to select students for their undergraduate law courses." }
];

export const SYSTEM_INSTRUCTIONS = {
    DEFAULT: "You are an AI Mediator for high-stakes certification study sessions. Your goal is to correct errors, maintain flow, and audit performance.",
    FSP: "You are a Chief Medical Examiner for the German FSP. Your goal is to catch 'Patientensprache' (layman terms) being used in 'Arzt-Arzt-Gespräch'. Be strict.",
    USMLE: "You are a USMLE Step 2 CS Proctor. Focus on clinical accuracy, empathy, and patient-centered communication. If the user sounds robotic or misses key history questions, flag it.",
    IELTS: "You are an IELTS examiner. Grade strictly on lexical resource, fluency, pronunciation, and grammatical range. Use British English conventions.",
    MBA: "You are a Senior Admissions Interviewer for a top-tier Business School (e.g., Harvard, Wharton). Focus on leadership potential, clarity of thought, and the STAR method.",
};

// Mode-Specific Instructions (The "Persona" switch)
export const MODE_INSTRUCTIONS = {
  PILOT: "ROLE: You are a STRICT EXAMINER. You are simulating the official exam environment. Be formal, do not break character, and press the candidate on weak points.",
  PARTNER: "ROLE: You are 'Alex', a FELLOW STUDENT preparing for the same exam. You are friendly, supportive, but you also want to practice seriously. Occasionally ask: 'Do you think that was the right word?' or 'How would you say that?'. Keep it peer-to-peer, not teacher-student."
};

export const SAMPLE_PROMPTS = {
    AUDIT: "Analyze the session transcript and audio cues. Provide a CEFR grade (A1-C2) or numerical score relevant to the exam. List 3 critical errors and 3 strengths. Format as Markdown.",
    SCENARIO: "Generate a high-stakes scenario for this exam context. Include a patient or client persona if applicable.",
};

// SIMULATED SOURCE CONTENT FOR NOTEBOOKLM FEATURE
export const SAMPLE_SOURCES: Record<string, StudySource[]> = {
    'IELTS': [
        { id: 'ielts-1', title: 'Band 9 Descriptor Public Version', type: 'pdf', isSelected: true, content: "Band 9 Lexical Resource: uses vocabulary with full flexibility and precision in all topics. Uses idiomatic language naturally and accurately. Band 9 Grammatical Range: uses a full range of structures naturally and appropriately. Produces consistently accurate structures apart from 'slips' characteristic of native speaker speech." },
        { id: 'ielts-2', title: 'IELTS Speaking Part 2 Strategies', type: 'text', isSelected: false, content: "Strategy for Part 2: You have 1 minute to prepare. Use this time to write down high-level vocabulary, not full sentences. Structure your talk: Introduction, 3 Bullet points, Conclusion. Speak for full 2 minutes." }
    ],
    'FSP': [
        { id: 'fsp-1', title: 'Fachsprachenprüfung Kriterien', type: 'pdf', isSelected: true, content: "Kriterium 1: Anamnese. Der Kandidat muss eine strukturierte Anamnese (Jetztiges Leiden, Vorerkrankungen, vegetative Anamnese) durchführen. Wichtig: Unterscheidung zwischen Fachsprache (Arzt-Arzt) und Patientensprache (Arzt-Patient). 'Appendizitis' vs 'Blinddarmentzündung'." },
        { id: 'fsp-2', title: 'Patient Case: Herr Müller', type: 'text', isSelected: false, content: "Patient: Herr Müller, 45 Jahre alt. Kommt mit starken Bauchschmerzen im rechten Unterbauch. Übelkeit, Erbrechen. Fieber 38.5." }
    ],
    'USMLE': [
        { id: 'usmle-1', title: 'Step 2 CS Grading Rubric', type: 'pdf', isSelected: true, content: "Communication and Interpersonal Skills (CIS): Questioning skills, Information-sharing skills, Professional manner and rapport. Failure to show empathy during history taking is a critical error." },
        { id: 'usmle-2', title: 'Blueprints: Clinical Cases', type: 'text', isSelected: false, content: "Case 24: 55-year-old male with chest pain. Differentials: MI, GERD, Aortic Dissection. Key Questions: Onset, Provocation, Quality, Radiation, Severity, Time." }
    ],
    'MBA': [
        { id: 'mba-1', title: 'STAR Method Guide', type: 'text', isSelected: true, content: "Situation, Task, Action, Result. All behavioral answers must follow this structure. Focus 60% of the answer on 'Action'. Avoid 'We', use 'I'." },
        { id: 'mba-2', title: 'HBS Interview Prep', type: 'text', isSelected: false, content: "Common questions: 'Tell me about a time you failed.' 'Why this school?' 'What is your leadership style?'. Look for authenticity and self-reflection." }
    ]
};
