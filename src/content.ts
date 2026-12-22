export const links = {
  email: 'mailto:khtaha663@gmail.com',
  github: 'https://github.com/tahakh03',
  linkedin: 'https://www.linkedin.com/in/taha-khuwaja/',
  resume: `${import.meta.env.BASE_URL}Khuwaja_Taha_Resume.pdf`,
}

/** Final private leaderboard scores, 0 to 1. */
export const simulatorScores: [string, number][] = [
  ['Ad auction', 0.883],
  ['Reservoir', 0.8507],
  ['Traffic', 0.8096],
  ['Supply chain', 0.7835],
  ['Power grid', 0.7748],
  ['Wildlife', 0.7041],
  ['Market', 0.7008],
  ['Epidemic', 0.6862],
  ['Social contagion', 0.6748],
  ['Hospital queue', 0.6594],
]

export const jobs = [
  {
    company: 'MPAC',
    full: 'Municipal Property Assessment Corporation',
    role: 'Junior Systems Developer',
    dates: 'May 2025 to August 2026',
    points: [
      'Built a distributed validation engine on AWS (Lambda, API Gateway, SQS, S3) that checks more than 200,000 property records against configurable Python rules and JSON Schemas.',
      'Cut cache initialization time by 58% by replacing one-at-a-time S3 downloads with a multithreaded loader.',
      'Set up GitHub Actions pipelines that build Docker images, push them to ECR and deploy them to ECS.',
      'Wrote REST APIs with FastAPI, PostgreSQL and SQLAlchemy for internal applications, and extended the ETL pipelines that feed them.',
    ],
  },
  {
    company: 'CNS Engineering',
    full: '',
    role: 'Database Development Intern',
    dates: 'June to September 2024',
    points: [
      'Built ETL pipelines in Python and SQL that load data into Azure SQL Server, and automated data transfers that had been manual.',
    ],
  },
]
