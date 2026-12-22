import type { ReactNode } from 'react'
import mpacLogo from './assets/mpac.webp'
import cnsLogo from './assets/cns.webp'
import mapRoute from './assets/map-route.webp'
import mapSubway from './assets/map-subway.webp'
import mriScans from './assets/mri-scans.webp'
import opportune from './assets/opportune.webp'
import thermostats from './assets/thermostats.webp'
import { ConfusionMatrix, FacultyDots, ScoreBars } from './components/visuals'

export const links = {
  email: 'khtaha663@gmail.com',
  github: 'https://github.com/tahakh03',
  linkedin: 'https://www.linkedin.com/in/taha-khuwaja/',
  resume: `${import.meta.env.BASE_URL}Khuwaja_Taha_Resume.pdf`,
}

export const jobs = [
  {
    company: 'MPAC',
    about: 'Municipal Property Assessment Corporation',
    role: 'Junior Systems Developer',
    dates: 'May 2025 – Aug 2026',
    place: 'Pickering, Ontario',
    logo: mpacLogo,
    logoFills: true,
    summary:
      'I spent 16 months on the systems that check and move property data. The largest piece was a validation engine that tests more than 200,000 property records against rules the team can change without rewriting the engine.',
    points: [
      ['Validation engine', 'Distributed and asynchronous, built on AWS with Lambda, API Gateway, SQS and S3. The rules are configurable Python and JSON Schemas.'],
      ['58% faster cache loading', 'The engine was downloading its files from S3 one at a time. I replaced that with a multithreaded loader.'],
      ['Automated releases', 'GitHub Actions pipelines that build Docker images, push them to ECR and deploy them to ECS.'],
      ['APIs and pipelines', 'REST APIs for internal applications in FastAPI, PostgreSQL and SQLAlchemy, and ETL pipelines extended to handle new data sources and schema changes.'],
    ],
    tags: ['Python', 'AWS', 'FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Docker', 'GitHub Actions'],
  },
  {
    company: 'CNS Engineering',
    about: '',
    role: 'Database Development Intern',
    dates: 'Jun 2024 – Sep 2024',
    place: 'Remote',
    logo: cnsLogo,
    logoFills: false,
    summary: 'A summer spent getting data out of different sources and into one database, automatically.',
    points: [
      ['ETL pipelines', 'Written in Python and SQL, loading data into Azure SQL Server.'],
      ['Manual steps removed', 'Automated the data transfers with PyODBC, Requests and JSON.'],
    ],
    tags: ['Python', 'SQL', 'Azure SQL', 'PyODBC'],
  },
]

export interface Project {
  title: string
  /** The headline result, and what it measures. */
  result: [string, string]
  /** Wide picture across the top of the card. */
  image?: { src: string; alt: string; caption: string }
  /** The data behind the result. */
  visual: ReactNode
  summary: string
  story: string[]
  tags: string[]
  code?: { label: string; url: string }
  /** Shown when the source can't be public. */
  note?: string
}

