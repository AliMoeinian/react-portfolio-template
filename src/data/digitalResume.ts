import researchArticles from './ArticlesData.json';
import portfolioProjects from './ProjectsData.json';

export type CVEntry={id:string;title:string;organization?:string;period:string;start?:number;end?:number;points:string[];url?:string;label?:string;journalLink?:string};
export const interests=['Large Language Models (LLMs)','Small Language Models (SLMs)','Agentic AI and Multi-Agent Systems','Retrieval-Augmented Generation (RAG)','Conversational AI','Temporal Reasoning in Language Models'];
export const education=[
  {id:'masters',title:'M.Sc. Data Science',organization:'University of Isfahan',period:'2024 – Present',logo:'university-of-isfahan.webp',url:'https://www.ui.ac.ir/',points:['GPA: 18.84/20 | First Rank','Admitted as an Exceptional Talent','Thesis: A Knowledge Graph-based Multi-Agent Framework for Technical Documentation of Machine Learning Notebooks']},
  {id:'bachelors',title:'B.Sc. Computer Engineering',organization:'Islamic Azad University of Isfahan (Khorasgan)',period:'2020 – 2024',logo:'iau-khorasgan.webp',url:'https://isfahan.iau.ir/en',points:['GPA: 19.24/20 | First Rank | Top 1% university-wide','Received top student and exceptional talent awards']}
];
export const research:CVEntry[]=[{id:'research',title:'Graduate Researcher',organization:'Big Data and RAG Research Group | University of Isfahan',period:'Oct 2024 – Present',start:2024.75,end:2026.75,url:'https://github.com/AliMoeinian/HealthAgent',label:'HealthAgent · GitHub',points:['Conducting research on RAG, LLMs, and Agentic AI within the Big Data Research Group and its specialized RAG Branch','Conducting thesis research under the group’s supervision','Presenting recent technologies, papers, and projects in weekly research meetings','Developed a 4-agent health planning system (assessment, diet, workout, proactive recommendations) using LangChain, integrating an RAG pipeline over user-uploaded InBody scans; system demonstrated successful multi-agent collaboration and personalized output generation','Implemented a voice-enabled RAG pipeline for spoken question-answering over PDF documents via ASR (Whisper), ChromaDB, and LLM-based answer generation']}];
export const teaching:CVEntry[]=[
  {id:'networks',title:'Dynamic Complex Networks',period:'Feb 2026 – Sep 2026',start:2026.08,end:2026.75,url:'https://github.com/AliMoeinian/Dynamic-Complex-Networks-UI-Spring-2026',points:['Designed all theoretical and hands-on assignments and the final project, covering graph theory, network metrics, random networks, and the Barabasi-Albert model']},
  {id:'big-data',title:'Big Data',period:'Feb 2026 – Sep 2026',start:2026.08,end:2026.75,url:'https://github.com/AliMoeinian/Big-Data-Processing-Systems-UI-Spring-2026',points:['Led the TA team and coordinated assignment quality and scheduling','Designed Kafka and Apache Spark projects and co-designed the final project']},
  {id:'nlp',title:'Natural Language Processing (NLP)',period:'Jul 2025 – Apr 2026',start:2025.5,end:2026.33,url:'https://github.com/AliMoeinian/Natural-Language-Processing-UI-Spring-2026',points:['Developed educational materials for the Text Preprocessing and LLMs modules','Collaborated with a TA team and designed the theoretical and hands-on “Exploratory Data Analysis (EDA)” project']},
  {id:'database',title:'Advanced Database',period:'Oct 2025 – Feb 2026',start:2025.75,end:2026.08,url:'https://github.com/AliMoeinian/Advanced-Database-Projects-Fall-2025',points:['Delivered 6 end-to-end engineering projects on advanced indexing, ACID transactions, and LLM-powered Text-to-SQL','Provided hands-on training in Medallion Architecture, HDFS, MapReduce, and JSON/XML workflows']},
  {id:'algorithms',title:'Advanced Algorithms',period:'Oct 2025 – Feb 2026',start:2025.75,end:2026.08,points:['Designed project-based challenges on amortized analysis and optimization topics in collaboration with the TA team']},
  {id:'ml',title:'Machine Learning',period:'Oct 2025 – Feb 2026',start:2025.75,end:2026.08,url:'https://github.com/AliMoeinian/Machine-Learning-Preprocessing-EDA-Projects-Fall-2025',points:['Conducted a hands-on workshop on “Exploratory Data Analysis (EDA)” and designed the corresponding class project']},
  {id:'semantic',title:'Semantic Web and Knowledge Graph',period:'Apr 2025 – Jun 2025',start:2025.25,end:2025.5,url:'https://github.com/AliMoeinian/Semantic-Web-Association-Rules-Projects-Spring-2025',points:['Collaborated with a TA team and delivered the “Association Rules” module projects','Designed and conducted a dedicated hands-on workshop on “Association Rules”','Delivered the final project, practical assignments, and assessments']},
  {id:'programming-fundamentals',title:'Programming Fundamentals',organization:'Islamic Azad University of Isfahan',period:'Apr 2023 – Mar 2024',start:2023.25,end:2024.17,points:['Delivered seven hands-on C++ sessions using project-based exercises.','Taught technical search, clean code, communication, and problem-solving.']}
].map(e=>({organization:'University of Isfahan',...e}));
export const leadership:CVEntry[]=[
  {id:'mentor',title:'Lead Mentor & Head of Agent Development for B.Sc. Student Internships',organization:'Big Data Research Group | University of Isfahan',period:'July 2026 – Sep 2026',url:'https://aclanthology.org/2026.acl-long.1071/',label:'FinFRE-RAG · Paper',points:['Selected as primary mentor for 2 junior researchers joining the group, providing one-on-one mentorship on the FinFRE-RAG reimplementation.','Headed Agent Development for Paper2LaTeX project (3-member undergraduate team), including development of a Multi-Agent System for peer review.']},
  {id:'steel-2026',title:'Mobarakeh Steel Company',period:'July 2026 – Sep 2026',points:['Led the hands-on component of introductory data science workshops, covering Excel-based data analysis and practical AI tools.']},
  {id:'steel-2024',title:'Mobarakeh Steel Company',period:'Dec 2024 – May 2025',points:['Designed and delivered 9 GenAI workshops for 400+ managers','Achieved the highest satisfaction score in the program’s history (96%)']},
  {id:'farkhondeh',title:'Farkhondeh Food Industry',period:'Jan 2026',points:['Co-led a GenAI workshop for 100+ participants across Tehran and Dubai offices']},
  {id:'ai-workshop',title:'AI Tool workshop for Administrative Science and Economics',period:'Jan 2026',points:['Conducted a hands-on session on using AI for research, communication, literature reviews, and productivity']},
  {id:'conference',title:'Booth Lead, 1st National Conference on AI in Traffic Control',period:'Feb 2025',points:['Presented the Big Data Research Group’s achievements','Facilitated discussions with academics, industry professionals, and policymakers']},
  {id:'podcast',title:'Founder and Host, Tech Career Podcast',period:'Jan 2023',points:['Produced a 4-episode interview series with senior engineers on computer science career paths, reaching 5K+ listeners']}
];
const studentDashboard = portfolioProjects.find(project => project.slug === 'student-performance-analytics');

