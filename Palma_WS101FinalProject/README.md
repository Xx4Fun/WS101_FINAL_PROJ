# DESIGN OF AN RHU SERVICES AND PROCESS GUIDE WEBSITE FOR RESIDENTS OF POBLACION, ANINI-Y, ANTIQUE, PHILIPPINES

---

## Designer
**Name / Section:** Noyche Von Palma — BSIT 3B

---

## Frameworks & Technologies Used

Technology | Purpose |
**Tailwind CSS** | Utility-first CSS framework used for responsive layout, typography, spacing, and all component styling across every page |
**Flowbite** | UI component library built on Tailwind CSS — provides the navbar, mobile drawer, tabs, accordion, modals, and tooltip components |
**Leaflet.js** | Open-source interactive map library used for the embedded RHU location map on the Gallery page |
**Font Awesome** | Icon library used for all interface icons (navigation, service cards, timeline steps, footer, map controls, etc.) |
**Google Fonts** | Custom web fonts: **Inter** (body text) and **Plus Jakarta Sans** (headings) for modern typography |

--- 
## Use of AI

Artificial Intelligence tools were utilized in the following areas during the development of this project specifically ChatGPT for bug fixes and Gemini for Image generation:
 
- **Code Structure & Error Resolution** — AI assisted in identifying and fixing structural errors in the HTML/CSS/JS codebase, ensuring valid markup and consistent layout behavior across all pages.
- **Color Palettes** — AI was used to generate and refine color schemes, including the teal/emerald primary palette, service-specific accent colors, and the gradient-based footer and hero section designs.
- **Adjustment & Placement Errors** — AI helped troubleshoot and resolve UI spacing, alignment, and responsive layout issues such as logo sizing, footer text enlargement, and hero banner readability.
- **UI Design** — AI helped in the user interface design decisions, including card layouts, timeline components, hover effects, and the consistent solid-color hero banner pattern used across all service detail pages.
- **Image Generation** — Since the actual Anini-y RHU facility is currently under construction and real photographs could not be taken, AI-generated images by geminie were used for all facility area photos (registration desk, waiting area, consultation room, dental unit, laboratory, and maternity care area).
- **Content Writing** — AI assisted in crafting the text content throughout the site, including page headlines, subheadlines, service descriptions, step-by-step process instructions, and motivational quotes displayed on the homepage. 

--- 

## Short Overview
 
**Short Description**

This project is a static informational guide portal for the Anini-y Rural Health Unit (RHU) located in Poblacion, Anini-y, Antique, Philippines. It is designed specifically for local residents, patients, parents, or guardians who need clear guidance before visiting the RHU. Its primary purpose is to help patients prepare for their visit by providing clear, accessible information about available health services, required documents, and step-by-step visit procedures all in one place. The website will showcase the services offered such as consultation, maternal services, TB services, dental, basic laboratory, etc., and provide the process for each service, including requirements to bring, where to go upon arrival, and important reminders. This system addresses the common problem in rural public health: lack of accessible information about clinic services and requirements. Before this portal, residents often arrived at the RHU unprepared and confused, missing required documents, unsure of the process, or visiting on the wrong day for their needed service. This website eliminates that confusion by serving as a digital preparation guide with a clean layout, readable typography, and user-friendly navigation so information can be found quickly and easily.
 
**Home** (`index.html`) | Landing page with a hero banner, quick-link service cards, and a visitor readiness checklist |
**About** (`about.html`) | Explains the portal's purpose, target users, how to use the site, and an official disclaimer | 
**Services** (`services.html`) | Grid of all available RHU services with color-coded cards linking to individual detail pages |
**Gallery** (`gallery.html`) | Interactive Leaflet map with GPS tracking/routing, static reference maps, and facility area photos with modal previews |
**Contact** (`contact.html`) | Location, office hours, email, Messenger contact, and a 5-question FAQ accordion |

### Key Features

- **Interactive GPS Map** — Real-time "Track Me & Guide to RHU" feature using Leaflet.js with walking directions, distance/ETA display, and a rotatable person icon showing the user's facing direction
- **Service Detail Pages** — Each of the 5 core health services has its own dedicated page with tabbed navigation (Overview, Requirements, Process, Notes), a step-by-step timeline, sidebar information cards, and important reminders
- **Responsive Design** — Fully responsive across desktop and mobile devices with a dedicated mobile navigation drawer
- **Facility Photo Gallery** — AI-generated images of RHU service areas with click-to-enlarge modal previews
- **Consistent Design System** — Teal/emerald color palette, custom CSS design tokens, unified footer and navigation components across all pages

---

## Vercel Domain



