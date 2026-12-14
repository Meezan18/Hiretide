// services/skills.js
// ---------------------------------------------------------------
// The list of skills the keyword matcher knows about.
// Each skill has a display name and the different ways people
// write it ("aliases"), all lowercase.
//
// MAINTENANCE TIP: when the matcher misses a skill that appears in
// a real job description, add it here and add a test for it.
// ---------------------------------------------------------------
export const SKILLS = [
  // Languages
  { name: 'JavaScript', aliases: ['javascript', 'js', 'es6'] },
  { name: 'TypeScript', aliases: ['typescript', 'ts'] },
  { name: 'Python', aliases: ['python'] },
  { name: 'Java', aliases: ['java'] },
  { name: 'C++', aliases: ['c++', 'cpp'] },
  { name: 'C#', aliases: ['c#', 'csharp'] },
  { name: 'Go', aliases: ['golang'] },
  { name: 'Rust', aliases: ['rust'] },
  { name: 'Kotlin', aliases: ['kotlin'] },
  { name: 'Swift', aliases: ['swift'] },
  { name: 'PHP', aliases: ['php'] },
  { name: 'Ruby', aliases: ['ruby'] },
  { name: 'SQL', aliases: ['sql'] },
  { name: 'HTML', aliases: ['html', 'html5'] },
  { name: 'CSS', aliases: ['css', 'css3'] },

  // Frontend
  { name: 'React', aliases: ['react', 'react.js', 'reactjs'] },
  { name: 'Next.js', aliases: ['next.js', 'nextjs'] },
  { name: 'Angular', aliases: ['angular'] },
  { name: 'Vue', aliases: ['vue', 'vue.js', 'vuejs'] },
  { name: 'Redux', aliases: ['redux'] },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'] },
  { name: 'React Native', aliases: ['react native'] },
  { name: 'Flutter', aliases: ['flutter'] },

  // Backend
  { name: 'Node.js', aliases: ['node.js', 'nodejs', 'node'] },
  { name: 'Express', aliases: ['express.js', 'expressjs'] },
  { name: 'NestJS', aliases: ['nestjs', 'nest.js'] },
  { name: 'Django', aliases: ['django'] },
  { name: 'Flask', aliases: ['flask'] },
  { name: 'FastAPI', aliases: ['fastapi'] },
  { name: 'Spring Boot', aliases: ['spring boot', 'springboot'] },
  { name: '.NET', aliases: ['.net', 'dotnet', 'asp.net'] },
  { name: 'REST APIs', aliases: ['restful', 'rest api', 'rest apis'] },
  { name: 'GraphQL', aliases: ['graphql'] },
  { name: 'Microservices', aliases: ['microservices', 'microservice'] },

  // Databases
  { name: 'PostgreSQL', aliases: ['postgresql', 'postgres'] },
  { name: 'MySQL', aliases: ['mysql'] },
  { name: 'MongoDB', aliases: ['mongodb', 'mongo'] },
  { name: 'Redis', aliases: ['redis'] },
  { name: 'SQLite', aliases: ['sqlite'] },
  { name: 'Elasticsearch', aliases: ['elasticsearch'] },

  // Cloud & DevOps
  { name: 'AWS', aliases: ['aws', 'amazon web services'] },
  { name: 'Azure', aliases: ['azure'] },
  { name: 'GCP', aliases: ['gcp', 'google cloud'] },
  { name: 'Docker', aliases: ['docker'] },
  { name: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
  { name: 'CI/CD', aliases: ['ci/cd', 'cicd', 'continuous integration'] },
  { name: 'GitHub Actions', aliases: ['github actions'] },
  { name: 'Linux', aliases: ['linux', 'unix'] },
  { name: 'Git', aliases: ['git', 'github', 'gitlab'] },

  // Testing & quality
  { name: 'Unit Testing', aliases: ['unit testing', 'unit tests', 'jest', 'mocha', 'pytest', 'junit'] },
  { name: 'Debugging', aliases: ['debugging', 'troubleshooting'] },

  // Data & AI
  { name: 'Machine Learning', aliases: ['machine learning', 'ml'] },
  { name: 'Deep Learning', aliases: ['deep learning'] },
  { name: 'LLMs', aliases: ['llm', 'llms', 'large language models', 'generative ai', 'genai'] },
  { name: 'Pandas', aliases: ['pandas'] },
  { name: 'NumPy', aliases: ['numpy'] },
  { name: 'TensorFlow', aliases: ['tensorflow'] },
  { name: 'PyTorch', aliases: ['pytorch'] },

  // Concepts
  { name: 'Data Structures & Algorithms', aliases: ['data structures', 'algorithms', 'dsa'] },
  { name: 'System Design', aliases: ['system design'] },
  { name: 'OOP', aliases: ['oop', 'object oriented', 'object-oriented'] },
  { name: 'Authentication', aliases: ['authentication', 'oauth', 'jwt'] },
  { name: 'Agile', aliases: ['agile', 'scrum'] },
];
