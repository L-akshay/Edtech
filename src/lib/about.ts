import fs from "fs";
import path from "path";

const aboutPath = path.join(process.cwd(), "content/about/index.json");

export interface TeamMember {
  photo?: string;
  name: string;
  bio?: string;
}

export interface AboutPageContent {
  title?: string;
  subtitle?: string;
  mainText?: string;
  team: TeamMember[];
}

const defaultAbout: AboutPageContent = {
  title: "About Us",
  subtitle: "We're building the listener, so you can be the speaker.",
  mainText: "",
  team: [],
};

export function getAboutPageContent(): AboutPageContent {
  try {
    if (!fs.existsSync(aboutPath)) return defaultAbout;
    const raw = fs.readFileSync(aboutPath, "utf8");
    const data = JSON.parse(raw) as AboutPageContent;
    return { ...defaultAbout, ...data, team: data.team ?? defaultAbout.team };
  } catch {
    return defaultAbout;
  }
}