export const projects:CVEntry[]=[
  {id:'maternal',title:'AI-Powered Maternal Care Assistant',organization:'Isfahan University of Medical Sciences',period:'Jun 2025 – Nov 2025',label:'Private Project',points:['Co-developed an AI-driven assistant for a digital maternal care platform','Implemented multi-agent coordination, long-term memory, and ethical AI guardrails','Led a 60-day pilot with 40+ active users']},
  {id:'persian',title:'Advanced Persian RAG Chatbot',period:'Course Final Project',points:['Designed a PDF-based RAG pipeline for Persian documents, integrating FAISS with BM25 re-ranking and achieving sub-minute response times on CPU, even for complex, multi-page files']},
  {id:'iot',title:'Industrial IoT Lakehouse Pipeline',period:'Course Final Project',points:['Implemented real-time streaming from Kafka to Superset via Apache Spark, Iceberg, MinIO, and Dremio']},
  {id:'taxi',title:'NYC Taxi Lakehouse Pipeline',period:'Course Final Project',points:['Built a Delta Lake and PySpark pipeline for ingestion, cleaning, and enrichment of a provided dataset']},
  {id:'intern',title:'Backend Developer Intern',organization:'Snapp Carfix',period:'Feb 2023 – May 2023',points:['Contributed to production systems serving 1.5M+ users','Designed an IBAN conversion algorithm that automated year-end refunds, cutting processing time from months to hours for 9,000+ users']},
  ...(studentDashboard ? [{
    id: studentDashboard.slug,
    title: studentDashboard.title,
    organization: 'Adab High School',
    period: 'Dec 2026',
    url: studentDashboard.href ?? undefined,
    points: [studentDashboard.description]
  }] : [])
];
export const articles:CVEntry[] = researchArticles.map(article => ({
  id: article.id,
  title: article.title,
  organization: article.readTime,
  period: article.date,
  label: article.presentation ? `${article.status} · ${article.presentation}` : article.status,
  url: article.link || article.venueUrl || undefined,
  journalLink: article.journalLink,
  points: article.id === 'ministral' ? [article.description, article.abstract] : [article.description]
}));
export const books:CVEntry[]=[
  {id:'emmet',title:'Emmet Plugin: A Practical Guide',period:'2022',url:'https://github.com/AliMoeinian/Emmet-Summary',points:['Practical guide to Emmet for faster HTML/CSS workflow']},
  {id:'python',title:'21 Days with Python',period:'2021',url:'https://github.com/AliMoeinian/21-Day-Python-Challenge',points:['Structured beginner-friendly Python book with daily exercises and projects']},
  {id:'git',title:'Git and GitHub',period:'2021',url:'https://github.com/AliMoeinian/Practical-summary-of-the-Git',points:['Beginner-friendly foundational guide to version control and collaboration']}
];
export const skills:Record<string,string[]>={
  'Research Skills':['RAG Pipeline','Multi-Agent Systems','NLP','Machine Learning','Knowledge Graphs','Context Engineering','LLM Evaluation & Benchmarking'],
  'ML Frameworks':['PyTorch','TensorFlow','scikit-learn','Hugging Face Transformers'],
  'Data Analysis & Visualization':['NumPy','pandas','Matplotlib','Seaborn','Power BI'],
  'Data Engineering':['Apache Spark (PySpark)','Apache Kafka','Delta Lake','Apache Iceberg','HDFS'],
  'Database Systems':['PostgreSQL','MySQL','SQLite','Neo4j','MongoDB','ChromaDB'],
  'Frameworks, Tools & OS':['LangChain','LangGraph','CrewAI','Docker','Git','GitHub','Linux'],
  'Programming Languages':['Python','C++','SQL'],
  'Languages':['Persian (Native)','English (C1)'],
  'Professional Skills':['Scientific Writing','Research Mentorship','Technical Communication','Presentations','Teamwork','Problem-Solving']
};
export const references=[
  {name:'Dr. Mohammad Ali NematBakhsh',role:'Full Professor',email:'nematbakhsh@eng.ui.ac.ir',scholar:'https://scholar.google.com/citations?user=Z4QLt3IAAAAJ&hl=en',website:'https://bigdata-ui.ir/faculty-members/mohammad-ali-nematbakhsh/'},
  {name:'Dr. Afsaneh Fatemi',role:'Associate Professor',email:'a_fatemi@eng.ui.ac.ir',scholar:'https://scholar.google.com/citations?user=3-tmjrAAAAAJ&hl=en',website:'https://engold.ui.ac.ir/~a_fatemi/'},
  {name:'Dr. Reza Ramezani',role:'Associate Professor',email:'r.ramezani@eng.ui.ac.ir',scholar:'https://scholar.google.com/citations?user=QDa3wGgAAAAJ&hl=en',website:'https://engold.ui.ac.ir/~r.ramezani/'}
];
