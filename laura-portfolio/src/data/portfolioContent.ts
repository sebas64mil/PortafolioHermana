import about from './content/about.json'
import contact from './content/contact.json'
import education from './content/education.json'
import experience from './content/experience.json'
import hero from './content/hero.json'
import projects from './content/projects.json'
import site from './content/site.json'
import tools from './content/tools.json'
import { assertPortfolioContent } from './schemas/portfolio.schema'

const content: unknown = {
  site,
  hero,
  about,
  projects,
  tools,
  experience,
  education,
  contact,
}

assertPortfolioContent(content)

export const portfolioContent = content
