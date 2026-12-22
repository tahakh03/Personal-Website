import type { ReactNode } from 'react'
import mpacLogo from './assets/mpac.webp'
import cnsLogo from './assets/cns.webp'
import mapApp from './assets/map-app.webp'
import mapAppFull from './assets/map-app-full.webp'
import { FacultyDots, NetworkDiagram, ScoreBars } from './components/visuals'

export const links = {
  email: 'mailto:khtaha663@gmail.com',
  github: 'https://github.com/tahakh03',
  linkedin: 'https://www.linkedin.com/in/taha-khuwaja/',
  resume: `${import.meta.env.BASE_URL}Khuwaja_Taha_Resume.pdf`,
}

export interface Project {
  title: string
  summary: string
  tags: string[]
  /** Picture on the card. */
  cover: ReactNode
  /** Larger picture in the details window; the cover is reused if missing. */
  figure?: ReactNode
  story: string[]
  code?: { label: string; url: string }
}

export const projects: Project[] = [
  {
    title: 'Research funding recommender',
    summary: 'Matches University of Toronto professors to funding they can apply for. Capstone project, team of four.',
    tags: ['Python', 'FastAPI', 'SQLModel', 'React', 'TypeScript'],
    cover: <FacultyDots />,
    story: [
      'Four of us are building this, and I own the data side: collecting funding calls from newsletters and the NSERC website, removing duplicates, and building a research profile for each professor from the OpenAlex API.',
      'Good matches depend on good data. I cut incomplete opportunity summaries by 45%, from 65 to 36.',
      'Once the team moved the ranker from TF-IDF to BM25, professors with five or more matches rose from 6 to 39 out of 56.',
    ],
  },
  {
    title: 'Forecasting ten hidden simulators',
    summary: 'Top 15 of 110 at the Google DeepMind x Instalily AI hackathon.',
    tags: ['Python', 'NumPy', 'SciPy', 'C'],
    cover: <ScoreBars />,
    figure: <ScoreBars labels />,
    story: [
      'Each of ten systems was a black box: probe it with a limited budget, then forecast 4,000 steps with no corrections. General-purpose curve fitting stalled at an average score of about 0.62.',
      'So I started modelling what was inside each box. The power grid’s load turned out to be a population of thermostats responding to price. Simulating that raised its live score from 0.709 to 0.773 in one change.',
      'Not everything worked. A rule I fitted to a few hospital surges lowered the live score, so from then on a change shipped only if it won on runs it had not seen.',
    ],
  },
  {
    title: 'Xplore Maps',
    summary: 'A desktop map of real cities with search, navigation and delivery route planning.',
    tags: ['C++', 'GTK', 'OpenStreetMap'],
    cover: <img src={mapApp} alt="Xplore Maps showing downtown Toronto" className="h-full w-full object-cover object-top" />,
    figure: <img src={mapAppFull} alt="The Xplore Maps window showing Toronto, with a search bar and navigation controls" className="w-full" />,
    story: [
      'Draws whole cities from OpenStreetMap data at 45 frames per second, at every zoom level, and finds the fastest route between two points with A*.',
      'The harder problem was planning a delivery run with many stops, a version of the travelling salesman problem. Checking every order is hopeless, so it builds a quick greedy tour first, then improves it with 2-opt swaps and simulated annealing.',
      'The map at the top of this page is a small TypeScript rewrite of the A* search, running on a made-up city.',
    ],
    code: { label: 'View code', url: 'https://github.com/tahakh03/ECE297-Xplore-Maps' },
  },
  {
    title: 'Brain tumour classifier',
    summary: 'A neural network that reads MRI scans, with 98% accuracy on the test set.',
    tags: ['Python', 'PyTorch'],
    cover: <NetworkDiagram />,
    story: [
      'A convolutional network with five convolutional and three pooling layers. It sorts MRI scans into glioma, meningioma, pituitary tumour or no tumour.',
      'It reached 98% accuracy on the test set.',
    ],
    code: { label: 'View team repository', url: 'https://github.com/SalehMousavi/TumorClassifier' },
  },
]

export const jobs = [
  {
    company: 'MPAC',
    about: 'Municipal Property Assessment Corporation',
    role: 'Junior Systems Developer',
    dates: 'May 2025 – Aug 2026',
    place: 'Pickering, Ontario',
    logo: mpacLogo,
    points: [
      'Built a distributed validation engine on AWS that checks more than 200,000 property records against configurable Python rules and JSON Schemas.',
      'Cut cache initialization time by 58% by replacing one-at-a-time S3 downloads with a multithreaded loader.',
      'Set up CI/CD in GitHub Actions that builds Docker images, pushes them to ECR and deploys them to ECS.',
      'Developed REST APIs for internal applications and extended the ETL pipelines into PostgreSQL.',
    ],
    tags: ['Python', 'AWS', 'FastAPI', 'PostgreSQL', 'Docker', 'GitHub Actions'],
  },
  {
    company: 'CNS Engineering',
    about: '',
    role: 'Database Development Intern',
    dates: 'Jun 2024 – Sep 2024',
    place: 'Remote',
    logo: cnsLogo,
    points: [
      'Built ETL pipelines in Python and SQL that load data into Azure SQL Server.',
      'Automated data transfers that had been done by hand.',
    ],
    tags: ['Python', 'SQL', 'Azure'],
  },
]

export const skills = [
  ['Languages', ['Python', 'SQL', 'TypeScript', 'JavaScript', 'C++', 'C']],
  ['Backend and data', ['FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Pandas', 'NumPy', 'pytest']],
  ['Cloud and DevOps', ['AWS', 'Azure', 'Docker', 'GitHub Actions', 'Linux', 'Git']],
  ['Frontend and ML', ['React', 'Next.js', 'PyTorch', 'scikit-learn']],
] as const