export const projects: Project[] = [
  {
    title: 'Opportune, a research funding recommender',
    result: ['6 to 39', 'of 56 professors now have five or more good matches'],
    image: { src: opportune, alt: 'Two funding calls in Opportune, each with its amount, deadline, a summary and the terms it shares with the professor’s research', caption: 'Two matches in the app. The yellow tag shows why each one was picked, and professors can rate them.' },
    visual: <FacultyDots />,
    summary: 'Matches University of Toronto professors to funding they can apply for. My capstone, built by a team of four.',
    story: [
      'I own the data side. My pipeline reads research newsletters, scrapes the NSERC website and removes duplicates, which leaves 134 funding opportunities. It also builds a research profile for each professor from the OpenAlex API.',
      'A recommender is only as good as its data, so I went after the gaps: incomplete summaries dropped from 65 to 36, and 29 of 34 NSERC calls now have an award amount.',
      'The jump from 6 to 39 came when the team switched the ranker from TF-IDF to BM25. The project has 181 automated tests.',
    ],
    tags: ['Python', 'FastAPI', 'SQLModel', 'BeautifulSoup', 'React', 'TypeScript'],
    note: 'The code is private while the project is in progress.',
  },
  {
    title: 'Forecasting ten hidden simulators',
    result: ['Top 15', 'of 110 at the Google DeepMind x Instalily AI hackathon'],
    image: {
      src: thermostats,
      alt: 'Rows of blue stripes that all go dark at once, then light up again in waves',
      caption: 'Inside my power grid model. Each row is a cooling unit, bright while it runs. When the price jumps they all switch off, then return in waves.',
    },
    visual: <ScoreBars />,
    summary: 'Ten systems, each a black box. Probe them on a limited budget, then forecast 4,000 steps of each with no corrections.',
    story: [
      'General-purpose curve fitting stalled at an average score of about 0.62, so I started modelling what was inside each box. The power grid’s load turned out to be a population of thermostats responding to price. Simulating that took its score from 0.71 to 0.77 in one change.',
      'Not everything worked. A rule I fitted to a few hospital surges made the live score worse, so from then on a change shipped only if it won on runs it had not seen. The final average was 0.75.',
    ],
    tags: ['Python', 'NumPy', 'SciPy'],
    code: { label: 'Code on GitHub', url: 'https://github.com/tahakh03/hidden-simulators' },
  },
  {
    title: 'Xplore Maps',
    result: ['45 fps', 'drawing whole cities, at every zoom level'],
    image: { src: mapSubway, alt: 'Downtown Toronto in Xplore Maps with two subway lines drawn over it', caption: 'Downtown Toronto with the subway layer on' },
    visual: (
      <figure>
        <img src={mapRoute} alt="Xplore Maps showing a route through London with a list of directions beside it" className="w-full rounded-md" loading="lazy" />
        <figcaption className="mt-4 text-sm text-muted">A route in London, with directions</figcaption>
      </figure>
    ),
    summary: 'A desktop map of real cities, written in C++ on OpenStreetMap data, with search, navigation and delivery planning.',
    story: [
      'It finds the fastest route between two points with A*. The city at the top of this page runs a small TypeScript version of the same search.',
      'The harder problem was planning a delivery run with many stops, a version of the travelling salesman problem. Checking every order is hopeless, so it builds a quick greedy tour first, then improves it with 2-opt swaps and simulated annealing.',
    ],
    tags: ['C++', 'GTK', 'OpenStreetMap'],
    code: { label: 'Demo clips on GitHub', url: 'https://github.com/tahakh03/ECE297-Xplore-Maps' },
    note: 'It was built for a course, so the source stays private.',
  },
  {
    title: 'Brain tumour classifier',
    result: ['46 to 74', 'average F1 score out of 100 on unseen scans, from the baseline to our model'],
    image: { src: mriScans, alt: 'The same brain MRI rotated, flipped, shifted, brightened and blurred', caption: 'One scan, altered in different ways so the model had more to learn from' },
    visual: <ConfusionMatrix />,
    summary: 'Reads an MRI scan and sorts it into glioma, meningioma, pituitary tumour or no tumour. A team project for a deep learning course.',
    story: [
      'We used transfer learning. AlexNet, already trained on everyday photos, turns each scan into features, and a small network we trained on top makes the call. The baseline was a support vector machine.',
      'It scored about 97% on validation data. We then tested it on 1,311 scans from a different dataset. The F1 score there was 74, mostly because it mistook meningiomas for healthy scans.',
    ],
    tags: ['Python', 'PyTorch'],
    code: { label: 'Team repository', url: 'https://github.com/SalehMousavi/TumorClassifier' },
  },
]

export const smallProjects = [
  ['Racing game on an FPGA', 'Written in Verilog with a partner, drawn on a VGA display and played with a PS/2 keyboard.', 'https://github.com/Sadra-Sh/241_project'],
  ['Chess engine', 'Plays against you in the browser using minimax with alpha-beta pruning.', 'https://github.com/tahakh03/Chess-Engine'],
  ['Premier League predictor', 'Scrapes match data and forecasts winners with scikit-learn.', 'https://github.com/tahakh03/Premier-League-Match-Predictor'],
]

export const education = {
  school: 'University of Toronto',
  degree: 'Bachelor of Applied Science, Computer Engineering',
  dates: 'Sep 2022 – May 2027',
  facts: [
    ['Minor', 'Artificial Intelligence Engineering'],
    ['Award', 'Dean’s Honour List, Winter 2025'],
    ['Courses', 'Data Structures and Algorithms, Operating Systems, Computer Networks, Computer Systems Programming, Deep Learning, Introduction to AI'],
  ],
}

export const skills = [
  ['Languages', 'Python, SQL, TypeScript, JavaScript, C++, C'],
  ['Backend and data', 'FastAPI, SQLAlchemy, PostgreSQL, Pandas, NumPy, SciPy, pytest'],
  ['Cloud and DevOps', 'AWS, Azure, Docker, GitHub Actions, Linux, Git'],
  ['Frontend and ML', 'React, Next.js, PyTorch, scikit-learn'],
]
