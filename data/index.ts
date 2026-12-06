import aboutData from "./about.json";
import blogData from "./blog.json";
import engineeringApproachData from "./engineering-approach.json";
import experienceData from "./experience.json";
import professionalProjectsData from "./professional-projects.json";
import projectData from "./projects.json";
import siteData from "./site.json";

const navData = [
  { text: aboutData.heading, id: "about" },
  { text: engineeringApproachData.heading, id: "engineering-approach" },
  { text: experienceData.heading, id: "experience" },
  {
    text: professionalProjectsData.navigationLabel,
    id: "professional-projects",
  },
  { text: projectData.heading, id: "projects" },
] as const;

export type SectionId = (typeof navData)[number]["id"];

export {
  aboutData,
  blogData,
  engineeringApproachData,
  experienceData,
  navData,
  professionalProjectsData,
  projectData,
  siteData,
};
